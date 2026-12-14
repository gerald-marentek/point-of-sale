<?php

namespace App\Services;

use App\Enums\TransactionStatus;
use App\Models\Product;
use App\Models\ProductReturn;
use App\Models\ReturnDetail;
use App\Models\Transaction;
use App\Models\TransactionDetail;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ReportService
{
    public function getAdminDashboardData(string $period = '7d'): array
    {
        $todayStart = now()->startOfDay();
        $todayEnd = now()->endOfDay();

        $todayTxQuery = Transaction::completed()
            ->whereBetween('transacted_at', [$todayStart, $todayEnd]);

        $todayGrossSales = (int) (clone $todayTxQuery)->sum('total_amount');
        $todayTransactionsCount = (int) (clone $todayTxQuery)->count();
        $todayItemsSold = (int) (clone $todayTxQuery)->sum('total_items');

        $todayReturnsTotal = (int) ProductReturn::query()
            ->join('transactions', 'transactions.id', '=', 'returns.transaction_id')
            ->where('transactions.status', TransactionStatus::COMPLETED->value)
            ->whereBetween('returns.returned_at', [$todayStart, $todayEnd])
            ->sum('returns.total_refund_amount');

        $todayRevenue = max(0, $todayGrossSales - $todayReturnsTotal);

        $todaySalesProfit = (int) TransactionDetail::query()
            ->join('transactions', 'transactions.id', '=', 'transaction_details.transaction_id')
            ->where('transactions.status', TransactionStatus::COMPLETED->value)
            ->whereBetween('transactions.transacted_at', [$todayStart, $todayEnd])
            ->selectRaw('COALESCE(SUM((unit_price_snapshot - cost_price_snapshot) * quantity), 0) as profit')
            ->value('profit');

        $todayReturnProfitAdjustment = $this->calculateReturnProfitAdjustment($todayStart, $todayEnd);
        $todayGrossProfit = $todaySalesProfit - $todayReturnProfitAdjustment;

        [$rangeStart, $rangeEnd] = match ($period) {
            '14d' => [now()->subDays(13)->startOfDay(), $todayEnd],
            '30d' => [now()->subDays(29)->startOfDay(), $todayEnd],
            'month' => [now()->startOfMonth(), $todayEnd],
            default => [now()->subDays(6)->startOfDay(), $todayEnd],
        };

        $salesChart = $this->buildDailySalesSeries($rangeStart, $rangeEnd);

        $topProducts = TransactionDetail::query()
            ->join('transactions', 'transactions.id', '=', 'transaction_details.transaction_id')
            ->where('transactions.status', TransactionStatus::COMPLETED->value)
            ->whereBetween('transactions.transacted_at', [$rangeStart, $rangeEnd])
            ->groupBy('transaction_details.product_id', 'transaction_details.product_name_snapshot', 'transaction_details.sku_snapshot')
            ->selectRaw('transaction_details.product_id, transaction_details.product_name_snapshot as name, transaction_details.sku_snapshot as sku, SUM(transaction_details.quantity) as total_qty, SUM(transaction_details.subtotal) as total_revenue')
            ->orderByDesc('total_qty')
            ->limit(5)
            ->get()
            ->map(fn ($row) => [
                'product_id' => (int) $row->product_id,
                'name' => $row->name,
                'sku' => $row->sku,
                'total_qty' => (int) $row->total_qty,
                'total_revenue' => (int) $row->total_revenue,
            ]);

        $recentTransactions = Transaction::with(['cashier:id,name', 'payment'])
            ->latest('transacted_at')
            ->limit(8)
            ->get()
            ->map(fn (Transaction $tx) => [
                'id' => $tx->id,
                'transaction_number' => $tx->transaction_number,
                'cashier_name' => $tx->cashier?->name ?? '-',
                'total_items' => $tx->total_items,
                'total_amount' => $tx->total_amount,
                'payment_method' => $tx->payment?->payment_method?->value ?? 'cash',
                'payment_method_label' => $tx->payment?->payment_method?->label() ?? 'Tunai',
                'status' => $tx->status->value,
                'status_label' => $tx->status->label(),
                'transacted_at' => $tx->transacted_at->format('d M Y, H:i'),
            ]);

        $lowStockAlerts = Product::with('category:id,name')
            ->where('is_active', true)
            ->where(function ($q) {
                $q->where('stock', '<=', 0)->orWhereColumn('stock', '<=', 'min_stock');
            })
            ->orderBy('stock')
            ->limit(6)
            ->get(['id', 'category_id', 'name', 'sku', 'stock', 'min_stock', 'unit']);

        return [
            'period' => $period,
            'kpis' => [
                'today_revenue' => $todayRevenue,
                'today_gross_sales' => $todayGrossSales,
                'today_returns' => $todayReturnsTotal,
                'today_transactions' => $todayTransactionsCount,
                'today_items_sold' => $todayItemsSold,
                'today_gross_profit' => $todayGrossProfit,
                'total_products' => Product::count(),
                'low_stock_count' => Product::lowStock()->count(),
                'out_of_stock_count' => Product::outOfStock()->count(),
                'pending_cancel_requests' => Transaction::where('status', TransactionStatus::CANCEL_REQUESTED->value)->count(),
            ],
            'salesChart' => $salesChart,
            'topProducts' => $topProducts,
            'recentTransactions' => $recentTransactions,
            'lowStockAlerts' => $lowStockAlerts,
        ];
    }

    public function getSalesReport(
        Carbon $startDate,
        Carbon $endDate,
        ?int $cashierId = null,
        ?string $paymentMethod = null
    ): array {
        $baseTx = Transaction::query()
            ->where('transactions.status', TransactionStatus::COMPLETED->value)
            ->whereBetween('transactions.transacted_at', [$startDate, $endDate]);

        if ($cashierId) {
            $baseTx->where('transactions.cashier_id', $cashierId);
        }

        if ($paymentMethod) {
            $baseTx->whereHas('payment', fn ($q) => $q->where('payment_method', $paymentMethod));
        }

        $txIds = (clone $baseTx)->pluck('id');

        $grossSales = (int) (clone $baseTx)->sum('total_amount');
        $totalTransactions = (int) $txIds->count();
        $totalItemsSold = (int) (clone $baseTx)->sum('total_items');

        $returnsQuery = ProductReturn::query()
            ->join('transactions', 'transactions.id', '=', 'returns.transaction_id')
            ->where('transactions.status', TransactionStatus::COMPLETED->value)
            ->whereBetween('returns.returned_at', [$startDate, $endDate]);

        if ($cashierId) {
            $returnsQuery->where('transactions.cashier_id', $cashierId);
        }
        if ($paymentMethod) {
            $returnsQuery->whereExists(function ($q) use ($paymentMethod) {
                $q->select(DB::raw(1))
                    ->from('payments')
                    ->whereColumn('payments.transaction_id', 'transactions.id')
                    ->where('payments.payment_method', $paymentMethod);
            });
        }

        $totalReturns = (int) (clone $returnsQuery)->sum('returns.total_refund_amount');
        $returnsCount = (int) (clone $returnsQuery)->count();
        $totalRevenue = max(0, $grossSales - $totalReturns);

        $salesProfit = $txIds->isEmpty()
            ? 0
            : (int) TransactionDetail::whereIn('transaction_id', $txIds)
                ->selectRaw('COALESCE(SUM((unit_price_snapshot - cost_price_snapshot) * quantity), 0) as profit')
                ->value('profit');

        $returnProfitAdjustment = $this->calculateReturnProfitAdjustment($startDate, $endDate, $cashierId, $paymentMethod);
        $grossProfit = $salesProfit - $returnProfitAdjustment;

        $dailySeries = $this->buildDailySalesSeries($startDate, $endDate, $cashierId, $paymentMethod);

        $byPaymentMethod = $txIds->isEmpty()
            ? []
            : DB::table('payments')
                ->join('transactions', 'transactions.id', '=', 'payments.transaction_id')
                ->whereIn('transactions.id', $txIds)
                ->groupBy('payments.payment_method')
                ->selectRaw('payments.payment_method, COUNT(*) as tx_count, SUM(transactions.total_amount) as total_amount')
                ->get()
                ->map(fn ($r) => [
                    'method' => $r->payment_method,
                    'label' => match ($r->payment_method) {
                        'cash' => 'Tunai',
                        'qris' => 'QRIS',
                        'transfer' => 'Transfer Bank',
                        default => strtoupper($r->payment_method),
                    },
                    'tx_count' => (int) $r->tx_count,
                    'total_amount' => (int) $r->total_amount,
                ])
                ->values();

        $byCashier = $txIds->isEmpty()
            ? []
            : DB::table('transactions')
                ->join('users', 'users.id', '=', 'transactions.cashier_id')
                ->whereIn('transactions.id', $txIds)
                ->groupBy('users.id', 'users.name', 'users.username')
                ->selectRaw('users.id, users.name, users.username, COUNT(transactions.id) as tx_count, SUM(transactions.total_items) as total_items, SUM(transactions.total_amount) as total_amount')
                ->orderByDesc('total_amount')
                ->get()
                ->map(fn ($r) => [
                    'id' => (int) $r->id,
                    'name' => $r->name,
                    'username' => $r->username,
                    'tx_count' => (int) $r->tx_count,
                    'total_items' => (int) $r->total_items,
                    'total_amount' => (int) $r->total_amount,
                ])
                ->values();

        $topProducts = $txIds->isEmpty()
            ? []
            : TransactionDetail::whereIn('transaction_id', $txIds)
                ->groupBy('product_id', 'product_name_snapshot', 'sku_snapshot')
                ->selectRaw('product_id, product_name_snapshot as name, sku_snapshot as sku, SUM(quantity) as total_qty, SUM(subtotal) as total_revenue, SUM((unit_price_snapshot - cost_price_snapshot) * quantity) as total_profit')
                ->orderByDesc('total_qty')
                ->limit(15)
                ->get()
                ->map(fn ($r) => [
                    'product_id' => (int) $r->product_id,
                    'name' => $r->name,
                    'sku' => $r->sku,
                    'total_qty' => (int) $r->total_qty,
                    'total_revenue' => (int) $r->total_revenue,
                    'total_profit' => (int) $r->total_profit,
                ])
                ->values();

        return [
            'summary' => [
                'gross_sales' => $grossSales,
                'total_returns' => $totalReturns,
                'returns_count' => $returnsCount,
                'total_revenue' => $totalRevenue,
                'total_transactions' => $totalTransactions,
                'total_items_sold' => $totalItemsSold,
                'gross_profit' => $grossProfit,
                'average_order' => $totalTransactions > 0 ? (int) round($grossSales / $totalTransactions) : 0,
                'profit_margin' => $totalRevenue > 0 ? round(($grossProfit / $totalRevenue) * 100, 1) : 0,
            ],
            'dailySeries' => $dailySeries,
            'byPaymentMethod' => $byPaymentMethod,
            'byCashier' => $byCashier,
            'topProducts' => $topProducts,
        ];
    }

    private function calculateReturnProfitAdjustment(
        Carbon $startDate,
        Carbon $endDate,
        ?int $cashierId = null,
        ?string $paymentMethod = null
    ): int {
        $query = ReturnDetail::query()
            ->join('returns', 'returns.id', '=', 'return_details.return_id')
            ->join('transactions', 'transactions.id', '=', 'returns.transaction_id')
            ->join('transaction_details', 'transaction_details.id', '=', 'return_details.transaction_detail_id')
            ->where('transactions.status', TransactionStatus::COMPLETED->value)
            ->whereBetween('returns.returned_at', [$startDate, $endDate]);

        if ($cashierId) {
            $query->where('transactions.cashier_id', $cashierId);
        }

        if ($paymentMethod) {
            $query->whereExists(function ($q) use ($paymentMethod) {
                $q->select(DB::raw(1))
                    ->from('payments')
                    ->whereColumn('payments.transaction_id', 'transactions.id')
                    ->where('payments.payment_method', $paymentMethod);
            });
        }

        return (int) $query
            ->selectRaw('COALESCE(SUM(CASE WHEN return_details.is_resellable = 1 THEN (transaction_details.unit_price_snapshot - transaction_details.cost_price_snapshot) * return_details.quantity ELSE transaction_details.unit_price_snapshot * return_details.quantity END), 0) as adj')
            ->value('adj');
    }

    private function buildDailySalesSeries(
        Carbon $startDate,
        Carbon $endDate,
        ?int $cashierId = null,
        ?string $paymentMethod = null
    ): array {
        $txQuery = Transaction::completed()
            ->with('details:id,transaction_id,unit_price_snapshot,cost_price_snapshot,quantity')
            ->whereBetween('transacted_at', [$startDate, $endDate]);

        if ($cashierId) {
            $txQuery->where('cashier_id', $cashierId);
        }

        if ($paymentMethod) {
            $txQuery->whereHas('payment', fn ($q) => $q->where('payment_method', $paymentMethod));
        }

        $grouped = [];
        foreach ($txQuery->get(['id', 'total_amount', 'transacted_at']) as $tx) {
            $dayKey = $tx->transacted_at->format('Y-m-d');
            if (! isset($grouped[$dayKey])) {
                $grouped[$dayKey] = ['revenue' => 0, 'profit' => 0, 'transactions' => 0, 'returns' => 0];
            }
            $grouped[$dayKey]['revenue'] += $tx->total_amount;
            $grouped[$dayKey]['transactions'] += 1;
            $grouped[$dayKey]['profit'] += $tx->details->sum(
                fn ($d) => ($d->unit_price_snapshot - $d->cost_price_snapshot) * $d->quantity
            );
        }

        // Subtract daily returns
        $retQuery = ProductReturn::query()
            ->with(['details.transactionDetail'])
            ->whereHas('transaction', function ($q) use ($cashierId, $paymentMethod) {
                $q->where('status', TransactionStatus::COMPLETED->value);
                if ($cashierId) {
                    $q->where('cashier_id', $cashierId);
                }
                if ($paymentMethod) {
                    $q->whereHas('payment', fn ($pq) => $pq->where('payment_method', $paymentMethod));
                }
            })
            ->whereBetween('returned_at', [$startDate, $endDate]);

        foreach ($retQuery->get() as $ret) {
            $dayKey = $ret->returned_at->format('Y-m-d');
            if (! isset($grouped[$dayKey])) {
                $grouped[$dayKey] = ['revenue' => 0, 'profit' => 0, 'transactions' => 0, 'returns' => 0];
            }
            $grouped[$dayKey]['returns'] += $ret->total_refund_amount;
            $grouped[$dayKey]['revenue'] = max(0, $grouped[$dayKey]['revenue'] - $ret->total_refund_amount);

            foreach ($ret->details as $rd) {
                $td = $rd->transactionDetail;
                if ($td) {
                    $loss = $rd->is_resellable
                        ? ($td->unit_price_snapshot - $td->cost_price_snapshot) * $rd->quantity
                        : $td->unit_price_snapshot * $rd->quantity;
                    $grouped[$dayKey]['profit'] -= $loss;
                }
            }
        }

        $series = [];
        $cursor = $startDate->copy()->startOfDay();
        $endDay = $endDate->copy()->startOfDay();

        while ($cursor->lte($endDay)) {
            $key = $cursor->format('Y-m-d');
            $series[] = [
                'date' => $key,
                'label' => $cursor->translatedFormat('d M'),
                'revenue' => $grouped[$key]['revenue'] ?? 0,
                'profit' => $grouped[$key]['profit'] ?? 0,
                'returns' => $grouped[$key]['returns'] ?? 0,
                'transactions' => $grouped[$key]['transactions'] ?? 0,
            ];
            $cursor->addDay();
        }

        return $series;
    }
}

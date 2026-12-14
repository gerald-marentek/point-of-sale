<?php

namespace App\Http\Controllers\Admin;

use App\Enums\TransactionStatus;
use App\Http\Controllers\Controller;
use App\Models\ProductReturn;
use App\Models\ReturnDetail;
use App\Models\Transaction;
use App\Services\ReturnService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReturnController extends Controller
{
    public function __construct(private readonly ReturnService $returnService) {}

    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $lookupTrx = trim($request->string('trx')->toString());

        $returns = ProductReturn::query()
            ->with([
                'transaction:id,transaction_number',
                'processor:id,name',
                'details.transactionDetail',
            ])
            ->when($search !== '', function ($q) use ($search) {
                $q->where('return_number', 'like', "%{$search}%")
                    ->orWhereHas('transaction', fn ($tq) => $tq->where('transaction_number', 'like', "%{$search}%"));
            })
            ->latest('returned_at')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (ProductReturn $r) => [
                'id' => $r->id,
                'return_number' => $r->return_number,
                'transaction_id' => $r->transaction_id,
                'transaction_number' => $r->transaction?->transaction_number ?? '-',
                'processor_name' => $r->processor?->name ?? '-',
                'reason' => $r->reason,
                'total_refund_amount' => $r->total_refund_amount,
                'returned_at' => $r->returned_at->format('d M Y, H:i'),
                'items' => $r->details->map(fn ($d) => [
                    'id' => $d->id,
                    'product_name' => $d->transactionDetail?->product_name_snapshot ?? '-',
                    'sku' => $d->transactionDetail?->sku_snapshot ?? '-',
                    'unit' => $d->transactionDetail?->unit_snapshot ?? 'pcs',
                    'quantity' => $d->quantity,
                    'refund_subtotal' => $d->refund_subtotal,
                    'is_resellable' => $d->is_resellable,
                ]),
            ]);

        $foundTransaction = null;
        $lookupError = null;

        if ($lookupTrx !== '') {
            $tx = Transaction::with(['cashier:id,name', 'details', 'payment'])
                ->where('transaction_number', $lookupTrx)
                ->first();

            if (! $tx) {
                $lookupError = "Transaksi \"{$lookupTrx}\" tidak ditemukan.";
            } elseif ($tx->status !== TransactionStatus::COMPLETED) {
                $lookupError = "Transaksi \"{$lookupTrx}\" berstatus {$tx->status->label()} dan tidak dapat diretur.";
            } else {
                $returnedByDetail = ReturnDetail::whereIn('transaction_detail_id', $tx->details->pluck('id'))
                    ->selectRaw('transaction_detail_id, SUM(quantity) as qty')
                    ->groupBy('transaction_detail_id')
                    ->pluck('qty', 'transaction_detail_id');

                $foundTransaction = [
                    'id' => $tx->id,
                    'transaction_number' => $tx->transaction_number,
                    'cashier_name' => $tx->cashier?->name ?? '-',
                    'transacted_at' => $tx->transacted_at->format('d M Y, H:i'),
                    'total_amount' => $tx->total_amount,
                    'details' => $tx->details->map(function ($d) use ($returnedByDetail) {
                        $returnedQty = (int) ($returnedByDetail[$d->id] ?? 0);

                        return [
                            'id' => $d->id,
                            'product_name' => $d->product_name_snapshot,
                            'sku' => $d->sku_snapshot,
                            'unit' => $d->unit_snapshot,
                            'unit_price' => $d->unit_price_snapshot,
                            'quantity' => $d->quantity,
                            'returned_quantity' => $returnedQty,
                            'returnable_quantity' => max(0, $d->quantity - $returnedQty),
                        ];
                    }),
                ];
            }
        }

        // Recent completed transactions for quick selection
        $recentCompleted = Transaction::completed()
            ->latest('transacted_at')
            ->limit(8)
            ->get(['id', 'transaction_number', 'total_amount', 'transacted_at'])
            ->map(fn ($t) => [
                'transaction_number' => $t->transaction_number,
                'total_amount' => $t->total_amount,
                'transacted_at' => $t->transacted_at->format('d M, H:i'),
            ]);

        return Inertia::render('Admin/Returns/Index', [
            'returns' => $returns,
            'foundTransaction' => $foundTransaction,
            'lookupError' => $lookupError,
            'recentCompleted' => $recentCompleted,
            'filters' => [
                'search' => $search,
                'trx' => $lookupTrx,
            ],
            'summary' => [
                'total_returns' => ProductReturn::count(),
                'total_refund' => (int) ProductReturn::sum('total_refund_amount'),
                'today_returns' => ProductReturn::whereDate('returned_at', today())->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'transaction_id' => ['required', 'exists:transactions,id'],
            'reason' => ['required', 'string', 'min:3', 'max:500'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.transaction_detail_id' => ['required', 'integer', 'exists:transaction_details,id'],
            'items.*.quantity' => ['required', 'integer', 'min:0'],
            'items.*.is_resellable' => ['required', 'boolean'],
        ], [
            'reason.required' => 'Alasan retur barang wajib diisi.',
            'reason.min' => 'Alasan retur minimal 3 karakter.',
        ]);

        $transaction = Transaction::findOrFail($validated['transaction_id']);

        $productReturn = $this->returnService->process(
            transaction: $transaction,
            items: $validated['items'],
            reason: $validated['reason'],
            admin: $request->user()
        );

        return redirect()
            ->route('admin.returns.index')
            ->with('success', "Retur {$productReturn->return_number} berhasil diproses (Refund Rp " . number_format($productReturn->total_refund_amount, 0, ',', '.') . ').');
    }
}

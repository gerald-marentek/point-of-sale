<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReturnDetail;
use App\Models\Transaction;
use App\Models\User;
use App\Services\TransactionCancellationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function __construct(
        private readonly TransactionCancellationService $cancellationService
    ) {}

    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $dateFrom = $request->string('date_from')->toString();
        $dateTo = $request->string('date_to')->toString();
        $status = $request->string('status', 'all')->toString();
        $cashierId = $request->integer('cashier_id') ?: null;

        $transactions = Transaction::query()
            ->with(['cashier:id,name,username', 'payment'])
            ->withCount('returns')
            ->when($search !== '', fn ($q) => $q->where('transaction_number', 'like', "%{$search}%"))
            ->when($dateFrom !== '', fn ($q) => $q->whereDate('transacted_at', '>=', $dateFrom))
            ->when($dateTo !== '', fn ($q) => $q->whereDate('transacted_at', '<=', $dateTo))
            ->when($status !== 'all', fn ($q) => $q->where('status', $status))
            ->when($cashierId, fn ($q) => $q->where('cashier_id', $cashierId))
            ->latest('transacted_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Transaction $tx) => [
                'id' => $tx->id,
                'transaction_number' => $tx->transaction_number,
                'cashier_name' => $tx->cashier?->name ?? '-',
                'total_items' => $tx->total_items,
                'total_amount' => $tx->total_amount,
                'payment_method' => $tx->payment?->payment_method?->value ?? 'cash',
                'payment_method_label' => $tx->payment?->payment_method?->label() ?? 'Tunai',
                'status' => $tx->status->value,
                'status_label' => $tx->status->label(),
                'cancel_reason' => $tx->cancel_reason,
                'returns_count' => $tx->returns_count,
                'transacted_at' => $tx->transacted_at->format('d M Y, H:i'),
            ]);

        return Inertia::render('Admin/Transactions/Index', [
            'transactions' => $transactions,
            'cashiers' => User::orderBy('name')->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
                'status' => $status,
                'cashier_id' => $cashierId ? (string) $cashierId : '',
            ],
        ]);
    }

    public function show(Transaction $transaction): Response
    {
        $transaction->load([
            'cashier:id,name,username',
            'cancelledBy:id,name',
            'details',
            'payment',
            'returns.processor:id,name',
            'returns.details.transactionDetail',
        ]);

        $returnedByDetail = ReturnDetail::whereIn('transaction_detail_id', $transaction->details->pluck('id'))
            ->selectRaw('transaction_detail_id, SUM(quantity) as qty')
            ->groupBy('transaction_detail_id')
            ->pluck('qty', 'transaction_detail_id');

        return Inertia::render('Transactions/Show', [
            'transaction' => [
                'id' => $transaction->id,
                'transaction_number' => $transaction->transaction_number,
                'cashier_name' => $transaction->cashier?->name ?? '-',
                'total_items' => $transaction->total_items,
                'subtotal' => $transaction->subtotal,
                'total_amount' => $transaction->total_amount,
                'status' => $transaction->status->value,
                'status_label' => $transaction->status->label(),
                'cancel_reason' => $transaction->cancel_reason,
                'cancelled_by_name' => $transaction->cancelledBy?->name,
                'cancelled_at' => $transaction->cancelled_at?->format('d M Y, H:i'),
                'transacted_at' => $transaction->transacted_at->format('d M Y, H:i:s'),
                'payment' => [
                    'method' => $transaction->payment?->payment_method?->value ?? 'cash',
                    'method_label' => $transaction->payment?->payment_method?->label() ?? 'Tunai',
                    'amount_paid' => $transaction->payment?->amount_paid ?? $transaction->total_amount,
                    'change_amount' => $transaction->payment?->change_amount ?? 0,
                    'reference_number' => $transaction->payment?->reference_number,
                ],
                'details' => $transaction->details->map(function ($d) use ($returnedByDetail) {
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
                        'subtotal' => $d->subtotal,
                    ];
                }),
                'returns' => $transaction->returns->map(fn ($r) => [
                    'id' => $r->id,
                    'return_number' => $r->return_number,
                    'processor_name' => $r->processor?->name ?? '-',
                    'reason' => $r->reason,
                    'total_refund_amount' => $r->total_refund_amount,
                    'returned_at' => $r->returned_at->format('d M Y, H:i'),
                    'items_count' => $r->details->sum('quantity'),
                ]),
            ],
            'backRoute' => route('admin.transactions.index'),
        ]);
    }

    public function cancel(Request $request, Transaction $transaction): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ], [
            'reason.required' => 'Alasan pembatalan transaksi wajib diisi.',
            'reason.min' => 'Alasan pembatalan minimal 3 karakter.',
        ]);

        $this->cancellationService->cancel($transaction, $validated['reason'], $request->user());

        return back()->with('success', "Transaksi {$transaction->transaction_number} berhasil dibatalkan dan stok dikembalikan.");
    }

    public function rejectCancel(Request $request, Transaction $transaction): RedirectResponse
    {
        $this->cancellationService->rejectCancellation($transaction, $request->user());

        return back()->with('success', "Pengajuan pembatalan {$transaction->transaction_number} ditolak. Status kembali ke Selesai.");
    }
}

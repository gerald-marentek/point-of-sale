<?php

namespace App\Http\Controllers\Cashier;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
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

        $transactions = Transaction::query()
            ->with(['payment'])
            ->where('cashier_id', $request->user()->id)
            ->when($search !== '', fn ($q) => $q->where('transaction_number', 'like', "%{$search}%"))
            ->when($dateFrom !== '', fn ($q) => $q->whereDate('transacted_at', '>=', $dateFrom))
            ->when($dateTo !== '', fn ($q) => $q->whereDate('transacted_at', '<=', $dateTo))
            ->when($status !== 'all', fn ($q) => $q->where('status', $status))
            ->latest('transacted_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Transaction $tx) => [
                'id' => $tx->id,
                'transaction_number' => $tx->transaction_number,
                'total_items' => $tx->total_items,
                'total_amount' => $tx->total_amount,
                'payment_method' => $tx->payment?->payment_method?->value ?? 'cash',
                'payment_method_label' => $tx->payment?->payment_method?->label() ?? 'Tunai',
                'status' => $tx->status->value,
                'status_label' => $tx->status->label(),
                'cancel_reason' => $tx->cancel_reason,
                'transacted_at' => $tx->transacted_at->format('d M Y, H:i'),
            ]);

        return Inertia::render('Cashier/Transactions/Index', [
            'transactions' => $transactions,
            'filters' => [
                'search' => $search,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
                'status' => $status,
            ],
        ]);
    }

    public function show(Request $request, Transaction $transaction): Response
    {
        abort_unless($transaction->cashier_id === $request->user()->id, 403, 'Anda hanya dapat melihat transaksi milik Anda sendiri.');

        $transaction->load(['cashier:id,name,username', 'cancelledBy:id,name', 'details', 'payment', 'returns']);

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
                'has_returns' => $transaction->returns->isNotEmpty(),
                'transacted_at' => $transaction->transacted_at->format('d M Y, H:i:s'),
                'payment' => [
                    'method' => $transaction->payment?->payment_method?->value ?? 'cash',
                    'method_label' => $transaction->payment?->payment_method?->label() ?? 'Tunai',
                    'amount_paid' => $transaction->payment?->amount_paid ?? $transaction->total_amount,
                    'change_amount' => $transaction->payment?->change_amount ?? 0,
                    'reference_number' => $transaction->payment?->reference_number,
                ],
                'details' => $transaction->details->map(fn ($d) => [
                    'id' => $d->id,
                    'product_name' => $d->product_name_snapshot,
                    'sku' => $d->sku_snapshot,
                    'unit' => $d->unit_snapshot,
                    'unit_price' => $d->unit_price_snapshot,
                    'quantity' => $d->quantity,
                    'subtotal' => $d->subtotal,
                ]),
            ],
            'backRoute' => route('cashier.transactions.index'),
        ]);
    }

    public function requestCancel(Request $request, Transaction $transaction): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ], [
            'reason.required' => 'Alasan pengajuan pembatalan wajib diisi.',
            'reason.min' => 'Alasan pengajuan minimal 3 karakter.',
        ]);

        $this->cancellationService->requestCancellation($transaction, $validated['reason'], $request->user());

        return back()->with('success', "Pengajuan pembatalan {$transaction->transaction_number} telah dikirim ke Admin.");
    }
}

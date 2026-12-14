<?php

namespace App\Services;

use App\Enums\StockMovementType;
use App\Enums\TransactionStatus;
use App\Models\ActivityLog;
use App\Models\Product;
use App\Models\ReturnDetail;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransactionCancellationService
{
    public function requestCancellation(Transaction $transaction, string $reason, User $cashier): Transaction
    {
        return DB::transaction(function () use ($transaction, $reason, $cashier) {
            /** @var Transaction $locked */
            $locked = Transaction::whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if ($locked->cashier_id !== $cashier->id) {
                abort(403, 'Anda hanya dapat mengajukan pembatalan untuk transaksi Anda sendiri.');
            }

            if ($locked->status !== TransactionStatus::COMPLETED) {
                throw ValidationException::withMessages([
                    'reason' => 'Hanya transaksi berstatus Selesai yang dapat diajukan pembatalan.',
                ]);
            }

            if ($locked->returns()->exists()) {
                throw ValidationException::withMessages([
                    'reason' => 'Transaksi yang sudah memiliki retur barang tidak dapat diajukan pembatalan penuh.',
                ]);
            }

            $locked->update([
                'status' => TransactionStatus::CANCEL_REQUESTED,
                'cancel_reason' => trim($reason),
            ]);

            ActivityLog::record(
                action: 'transaction.cancel_requested',
                description: "Kasir {$cashier->name} mengajukan pembatalan {$locked->transaction_number}: {$reason}",
                subject: $locked,
                properties: ['reason' => trim($reason)],
                userId: $cashier->id
            );

            return $locked->fresh();
        });
    }

    public function rejectCancellation(Transaction $transaction, User $admin): Transaction
    {
        return DB::transaction(function () use ($transaction, $admin) {
            /** @var Transaction $locked */
            $locked = Transaction::whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if ($locked->status !== TransactionStatus::CANCEL_REQUESTED) {
                throw ValidationException::withMessages([
                    'status' => 'Transaksi ini tidak sedang dalam status Pengajuan Batal.',
                ]);
            }

            $prevReason = $locked->cancel_reason;

            $locked->update([
                'status' => TransactionStatus::COMPLETED,
                'cancel_reason' => null,
            ]);

            ActivityLog::record(
                action: 'transaction.cancel_rejected',
                description: "Admin {$admin->name} menolak pengajuan pembatalan {$locked->transaction_number}",
                subject: $locked,
                properties: ['previous_reason' => $prevReason],
                userId: $admin->id
            );

            return $locked->fresh();
        });
    }

    public function cancel(Transaction $transaction, string $reason, User $admin): Transaction
    {
        return DB::transaction(function () use ($transaction, $reason, $admin) {
            /** @var Transaction $locked */
            $locked = Transaction::with(['details', 'payment'])
                ->whereKey($transaction->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($locked->status === TransactionStatus::CANCELLED) {
                throw ValidationException::withMessages([
                    'reason' => 'Transaksi ini sudah dibatalkan sebelumnya.',
                ]);
            }

            // Calculate already returned quantity per transaction_detail so we only restore remaining stock
            $returnedQtyByDetail = ReturnDetail::whereIn(
                'transaction_detail_id',
                $locked->details->pluck('id')
            )
                ->selectRaw('transaction_detail_id, SUM(quantity) as returned_qty')
                ->groupBy('transaction_detail_id')
                ->pluck('returned_qty', 'transaction_detail_id');

            $restoreByProduct = [];
            foreach ($locked->details as $detail) {
                $alreadyReturned = (int) ($returnedQtyByDetail[$detail->id] ?? 0);
                $remaining = max(0, $detail->quantity - $alreadyReturned);
                if ($remaining > 0) {
                    $restoreByProduct[$detail->product_id] = ($restoreByProduct[$detail->product_id] ?? 0) + $remaining;
                }
            }

            $productIds = array_keys($restoreByProduct);
            sort($productIds);

            $now = now();
            if (! empty($productIds)) {
                $products = Product::whereIn('id', $productIds)
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->get()
                    ->keyBy('id');

                foreach ($productIds as $pid) {
                    /** @var Product|null $product */
                    $product = $products->get($pid);
                    if (! $product) {
                        continue;
                    }
                    $qtyToRestore = $restoreByProduct[$pid];
                    $stockBefore = $product->stock;
                    $stockAfter = $stockBefore + $qtyToRestore;

                    $product->update(['stock' => $stockAfter]);

                    StockMovement::create([
                        'product_id' => $product->id,
                        'user_id' => $admin->id,
                        'type' => StockMovementType::RETURN,
                        'quantity_change' => $qtyToRestore,
                        'stock_before' => $stockBefore,
                        'stock_after' => $stockAfter,
                        'reference_type' => 'transaction_cancel',
                        'reference_id' => $locked->id,
                        'reason' => "Pembatalan {$locked->transaction_number}: " . trim($reason),
                        'created_at' => $now,
                    ]);
                }
            }

            $locked->update([
                'status' => TransactionStatus::CANCELLED,
                'cancel_reason' => trim($reason),
                'cancelled_by' => $admin->id,
                'cancelled_at' => $now,
            ]);

            if ($locked->payment) {
                $locked->payment->update(['status' => 'refunded']);
            }

            ActivityLog::record(
                action: 'transaction.cancelled',
                description: "Membatalkan transaksi {$locked->transaction_number}: " . trim($reason),
                subject: $locked,
                properties: [
                    'transaction_number' => $locked->transaction_number,
                    'total_amount' => $locked->total_amount,
                    'reason' => trim($reason),
                    'restored_products' => $restoreByProduct,
                ],
                userId: $admin->id
            );

            return $locked->fresh(['cashier', 'cancelledBy', 'details', 'payment']);
        });
    }
}

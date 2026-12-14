<?php

namespace App\Services;

use App\Enums\StockMovementType;
use App\Enums\TransactionStatus;
use App\Models\ActivityLog;
use App\Models\Product;
use App\Models\ProductReturn;
use App\Models\ReturnDetail;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReturnService
{
    /**
     * @param  array<int, array{transaction_detail_id: int, quantity: int, is_resellable: bool}>  $items
     */
    public function process(Transaction $transaction, array $items, string $reason, User $admin): ProductReturn
    {
        return DB::transaction(function () use ($transaction, $items, $reason, $admin) {
            /** @var Transaction $lockedTx */
            $lockedTx = Transaction::with('details')
                ->whereKey($transaction->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedTx->status !== TransactionStatus::COMPLETED) {
                throw ValidationException::withMessages([
                    'transaction_id' => 'Retur hanya dapat diproses pada transaksi yang berstatus Selesai.',
                ]);
            }

            $detailsById = $lockedTx->details->keyBy('id');

            // Existing returned quantities for this transaction
            $alreadyReturned = ReturnDetail::whereIn('transaction_detail_id', $detailsById->keys())
                ->lockForUpdate()
                ->get()
                ->groupBy('transaction_detail_id')
                ->map(fn ($rows) => (int) $rows->sum('quantity'));

            $prepared = [];
            $totalRefund = 0;
            $restockByProduct = [];

            foreach ($items as $item) {
                $detailId = (int) $item['transaction_detail_id'];
                $qty = (int) $item['quantity'];
                $isResellable = (bool) ($item['is_resellable'] ?? true);

                if ($qty <= 0) {
                    continue;
                }

                $detail = $detailsById->get($detailId);
                if (! $detail) {
                    throw ValidationException::withMessages([
                        'items' => 'Item transaksi tidak ditemukan pada transaksi asal.',
                    ]);
                }

                $maxReturnable = $detail->quantity - (int) ($alreadyReturned->get($detailId, 0));
                if ($qty > $maxReturnable) {
                    throw ValidationException::withMessages([
                        'items' => "Jumlah retur \"{$detail->product_name_snapshot}\" melebihi batas (maksimal {$maxReturnable} {$detail->unit_snapshot}).",
                    ]);
                }

                $refundSubtotal = $detail->unit_price_snapshot * $qty;
                $totalRefund += $refundSubtotal;

                $prepared[] = [
                    'detail' => $detail,
                    'quantity' => $qty,
                    'refund_subtotal' => $refundSubtotal,
                    'is_resellable' => $isResellable,
                ];

                if ($isResellable) {
                    $restockByProduct[$detail->product_id] = ($restockByProduct[$detail->product_id] ?? 0) + $qty;
                }
            }

            if (empty($prepared)) {
                throw ValidationException::withMessages([
                    'items' => 'Pilih minimal 1 produk dengan jumlah retur lebih dari 0.',
                ]);
            }

            $now = now();
            $returnNumber = $this->generateReturnNumber($now->format('Ymd'));

            $productReturn = ProductReturn::create([
                'return_number' => $returnNumber,
                'transaction_id' => $lockedTx->id,
                'processed_by' => $admin->id,
                'reason' => trim($reason),
                'total_refund_amount' => $totalRefund,
                'returned_at' => $now,
            ]);

            foreach ($prepared as $line) {
                ReturnDetail::create([
                    'return_id' => $productReturn->id,
                    'transaction_detail_id' => $line['detail']->id,
                    'product_id' => $line['detail']->product_id,
                    'quantity' => $line['quantity'],
                    'refund_subtotal' => $line['refund_subtotal'],
                    'is_resellable' => $line['is_resellable'],
                ]);
            }

            // Restore stock ONLY for resellable returned items (Business Rule #17)
            $productIds = array_keys($restockByProduct);
            sort($productIds);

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
                    $qty = $restockByProduct[$pid];
                    $before = $product->stock;
                    $after = $before + $qty;

                    $product->update(['stock' => $after]);

                    StockMovement::create([
                        'product_id' => $product->id,
                        'user_id' => $admin->id,
                        'type' => StockMovementType::RETURN,
                        'quantity_change' => $qty,
                        'stock_before' => $before,
                        'stock_after' => $after,
                        'reference_type' => 'return',
                        'reference_id' => $productReturn->id,
                        'reason' => "Retur {$returnNumber} ({$lockedTx->transaction_number}): " . trim($reason),
                        'created_at' => $now,
                    ]);
                }
            }

            ActivityLog::record(
                action: 'return.created',
                description: "Proses retur {$returnNumber} untuk {$lockedTx->transaction_number} (Refund Rp " . number_format($totalRefund, 0, ',', '.') . ')',
                subject: $productReturn,
                properties: [
                    'return_number' => $returnNumber,
                    'transaction_number' => $lockedTx->transaction_number,
                    'total_refund' => $totalRefund,
                    'reason' => trim($reason),
                    'restocked_products' => $restockByProduct,
                ],
                userId: $admin->id
            );

            return $productReturn->load(['transaction', 'processor', 'details.transactionDetail']);
        });
    }

    private function generateReturnNumber(string $dateStamp): string
    {
        $prefix = "RET-{$dateStamp}-";

        $last = ProductReturn::where('return_number', 'like', "{$prefix}%")
            ->orderByDesc('return_number')
            ->lockForUpdate()
            ->first();

        $nextSeq = 1;
        if ($last) {
            $suffix = (int) substr($last->return_number, strlen($prefix));
            $nextSeq = $suffix + 1;
        }

        return sprintf('%s%04d', $prefix, $nextSeq);
    }
}

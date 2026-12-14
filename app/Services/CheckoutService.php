<?php

namespace App\Services;

use App\Enums\PaymentMethod;
use App\Enums\StockMovementType;
use App\Enums\TransactionStatus;
use App\Models\ActivityLog;
use App\Models\Payment;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\TransactionDetail;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutService
{
    /**
     * @param  array{
     *     idempotency_key: string,
     *     payment_method: string,
     *     amount_paid?: int|null,
     *     reference_number?: string|null,
     *     items: array<int, array{product_id: int, quantity: int}>
     * }  $payload
     */
    public function process(array $payload, User $cashier): Transaction
    {
        $existing = Transaction::with(['details', 'payment', 'cashier'])
            ->where('idempotency_key', $payload['idempotency_key'])
            ->first();

        if ($existing) {
            return $existing;
        }

        return DB::transaction(function () use ($payload, $cashier) {
            // Consolidate items by product_id
            $quantitiesByProduct = [];
            foreach ($payload['items'] as $item) {
                $pid = (int) $item['product_id'];
                $qty = (int) $item['quantity'];
                if ($qty <= 0) {
                    throw ValidationException::withMessages([
                        'items' => 'Jumlah produk harus lebih besar dari 0.',
                    ]);
                }
                $quantitiesByProduct[$pid] = ($quantitiesByProduct[$pid] ?? 0) + $qty;
            }

            $productIds = array_keys($quantitiesByProduct);
            sort($productIds);

            // Row-level locking ordered by ID to prevent deadlocks across concurrent cashiers
            $products = Product::whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $subtotal = 0;
            $totalItems = 0;
            $preparedLines = [];

            foreach ($productIds as $productId) {
                /** @var Product|null $product */
                $product = $products->get($productId);
                $qty = $quantitiesByProduct[$productId];

                if (! $product) {
                    throw ValidationException::withMessages([
                        'items' => "Produk dengan ID #{$productId} tidak ditemukan.",
                    ]);
                }

                if (! $product->is_active) {
                    throw ValidationException::withMessages([
                        'items' => "Produk \"{$product->name}\" sedang tidak aktif dan tidak dapat dijual.",
                    ]);
                }

                if ($product->selling_price <= 0) {
                    throw ValidationException::withMessages([
                        'items' => "Harga jual produk \"{$product->name}\" tidak valid.",
                    ]);
                }

                if ($product->stock < $qty) {
                    throw ValidationException::withMessages([
                        'items' => "Stok \"{$product->name}\" tidak mencukupi (tersisa {$product->stock} {$product->unit}).",
                    ]);
                }

                $lineSubtotal = $product->selling_price * $qty;
                $subtotal += $lineSubtotal;
                $totalItems += $qty;

                $preparedLines[] = [
                    'product' => $product,
                    'quantity' => $qty,
                    'subtotal' => $lineSubtotal,
                ];
            }

            $totalAmount = $subtotal;
            $paymentMethod = PaymentMethod::from($payload['payment_method']);

            if ($paymentMethod === PaymentMethod::CASH) {
                $amountPaid = (int) ($payload['amount_paid'] ?? 0);
                if ($amountPaid < $totalAmount) {
                    throw ValidationException::withMessages([
                        'amount_paid' => 'Nominal uang tunai kurang dari total pembayaran.',
                    ]);
                }
                $changeAmount = $amountPaid - $totalAmount;
            } else {
                $amountPaid = $totalAmount;
                $changeAmount = 0;
            }

            $now = now();
            $transactionNumber = $this->generateTransactionNumber($now->format('Ymd'));

            $transaction = Transaction::create([
                'transaction_number' => $transactionNumber,
                'idempotency_key' => $payload['idempotency_key'],
                'cashier_id' => $cashier->id,
                'total_items' => $totalItems,
                'subtotal' => $subtotal,
                'total_amount' => $totalAmount,
                'status' => TransactionStatus::COMPLETED,
                'transacted_at' => $now,
            ]);

            foreach ($preparedLines as $line) {
                /** @var Product $product */
                $product = $line['product'];
                $qty = $line['quantity'];
                $stockBefore = $product->stock;
                $stockAfter = $stockBefore - $qty;

                TransactionDetail::create([
                    'transaction_id' => $transaction->id,
                    'product_id' => $product->id,
                    'product_name_snapshot' => $product->name,
                    'sku_snapshot' => $product->sku,
                    'unit_snapshot' => $product->unit,
                    'cost_price_snapshot' => $product->cost_price,
                    'unit_price_snapshot' => $product->selling_price,
                    'quantity' => $qty,
                    'subtotal' => $line['subtotal'],
                ]);

                $product->update(['stock' => $stockAfter]);

                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $cashier->id,
                    'type' => StockMovementType::SALES,
                    'quantity_change' => -$qty,
                    'stock_before' => $stockBefore,
                    'stock_after' => $stockAfter,
                    'reference_type' => 'transaction',
                    'reference_id' => $transaction->id,
                    'reason' => "Penjualan {$transactionNumber}",
                    'created_at' => $now,
                ]);
            }

            Payment::create([
                'transaction_id' => $transaction->id,
                'payment_method' => $paymentMethod,
                'amount_paid' => $amountPaid,
                'change_amount' => $changeAmount,
                'reference_number' => $paymentMethod === PaymentMethod::CASH ? null : ($payload['reference_number'] ?? null),
                'status' => 'paid',
                'paid_at' => $now,
            ]);

            ActivityLog::record(
                action: 'transaction.completed',
                description: "Transaksi {$transactionNumber} sebesar Rp " . number_format($totalAmount, 0, ',', '.'),
                subject: $transaction,
                properties: [
                    'transaction_number' => $transactionNumber,
                    'total_amount' => $totalAmount,
                    'payment_method' => $paymentMethod->value,
                ],
                userId: $cashier->id
            );

            return $transaction->load(['details', 'payment', 'cashier']);
        });
    }

    private function generateTransactionNumber(string $dateStamp): string
    {
        $prefix = "TRX-{$dateStamp}-";

        $last = Transaction::where('transaction_number', 'like', "{$prefix}%")
            ->orderByDesc('transaction_number')
            ->lockForUpdate()
            ->first();

        $nextSeq = 1;
        if ($last) {
            $suffix = (int) substr($last->transaction_number, strlen($prefix));
            $nextSeq = $suffix + 1;
        }

        return sprintf('%s%04d', $prefix, $nextSeq);
    }
}

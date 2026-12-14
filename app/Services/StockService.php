<?php

namespace App\Services;

use App\Enums\StockMovementType;
use App\Models\ActivityLog;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StockService
{
    public function adjust(
        Product $product,
        StockMovementType $type,
        int $quantity,
        string $reason,
        User $actor,
        ?string $referenceType = null,
        ?int $referenceId = null
    ): StockMovement {
        return DB::transaction(function () use ($product, $type, $quantity, $reason, $actor, $referenceType, $referenceId) {
            /** @var Product $locked */
            $locked = Product::whereKey($product->id)->lockForUpdate()->firstOrFail();

            $stockBefore = $locked->stock;

            if ($type === StockMovementType::STOCK_IN || $type === StockMovementType::RETURN) {
                if ($quantity <= 0) {
                    throw ValidationException::withMessages([
                        'quantity' => 'Jumlah penambahan stok harus lebih dari 0.',
                    ]);
                }
                $quantityChange = $quantity;
                $stockAfter = $stockBefore + $quantity;
            } elseif ($type === StockMovementType::STOCK_OUT || $type === StockMovementType::SALES) {
                if ($quantity <= 0) {
                    throw ValidationException::withMessages([
                        'quantity' => 'Jumlah pengurangan stok harus lebih dari 0.',
                    ]);
                }
                if ($stockBefore < $quantity) {
                    throw ValidationException::withMessages([
                        'quantity' => "Stok {$locked->name} tidak mencukupi (tersedia: {$stockBefore}).",
                    ]);
                }
                $quantityChange = -$quantity;
                $stockAfter = $stockBefore - $quantity;
            } else {
                // ADJUSTMENT: $quantity represents the actual physical stock count
                if ($quantity < 0) {
                    throw ValidationException::withMessages([
                        'quantity' => 'Stok aktual tidak boleh bernilai negatif.',
                    ]);
                }
                $quantityChange = $quantity - $stockBefore;
                if ($quantityChange === 0) {
                    throw ValidationException::withMessages([
                        'quantity' => 'Stok aktual sama dengan stok saat ini.',
                    ]);
                }
                $stockAfter = $quantity;
            }

            $locked->update(['stock' => $stockAfter]);

            $movement = StockMovement::create([
                'product_id' => $locked->id,
                'user_id' => $actor->id,
                'type' => $type,
                'quantity_change' => $quantityChange,
                'stock_before' => $stockBefore,
                'stock_after' => $stockAfter,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
                'reason' => $reason,
                'created_at' => now(),
            ]);

            if (! $referenceType) {
                ActivityLog::record(
                    action: 'stock.' . $type->value,
                    description: "{$type->label()} {$locked->name} ({$stockBefore} -> {$stockAfter}): {$reason}",
                    subject: $locked,
                    properties: [
                        'before' => $stockBefore,
                        'after' => $stockAfter,
                        'change' => $quantityChange,
                        'reason' => $reason,
                    ],
                    userId: $actor->id
                );
            }

            return $movement;
        });
    }
}

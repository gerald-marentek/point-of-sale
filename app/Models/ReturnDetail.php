<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReturnDetail extends Model
{
    protected $fillable = [
        'return_id',
        'transaction_detail_id',
        'product_id',
        'quantity',
        'refund_subtotal',
        'is_resellable',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'refund_subtotal' => 'integer',
            'is_resellable' => 'boolean',
        ];
    }

    public function productReturn(): BelongsTo
    {
        return $this->belongsTo(ProductReturn::class, 'return_id');
    }

    public function transactionDetail(): BelongsTo
    {
        return $this->belongsTo(TransactionDetail::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}

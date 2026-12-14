<?php

namespace App\Models;

use App\Enums\TransactionStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Transaction extends Model
{
    protected $fillable = [
        'transaction_number',
        'idempotency_key',
        'cashier_id',
        'total_items',
        'subtotal',
        'total_amount',
        'status',
        'cancel_reason',
        'cancelled_by',
        'cancelled_at',
        'transacted_at',
    ];

    protected function casts(): array
    {
        return [
            'total_items' => 'integer',
            'subtotal' => 'integer',
            'total_amount' => 'integer',
            'status' => TransactionStatus::class,
            'cancelled_at' => 'datetime',
            'transacted_at' => 'datetime',
        ];
    }

    public function cashier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cashier_id');
    }

    public function cancelledBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cancelled_by');
    }

    public function details(): HasMany
    {
        return $this->hasMany(TransactionDetail::class);
    }

    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }

    public function returns(): HasMany
    {
        return $this->hasMany(ProductReturn::class);
    }

    public function scopeCompleted(Builder $query): Builder
    {
        return $query->where('status', TransactionStatus::COMPLETED->value);
    }
}

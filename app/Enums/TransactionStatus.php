<?php

namespace App\Enums;

enum TransactionStatus: string
{
    case COMPLETED = 'completed';
    case CANCEL_REQUESTED = 'cancel_requested';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::COMPLETED => 'Selesai',
            self::CANCEL_REQUESTED => 'Pengajuan Batal',
            self::CANCELLED => 'Dibatalkan',
        };
    }
}

<?php

namespace App\Enums;

enum StockMovementType: string
{
    case STOCK_IN = 'stock_in';
    case STOCK_OUT = 'stock_out';
    case ADJUSTMENT = 'adjustment';
    case SALES = 'sales';
    case RETURN = 'return';

    public function label(): string
    {
        return match ($this) {
            self::STOCK_IN => 'Stok Masuk',
            self::STOCK_OUT => 'Stok Keluar',
            self::ADJUSTMENT => 'Penyesuaian',
            self::SALES => 'Penjualan',
            self::RETURN => 'Retur',
        };
    }
}

<?php

namespace App\Enums;

enum RoleName: string
{
    case ADMIN = 'admin';
    case KASIR = 'kasir';

    public function label(): string
    {
        return match ($this) {
            self::ADMIN => 'Admin',
            self::KASIR => 'Kasir',
        };
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class StoreSetting extends Model
{
    protected $fillable = [
        'store_name',
        'address',
        'phone',
        'logo_path',
        'receipt_footer',
        'default_min_stock',
    ];

    protected $appends = ['logo_url'];

    protected function casts(): array
    {
        return [
            'default_min_stock' => 'integer',
        ];
    }

    public function getLogoUrlAttribute(): ?string
    {
        if (! $this->logo_path) {
            return null;
        }

        if (str_starts_with($this->logo_path, 'http')) {
            return $this->logo_path;
        }

        return Storage::url($this->logo_path);
    }

    public static function current(): self
    {
        return static::firstOrCreate([], [
            'store_name' => 'KasirKu Minimarket',
            'address' => 'Cimanggis, Depok',
            'phone' => '022-7123456',
            'receipt_footer' => 'Terima kasih sudah berbelanja di KasirKu Minimarket!',
            'default_min_stock' => 5,
        ]);
    }
}

<?php

namespace App\Http\Middleware;

use App\Enums\TransactionStatus;
use App\Models\StoreSetting;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user()?->loadMissing('role');

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'email' => $user->email,
                    'role' => $user->role?->name,
                    'role_label' => $user->role?->display_name,
                    'is_active' => $user->is_active,
                ] : null,
            ],
            'store' => fn () => $this->getStoreSummary(),
            'badges' => fn () => $user && $user->isAdmin() ? [
                'pending_cancellations' => Transaction::where('status', TransactionStatus::CANCEL_REQUESTED->value)->count(),
            ] : ['pending_cancellations' => 0],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'receipt' => fn () => $request->session()->get('receipt'),
            ],
            'ziggy' => fn () => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
        ];
    }

    private function getStoreSummary(): array
    {
        try {
            $setting = StoreSetting::current();

            return [
                'store_name' => $setting->store_name,
                'address' => $setting->address,
                'phone' => $setting->phone,
                'logo_url' => $setting->logo_url,
                'receipt_footer' => $setting->receipt_footer,
                'default_min_stock' => $setting->default_min_stock,
            ];
        } catch (\Throwable) {
            return [
                'store_name' => 'KasirKu Minimarket',
                'address' => 'Cimanggis, Depok',
                'phone' => '022-7123456',
                'logo_url' => null,
                'receipt_footer' => 'Terima kasih sudah berbelanja!',
                'default_min_stock' => 5,
            ];
        }
    }
}

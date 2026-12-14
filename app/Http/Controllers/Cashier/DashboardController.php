<?php

namespace App\Http\Controllers\Cashier;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $todayStart = now()->startOfDay();
        $todayEnd = now()->endOfDay();

        $todayQuery = Transaction::completed()
            ->where('cashier_id', $user->id)
            ->whereBetween('transacted_at', [$todayStart, $todayEnd]);

        $recentTransactions = Transaction::with(['payment'])
            ->where('cashier_id', $user->id)
            ->latest('transacted_at')
            ->limit(8)
            ->get()
            ->map(fn (Transaction $tx) => [
                'id' => $tx->id,
                'transaction_number' => $tx->transaction_number,
                'total_items' => $tx->total_items,
                'total_amount' => $tx->total_amount,
                'payment_method' => $tx->payment?->payment_method?->value ?? 'cash',
                'payment_method_label' => $tx->payment?->payment_method?->label() ?? 'Tunai',
                'status' => $tx->status->value,
                'status_label' => $tx->status->label(),
                'transacted_at' => $tx->transacted_at->format('d M Y, H:i'),
            ]);

        return Inertia::render('Cashier/Dashboard', [
            'summary' => [
                'today_transactions' => (int) (clone $todayQuery)->count(),
                'today_sales' => (int) (clone $todayQuery)->sum('total_amount'),
                'today_items' => (int) (clone $todayQuery)->sum('total_items'),
                'total_all_time' => (int) Transaction::completed()->where('cashier_id', $user->id)->count(),
            ],
            'recentTransactions' => $recentTransactions,
        ]);
    }
}

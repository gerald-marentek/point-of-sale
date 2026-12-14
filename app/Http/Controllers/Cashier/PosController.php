<?php

namespace App\Http\Controllers\Cashier;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Services\CheckoutService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    public function __construct(private readonly CheckoutService $checkoutService) {}

    public function index(): Response
    {
        $products = Product::query()
            ->active()
            ->with('category:id,name')
            ->orderBy('name')
            ->get([
                'id',
                'category_id',
                'name',
                'sku',
                'barcode',
                'selling_price',
                'stock',
                'min_stock',
                'unit',
                'image_path',
                'is_active',
            ]);

        $categories = Category::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Cashier/Pos', [
            'products' => $products,
            'categories' => $categories,
        ]);
    }

    public function checkout(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'idempotency_key' => ['required', 'string', 'max:64'],
            'payment_method' => ['required', Rule::in(['cash', 'qris', 'transfer'])],
            'amount_paid' => ['nullable', 'integer', 'min:0'],
            'reference_number' => ['nullable', 'string', 'max:100'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ], [
            'items.required' => 'Keranjang belanja masih kosong.',
            'items.min' => 'Minimal harus ada 1 produk di keranjang.',
        ]);

        $transaction = $this->checkoutService->process($validated, $request->user());

        $receiptPayload = [
            'id' => $transaction->id,
            'transaction_number' => $transaction->transaction_number,
            'cashier_name' => $transaction->cashier?->name ?? $request->user()->name,
            'transacted_at' => $transaction->transacted_at->format('d M Y, H:i:s'),
            'total_items' => $transaction->total_items,
            'subtotal' => $transaction->subtotal,
            'total_amount' => $transaction->total_amount,
            'payment' => [
                'method' => $transaction->payment?->payment_method?->value ?? 'cash',
                'method_label' => $transaction->payment?->payment_method?->label() ?? 'Tunai',
                'amount_paid' => $transaction->payment?->amount_paid ?? $transaction->total_amount,
                'change_amount' => $transaction->payment?->change_amount ?? 0,
                'reference_number' => $transaction->payment?->reference_number,
            ],
            'details' => $transaction->details->map(fn ($d) => [
                'id' => $d->id,
                'product_name' => $d->product_name_snapshot,
                'sku' => $d->sku_snapshot,
                'unit' => $d->unit_snapshot,
                'unit_price' => $d->unit_price_snapshot,
                'quantity' => $d->quantity,
                'subtotal' => $d->subtotal,
            ])->values()->all(),
        ];

        return redirect()
            ->route('cashier.pos')
            ->with('success', "Transaksi {$transaction->transaction_number} berhasil diproses!")
            ->with('receipt', $receiptPayload);
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StockMovementType;
use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\StockMovement;
use App\Services\StockService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StockController extends Controller
{
    public function __construct(private readonly StockService $stockService) {}

    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $filter = $request->string('filter', 'all')->toString();

        $products = Product::query()
            ->with('category:id,name')
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('sku', 'like', "%{$search}%")
                        ->orWhere('barcode', 'like', "%{$search}%");
                });
            })
            ->when($filter === 'low', fn ($q) => $q->lowStock())
            ->when($filter === 'out', fn ($q) => $q->outOfStock())
            ->orderBy('stock')
            ->orderBy('name')
            ->paginate(12, ['*'], 'products_page')
            ->withQueryString();

        $movements = StockMovement::query()
            ->with(['product:id,name,sku,unit', 'user:id,name'])
            ->latest('created_at')
            ->limit(30)
            ->get()
            ->map(fn (StockMovement $m) => [
                'id' => $m->id,
                'product_name' => $m->product?->name ?? '-',
                'product_sku' => $m->product?->sku ?? '-',
                'product_unit' => $m->product?->unit ?? 'pcs',
                'user_name' => $m->user?->name ?? '-',
                'type' => $m->type->value,
                'type_label' => $m->type->label(),
                'quantity_change' => $m->quantity_change,
                'stock_before' => $m->stock_before,
                'stock_after' => $m->stock_after,
                'reason' => $m->reason,
                'created_at' => $m->created_at->format('d M Y, H:i'),
            ]);

        return Inertia::render('Admin/Stocks/Index', [
            'products' => $products,
            'movements' => $movements,
            'filters' => [
                'search' => $search,
                'filter' => $filter,
            ],
            'summary' => [
                'total_products' => Product::count(),
                'total_units' => (int) Product::sum('stock'),
                'low_stock' => Product::lowStock()->count(),
                'out_of_stock' => Product::outOfStock()->count(),
            ],
        ]);
    }

    public function adjust(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'type' => ['required', Rule::in(['stock_in', 'stock_out', 'adjustment'])],
            'quantity' => ['required', 'integer', 'min:0'],
            'reason' => ['required', 'string', 'min:3', 'max:255'],
        ], [
            'reason.required' => 'Alasan perubahan stok wajib diisi.',
            'reason.min' => 'Alasan perubahan stok minimal 3 karakter.',
        ]);

        $product = Product::findOrFail($validated['product_id']);
        $type = StockMovementType::from($validated['type']);

        $movement = $this->stockService->adjust(
            product: $product,
            type: $type,
            quantity: (int) $validated['quantity'],
            reason: trim($validated['reason']),
            actor: $request->user()
        );

        return back()->with(
            'success',
            "Stok \"{$product->name}\" diperbarui ({$movement->stock_before} → {$movement->stock_after} {$product->unit})."
        );
    }
}

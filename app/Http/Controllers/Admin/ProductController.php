<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StockMovementType;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $categoryId = $request->integer('category_id') ?: null;
        $status = $request->string('status', 'all')->toString();

        $products = Product::query()
            ->with('category:id,name')
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('sku', 'like', "%{$search}%")
                        ->orWhere('barcode', 'like', "%{$search}%");
                });
            })
            ->when($categoryId, fn ($q) => $q->where('category_id', $categoryId))
            ->when($status === 'active', fn ($q) => $q->where('is_active', true))
            ->when($status === 'inactive', fn ($q) => $q->where('is_active', false))
            ->when($status === 'low', fn ($q) => $q->lowStock())
            ->when($status === 'out', fn ($q) => $q->outOfStock())
            ->orderByDesc('created_at')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Admin/Products/Index', [
            'products' => $products,
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'category_id' => $categoryId ? (string) $categoryId : '',
                'status' => $status,
            ],
            'stats' => [
                'total' => Product::count(),
                'active' => Product::where('is_active', true)->count(),
                'low_stock' => Product::lowStock()->count(),
                'out_of_stock' => Product::outOfStock()->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:160'],
            'sku' => ['required', 'string', 'max:64', 'unique:products,sku'],
            'barcode' => ['nullable', 'string', 'max:64', 'unique:products,barcode'],
            'cost_price' => ['required', 'integer', 'min:0'],
            'selling_price' => ['required', 'integer', 'min:1'],
            'stock' => ['required', 'integer', 'min:0'],
            'min_stock' => ['required', 'integer', 'min:0'],
            'unit' => ['required', 'string', 'max:32'],
            'is_active' => ['boolean'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'selling_price.min' => 'Harga jual harus lebih besar dari 0.',
            'sku.unique' => 'Kode SKU sudah digunakan produk lain.',
            'barcode.unique' => 'Barcode sudah digunakan produk lain.',
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('products', 'public');
        }

        DB::transaction(function () use ($validated, $imagePath, $request) {
            $product = Product::create([
                'category_id' => $validated['category_id'],
                'name' => trim($validated['name']),
                'sku' => strtoupper(trim($validated['sku'])),
                'barcode' => $validated['barcode'] ? trim($validated['barcode']) : null,
                'cost_price' => $validated['cost_price'],
                'selling_price' => $validated['selling_price'],
                'stock' => $validated['stock'],
                'min_stock' => $validated['min_stock'],
                'unit' => trim($validated['unit']),
                'image_path' => $imagePath,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            if ($product->stock > 0) {
                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $request->user()->id,
                    'type' => StockMovementType::STOCK_IN,
                    'quantity_change' => $product->stock,
                    'stock_before' => 0,
                    'stock_after' => $product->stock,
                    'reason' => 'Stok awal pendaftaran produk',
                    'created_at' => now(),
                ]);
            }

            ActivityLog::record('product.created', "Menambahkan produk {$product->name} ({$product->sku})", $product);
        });

        return back()->with('success', "Produk \"{$validated['name']}\" berhasil ditambahkan.");
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:160'],
            'sku' => ['required', 'string', 'max:64', Rule::unique('products', 'sku')->ignore($product->id)],
            'barcode' => ['nullable', 'string', 'max:64', Rule::unique('products', 'barcode')->ignore($product->id)],
            'cost_price' => ['required', 'integer', 'min:0'],
            'selling_price' => ['required', 'integer', 'min:1'],
            'min_stock' => ['required', 'integer', 'min:0'],
            'unit' => ['required', 'string', 'max:32'],
            'is_active' => ['boolean'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'selling_price.min' => 'Harga jual harus lebih besar dari 0.',
        ]);

        $imagePath = $product->image_path;
        if ($request->hasFile('image')) {
            if ($imagePath && Storage::disk('public')->exists($imagePath)) {
                Storage::disk('public')->delete($imagePath);
            }
            $imagePath = $request->file('image')->store('products', 'public');
        }

        $product->update([
            'category_id' => $validated['category_id'],
            'name' => trim($validated['name']),
            'sku' => strtoupper(trim($validated['sku'])),
            'barcode' => $validated['barcode'] ? trim($validated['barcode']) : null,
            'cost_price' => $validated['cost_price'],
            'selling_price' => $validated['selling_price'],
            'min_stock' => $validated['min_stock'],
            'unit' => trim($validated['unit']),
            'image_path' => $imagePath,
            'is_active' => $validated['is_active'] ?? $product->is_active,
        ]);

        ActivityLog::record('product.updated', "Memperbarui produk {$product->name} ({$product->sku})", $product);

        return back()->with('success', "Produk \"{$product->name}\" berhasil diperbarui.");
    }

    public function toggleStatus(Product $product): RedirectResponse
    {
        $product->update(['is_active' => ! $product->is_active]);
        $statusText = $product->is_active ? 'diaktifkan' : 'dinonaktifkan';

        ActivityLog::record('product.status', "Produk {$product->name} {$statusText}", $product);

        return back()->with('success', "Produk \"{$product->name}\" berhasil {$statusText}.");
    }

    public function destroy(Product $product): RedirectResponse
    {
        if ($product->transactionDetails()->exists() || $product->stockMovements()->exists()) {
            $product->update(['is_active' => false]);
            ActivityLog::record('product.deactivated', "Produk {$product->name} dinonaktifkan karena memiliki riwayat", $product);

            return back()->with('success', "Produk \"{$product->name}\" memiliki riwayat transaksi/stok sehingga dinonaktifkan (tidak dihapus permanen).");
        }

        $name = $product->name;
        if ($product->image_path && Storage::disk('public')->exists($product->image_path)) {
            Storage::disk('public')->delete($product->image_path);
        }
        ActivityLog::record('product.deleted', "Menghapus produk {$name}", $product);
        $product->delete();

        return back()->with('success', "Produk \"{$name}\" berhasil dihapus.");
    }
}

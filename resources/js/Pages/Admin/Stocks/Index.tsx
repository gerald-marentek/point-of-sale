import React, { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    Boxes,
    History,
    PackageCheck,
    RefreshCw,
    Search,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Button, Card, Input, Modal, Pagination, Select } from '@/Components/ui/Primitives';
import { cn, formatNumber } from '@/lib/utils';
import type { Paginated, Product } from '@/types';

interface MovementItem {
    id: number;
    product_name: string;
    product_sku: string;
    product_unit: string;
    user_name: string;
    type: string;
    type_label: string;
    quantity_change: number;
    stock_before: number;
    stock_after: number;
    reason: string;
    created_at: string;
}

interface Props {
    products: Paginated<Product>;
    movements: MovementItem[];
    filters: { search: string; filter: string };
    summary: {
        total_products: number;
        total_units: number;
        low_stock: number;
        out_of_stock: number;
    };
}

export default function StocksIndex({ products, movements, filters, summary }: Props) {
    const [tab, setTab] = useState<'inventory' | 'history'>('inventory');
    const [search, setSearch] = useState(filters.search || '');
    const [filter, setFilter] = useState(filters.filter || 'all');

    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        product_id: '',
        type: 'stock_in',
        quantity: '10',
        reason: '',
    });

    const applyFilter = (next: Partial<{ search: string; filter: string }>) => {
        router.get(
            route('admin.stocks.index'),
            { search: next.search ?? search, filter: next.filter ?? filter },
            { preserveState: true, replace: true }
        );
    };

    const openAdjust = (p: Product) => {
        setSelectedProduct(p);
        clearErrors();
        setData({
            product_id: String(p.id),
            type: 'stock_in',
            quantity: '10',
            reason: '',
        });
    };

    const previewStockAfter = () => {
        if (!selectedProduct) return 0;
        const qty = Number(data.quantity || 0);
        if (data.type === 'stock_in') return selectedProduct.stock + qty;
        if (data.type === 'stock_out') return selectedProduct.stock - qty;
        return qty;
    };

    const submitAdjust = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.stocks.adjust'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setSelectedProduct(null);
            },
        });
    };

    const typeBadgeVariant = (type: string) => {
        switch (type) {
            case 'stock_in':
            case 'return':
                return 'emerald';
            case 'sales':
                return 'sky';
            case 'stock_out':
                return 'rose';
            default:
                return 'amber';
        }
    };

    return (
        <AppLayout title="Manajemen Stok">
            <div className="space-y-6 animate-fade-up">
                {/* Summary Strip */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <Card className="p-4">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold text-slate-500">Total SKU Produk</p>
                            <Boxes className="h-4 w-4 text-slate-400" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold tabular-nums">
                            {formatNumber(summary.total_products)}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold text-slate-500">Total Unit Stok</p>
                            <PackageCheck className="h-4 w-4 text-emerald-500" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                            {formatNumber(summary.total_units)}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold text-slate-500">Stok Menipis</p>
                            <AlertTriangle className="h-4 w-4 text-amber-500" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
                            {formatNumber(summary.low_stock)}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold text-slate-500">Stok Habis</p>
                            <AlertTriangle className="h-4 w-4 text-rose-500" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                            {formatNumber(summary.out_of_stock)}
                        </p>
                    </Card>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
                        <button
                            type="button"
                            onClick={() => setTab('inventory')}
                            className={cn(
                                'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition cursor-pointer',
                                tab === 'inventory'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                            )}
                        >
                            <Boxes className="h-3.5 w-3.5" />
                            Persediaan Produk
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('history')}
                            className={cn(
                                'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition cursor-pointer',
                                tab === 'history'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                            )}
                        >
                            <History className="h-3.5 w-3.5" />
                            Riwayat Pergerakan ({movements.length})
                        </button>
                    </div>

                    {tab === 'inventory' && (
                        <div className="flex flex-wrap items-center gap-2">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    applyFilter({ search });
                                }}
                                className="relative"
                            >
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari produk / SKU..."
                                    className="rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                />
                            </form>
                            {[
                                { k: 'all', l: 'Semua' },
                                { k: 'low', l: 'Menipis' },
                                { k: 'out', l: 'Habis' },
                            ].map((f) => (
                                <button
                                    key={f.k}
                                    type="button"
                                    onClick={() => {
                                        setFilter(f.k);
                                        applyFilter({ filter: f.k });
                                    }}
                                    className={cn(
                                        'rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer',
                                        filter === f.k
                                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                            : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                    )}
                                >
                                    {f.l}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {tab === 'inventory' ? (
                    <Card className="overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950/50">
                                    <tr>
                                        <th className="px-5 py-3.5">Produk</th>
                                        <th className="px-5 py-3.5">Kategori</th>
                                        <th className="px-5 py-3.5 text-center">Stok Saat Ini</th>
                                        <th className="px-5 py-3.5 text-center">Min. Stok</th>
                                        <th className="px-5 py-3.5 text-center">Kondisi</th>
                                        <th className="px-5 py-3.5 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {products.data.map((p) => {
                                        const isOut = p.stock <= 0;
                                        const isLow = !isOut && p.stock <= p.min_stock;
                                        return (
                                            <tr
                                                key={p.id}
                                                className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="px-5 py-3.5">
                                                    <p className="font-bold text-slate-900 dark:text-white">
                                                        {p.name}
                                                    </p>
                                                    <p className="font-mono text-[11px] text-slate-400">
                                                        {p.sku}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-3.5 text-xs text-slate-500">
                                                    {p.category?.name || '-'}
                                                </td>
                                                <td className="px-5 py-3.5 text-center font-mono text-base font-extrabold tabular-nums">
                                                    {p.stock}{' '}
                                                    <span className="text-xs font-normal text-slate-400">
                                                        {p.unit}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3.5 text-center font-mono text-xs text-slate-500 tabular-nums">
                                                    {p.min_stock} {p.unit}
                                                </td>
                                                <td className="px-5 py-3.5 text-center">
                                                    <Badge
                                                        variant={
                                                            isOut
                                                                ? 'rose'
                                                                : isLow
                                                                  ? 'amber'
                                                                  : 'emerald'
                                                        }
                                                    >
                                                        {isOut
                                                            ? 'Stok Habis'
                                                            : isLow
                                                              ? 'Menipis'
                                                              : 'Aman'}
                                                    </Badge>
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => openAdjust(p)}
                                                    >
                                                        <RefreshCw className="h-3.5 w-3.5" />
                                                        Atur Stok
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <Pagination data={products} />
                    </Card>
                ) : (
                    <Card className="overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950/50">
                                    <tr>
                                        <th className="px-5 py-3.5">Waktu</th>
                                        <th className="px-5 py-3.5">Produk</th>
                                        <th className="px-5 py-3.5">Jenis</th>
                                        <th className="px-5 py-3.5 text-center">Perubahan</th>
                                        <th className="px-5 py-3.5 text-center">Stok</th>
                                        <th className="px-5 py-3.5">Alasan & Pelaku</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {movements.map((m) => (
                                        <tr key={m.id}>
                                            <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                                                {m.created_at}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <p className="font-semibold text-slate-900 dark:text-white">
                                                    {m.product_name}
                                                </p>
                                                <p className="font-mono text-[11px] text-slate-400">
                                                    {m.product_sku}
                                                </p>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <Badge variant={typeBadgeVariant(m.type)}>
                                                    {m.type_label}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-3.5 text-center font-mono font-bold tabular-nums">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-0.5',
                                                        m.quantity_change > 0
                                                            ? 'text-emerald-600 dark:text-emerald-400'
                                                            : 'text-rose-600 dark:text-rose-400'
                                                    )}
                                                >
                                                    {m.quantity_change > 0 ? (
                                                        <ArrowUpRight className="h-3.5 w-3.5" />
                                                    ) : (
                                                        <ArrowDownRight className="h-3.5 w-3.5" />
                                                    )}
                                                    {m.quantity_change > 0
                                                        ? `+${m.quantity_change}`
                                                        : m.quantity_change}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5 text-center font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                                                {m.stock_before} →{' '}
                                                <span className="font-bold text-slate-900 dark:text-white">
                                                    {m.stock_after}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <p className="text-xs text-slate-700 dark:text-slate-200">
                                                    {m.reason}
                                                </p>
                                                <p className="text-[11px] text-slate-400">
                                                    oleh {m.user_name}
                                                </p>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}
            </div>

            {/* Adjust Stock Modal */}
            <Modal
                open={!!selectedProduct}
                onClose={() => setSelectedProduct(null)}
                title={`Atur Stok — ${selectedProduct?.name || ''}`}
                subtitle={`Stok saat ini: ${selectedProduct?.stock ?? 0} ${selectedProduct?.unit || ''}`}
            >
                <form onSubmit={submitAdjust} className="space-y-4">
                    <Select
                        label="Jenis Perubahan Stok"
                        value={data.type}
                        onChange={(e) => setData('type', e.target.value)}
                    >
                        <option value="stock_in">Stock In (Penambahan Stok Masuk)</option>
                        <option value="stock_out">Stock Out (Pengurangan Stok Rusak/Hilang)</option>
                        <option value="adjustment">Adjustment (Set Stok Aktual Hasil Opname)</option>
                    </Select>

                    <Input
                        type="number"
                        min={0}
                        label={
                            data.type === 'adjustment'
                                ? `Jumlah Stok Aktual (${selectedProduct?.unit || 'pcs'})`
                                : `Jumlah (${selectedProduct?.unit || 'pcs'})`
                        }
                        value={data.quantity}
                        onChange={(e) => setData('quantity', e.target.value)}
                        error={errors.quantity}
                        required
                    />

                    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs dark:bg-slate-950 tabular-nums">
                        <span className="text-slate-500 font-semibold">Simulasi Stok Akhir</span>
                        <span
                            className={cn(
                                'font-mono text-sm font-extrabold',
                                previewStockAfter() < 0 ? 'text-rose-600' : 'text-emerald-600'
                            )}
                        >
                            {selectedProduct?.stock ?? 0} → {previewStockAfter()}{' '}
                            {selectedProduct?.unit}
                        </span>
                    </div>

                    <Input
                        label="Alasan Perubahan Stok (Wajib)"
                        value={data.reason}
                        onChange={(e) => setData('reason', e.target.value)}
                        error={errors.reason}
                        placeholder="Contoh: Restock dari supplier / Barang kadaluarsa / Stock opname"
                        required
                    />

                    <div className="flex justify-end gap-2 pt-2">
                        <Button variant="outline" onClick={() => setSelectedProduct(null)}>
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Menyimpan...' : 'Simpan Perubahan Stok'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}

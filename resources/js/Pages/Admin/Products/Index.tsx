import React, { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    Barcode,
    CheckCircle2,
    ImagePlus,
    Package,
    Pencil,
    Plus,
    Power,
    Search,
    Trash2,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Button, Card, Input, Modal, Pagination, Select } from '@/Components/ui/Primitives';
import { cn, formatRupiah } from '@/lib/utils';
import type { Category, Paginated, Product } from '@/types';

interface Props {
    products: Paginated<Product>;
    categories: Category[];
    filters: {
        search: string;
        category_id: string;
        status: string;
    };
    stats: {
        total: number;
        active: number;
        low_stock: number;
        out_of_stock: number;
    };
}

export default function ProductsIndex({ products, categories, filters, stats }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [categoryId, setCategoryId] = useState(filters.category_id || '');
    const [status, setStatus] = useState(filters.status || 'all');

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Product | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm<{
        category_id: string;
        name: string;
        sku: string;
        barcode: string;
        cost_price: string;
        selling_price: string;
        stock: string;
        min_stock: string;
        unit: string;
        is_active: boolean;
        image: File | null;
    }>({
        category_id: categories[0]?.id ? String(categories[0].id) : '',
        name: '',
        sku: '',
        barcode: '',
        cost_price: '0',
        selling_price: '',
        stock: '0',
        min_stock: '5',
        unit: 'pcs',
        is_active: true,
        image: null,
    });

    const applyFilter = (next: Partial<{ search: string; category_id: string; status: string }>) => {
        const params = {
            search: next.search ?? search,
            category_id: next.category_id ?? categoryId,
            status: next.status ?? status,
        };
        router.get(route('admin.products.index'), params, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditing(null);
        clearErrors();
        setImagePreview(null);
        setData({
            category_id: categories[0]?.id ? String(categories[0].id) : '',
            name: '',
            sku: '',
            barcode: '',
            cost_price: '0',
            selling_price: '',
            stock: '0',
            min_stock: '5',
            unit: 'pcs',
            is_active: true,
            image: null,
        });
        setModalOpen(true);
    };

    const openEdit = (p: Product) => {
        setEditing(p);
        clearErrors();
        setImagePreview(p.image_url || null);
        setData({
            category_id: String(p.category_id),
            name: p.name,
            sku: p.sku,
            barcode: p.barcode || '',
            cost_price: String(p.cost_price ?? 0),
            selling_price: String(p.selling_price),
            stock: String(p.stock),
            min_stock: String(p.min_stock),
            unit: p.unit,
            is_active: p.is_active,
            image: null,
        });
        setModalOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            post(route('admin.products.update', editing.id), {
                forceFormData: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            post(route('admin.products.store'), {
                forceFormData: true,
                onSuccess: () => {
                    reset();
                    setModalOpen(false);
                },
            });
        }
    };

    const marginPreview =
        Number(data.selling_price || 0) - Number(data.cost_price || 0);

    return (
        <AppLayout title="Manajemen Produk">
            <div className="space-y-6 animate-fade-up">
                {/* Quick Stat Filter Pills */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                        { key: 'all', label: 'Semua Produk', val: stats.total, tone: 'slate' },
                        { key: 'active', label: 'Produk Aktif', val: stats.active, tone: 'emerald' },
                        { key: 'low', label: 'Stok Menipis', val: stats.low_stock, tone: 'amber' },
                        { key: 'out', label: 'Stok Habis', val: stats.out_of_stock, tone: 'rose' },
                    ].map((s) => (
                        <button
                            key={s.key}
                            type="button"
                            onClick={() => {
                                setStatus(s.key);
                                applyFilter({ status: s.key });
                            }}
                            className={cn(
                                'rounded-2xl border p-4 text-left transition cursor-pointer',
                                status === s.key
                                    ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20 dark:bg-emerald-500/10'
                                    : 'border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                            )}
                        >
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                {s.label}
                            </p>
                            <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                                {s.val}
                            </p>
                        </button>
                    ))}
                </div>

                {/* Search & Filters */}
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilter({ search });
                            }}
                            className="relative flex-1 max-w-md"
                        >
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama produk, SKU, atau barcode..."
                                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            />
                        </form>

                        <select
                            value={categoryId}
                            onChange={(e) => {
                                setCategoryId(e.target.value);
                                applyFilter({ category_id: e.target.value });
                            }}
                            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                            <option value="">Semua Kategori</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <Button onClick={openCreate}>
                        <Plus className="h-4 w-4" />
                        Tambah Produk
                    </Button>
                </div>

                {/* Products Table */}
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950/50">
                                <tr>
                                    <th className="px-5 py-3.5">Produk</th>
                                    <th className="px-5 py-3.5">Kategori</th>
                                    <th className="px-5 py-3.5 text-right">Harga Beli</th>
                                    <th className="px-5 py-3.5 text-right">Harga Jual</th>
                                    <th className="px-5 py-3.5 text-center">Stok</th>
                                    <th className="px-5 py-3.5 text-center">Status</th>
                                    <th className="px-5 py-3.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {products.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                                            Tidak ada produk yang cocok dengan filter.
                                        </td>
                                    </tr>
                                ) : (
                                    products.data.map((p) => {
                                        const isOut = p.stock <= 0;
                                        const isLow = !isOut && p.stock <= p.min_stock;
                                        return (
                                            <tr
                                                key={p.id}
                                                className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        {p.image_url ? (
                                                            <img
                                                                src={p.image_url}
                                                                alt={p.name}
                                                                className="h-11 w-11 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                                                            />
                                                        ) : (
                                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                                                <Package className="h-5 w-5" />
                                                            </div>
                                                        )}
                                                        <div className="min-w-0">
                                                            <p className="font-bold text-slate-900 dark:text-white truncate max-w-[240px]">
                                                                {p.name}
                                                            </p>
                                                            <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-slate-400">
                                                                <span>{p.sku}</span>
                                                                {p.barcode && (
                                                                    <span className="inline-flex items-center gap-1">
                                                                        <Barcode className="h-3 w-3" />
                                                                        {p.barcode}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <Badge>{p.category?.name || '-'}</Badge>
                                                </td>
                                                <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-500">
                                                    {formatRupiah(p.cost_price)}
                                                </td>
                                                <td className="px-5 py-3.5 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                                                    {formatRupiah(p.selling_price)}
                                                </td>
                                                <td className="px-5 py-3.5 text-center tabular-nums">
                                                    <Badge
                                                        variant={
                                                            isOut
                                                                ? 'rose'
                                                                : isLow
                                                                  ? 'amber'
                                                                  : 'emerald'
                                                        }
                                                    >
                                                        {(isOut || isLow) && (
                                                            <AlertTriangle className="h-3 w-3" />
                                                        )}
                                                        {p.stock} {p.unit}
                                                    </Badge>
                                                </td>
                                                <td className="px-5 py-3.5 text-center">
                                                    <Badge variant={p.is_active ? 'emerald' : 'default'}>
                                                        {p.is_active ? (
                                                            <>
                                                                <CheckCircle2 className="h-3 w-3" /> Aktif
                                                            </>
                                                        ) : (
                                                            'Nonaktif'
                                                        )}
                                                    </Badge>
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => openEdit(p)}
                                                            title="Edit Produk"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                router.patch(
                                                                    route('admin.products.toggle', p.id),
                                                                    {},
                                                                    { preserveScroll: true }
                                                                )
                                                            }
                                                            title={
                                                                p.is_active
                                                                    ? 'Nonaktifkan Produk'
                                                                    : 'Aktifkan Produk'
                                                            }
                                                        >
                                                            <Power
                                                                className={cn(
                                                                    'h-4 w-4',
                                                                    p.is_active
                                                                        ? 'text-amber-500'
                                                                        : 'text-emerald-500'
                                                                )}
                                                            />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => {
                                                                if (
                                                                    confirm(
                                                                        `Hapus atau nonaktifkan produk "${p.name}"?`
                                                                    )
                                                                ) {
                                                                    router.delete(
                                                                        route('admin.products.destroy', p.id),
                                                                        { preserveScroll: true }
                                                                    );
                                                                }
                                                            }}
                                                            title="Hapus Produk"
                                                            className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Pagination data={products} />
                </Card>
            </div>

            {/* Create / Edit Modal */}
            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? 'Edit Produk' : 'Tambah Produk Baru'}
                subtitle={
                    editing
                        ? 'Perubahan stok manual dilakukan melalui menu Stok Barang.'
                        : 'Lengkapi informasi produk, harga beli, harga jual, dan stok awal.'
                }
                maxWidth="max-w-2xl"
            >
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <Input
                                label="Nama Produk"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                error={errors.name}
                                placeholder="Contoh: Indomie Goreng Original 85g"
                                required
                            />
                        </div>

                        <Select
                            label="Kategori"
                            value={data.category_id}
                            onChange={(e) => setData('category_id', e.target.value)}
                            error={errors.category_id}
                            required
                        >
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </Select>

                        <Input
                            label="Satuan Produk"
                            value={data.unit}
                            onChange={(e) => setData('unit', e.target.value)}
                            error={errors.unit}
                            placeholder="pcs, botol, pack, dus"
                            required
                        />

                        <Input
                            label="Kode SKU"
                            value={data.sku}
                            onChange={(e) => setData('sku', e.target.value.toUpperCase())}
                            error={errors.sku}
                            placeholder="MKN-008"
                            required
                        />

                        <Input
                            label="Barcode (Opsional)"
                            value={data.barcode}
                            onChange={(e) => setData('barcode', e.target.value)}
                            error={errors.barcode}
                            placeholder="8998866200999"
                        />

                        <Input
                            type="number"
                            min={0}
                            label="Harga Beli (Rp)"
                            value={data.cost_price}
                            onChange={(e) => setData('cost_price', e.target.value)}
                            error={errors.cost_price}
                            required
                        />

                        <Input
                            type="number"
                            min={1}
                            label="Harga Jual (Rp)"
                            value={data.selling_price}
                            onChange={(e) => setData('selling_price', e.target.value)}
                            error={errors.selling_price}
                            required
                        />

                        {!editing && (
                            <Input
                                type="number"
                                min={0}
                                label="Stok Awal"
                                value={data.stock}
                                onChange={(e) => setData('stock', e.target.value)}
                                error={errors.stock}
                                required
                            />
                        )}

                        <Input
                            type="number"
                            min={0}
                            label="Batas Minimum Stok (Alert)"
                            value={data.min_stock}
                            onChange={(e) => setData('min_stock', e.target.value)}
                            error={errors.min_stock}
                            required
                        />
                    </div>

                    {/* Live Margin Indicator */}
                    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs dark:bg-slate-950">
                        <span className="font-semibold text-slate-500">
                            Estimasi Laba Kotor per Satuan
                        </span>
                        <span
                            className={cn(
                                'font-mono text-sm font-extrabold tabular-nums',
                                marginPreview >= 0 ? 'text-emerald-600' : 'text-rose-600'
                            )}
                        >
                            {formatRupiah(marginPreview)}
                        </span>
                    </div>

                    {/* Image Upload */}
                    <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Foto Produk (Opsional, maks. 2MB)
                        </label>
                        <div className="flex items-center gap-4">
                            {imagePreview ? (
                                <img
                                    src={imagePreview}
                                    alt="Preview"
                                    className="h-14 w-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                                />
                            ) : (
                                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-dashed border-slate-300 text-slate-400 dark:border-slate-700">
                                    <ImagePlus className="h-5 w-5" />
                                </div>
                            )}
                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] || null;
                                    setData('image', file);
                                    if (file) {
                                        setImagePreview(URL.createObjectURL(file));
                                    }
                                }}
                                className="text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100 dark:file:bg-emerald-500/15 dark:file:text-emerald-300"
                            />
                        </div>
                        {errors.image && (
                            <p className="text-xs font-medium text-rose-500">{errors.image}</p>
                        )}
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <Button variant="outline" onClick={() => setModalOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Simpan Produk'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}

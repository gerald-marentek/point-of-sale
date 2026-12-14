import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { ImagePlus, Receipt, Save, Store, Trash2 } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import ThermalReceipt from '@/Components/pos/ThermalReceipt';
import { Button, Card, Input } from '@/Components/ui/Primitives';
import type { ReceiptData } from '@/types';

interface Props {
    setting: {
        store_name: string;
        address: string;
        phone: string;
        logo_url: string | null;
        receipt_footer: string;
        default_min_stock: number;
    };
}

const SAMPLE_RECEIPT: ReceiptData = {
    id: 0,
    transaction_number: 'TRX-20261214-0001',
    cashier_name: 'Grace Marentek',
    transacted_at: '14 Des 2026, 12:30:00',
    total_items: 3,
    subtotal: 21500,
    total_amount: 21500,
    status: 'completed',
    payment: {
        method: 'cash',
        method_label: 'Tunai',
        amount_paid: 25000,
        change_amount: 3500,
        reference_number: null,
    },
    details: [
        {
            id: 1,
            product_name: 'Indomie Goreng Original 85g',
            sku: 'MKN-001',
            unit: 'pcs',
            unit_price: 3500,
            quantity: 2,
            subtotal: 7000,
        },
        {
            id: 2,
            product_name: 'Tissue Paseo Smart 250 Sheets',
            sku: 'PRB-003',
            unit: 'pack',
            unit_price: 14500,
            quantity: 1,
            subtotal: 14500,
        },
    ],
};

export default function AdminSettingsIndex({ setting }: Props) {
    const [logoPreview, setLogoPreview] = useState<string | null>(setting.logo_url);
    const [paperWidth, setPaperWidth] = useState<'58mm' | '80mm'>('80mm');

    const { data, setData, post, processing, errors } = useForm<{
        store_name: string;
        address: string;
        phone: string;
        receipt_footer: string;
        default_min_stock: string;
        logo: File | null;
        remove_logo: boolean;
    }>({
        store_name: setting.store_name,
        address: setting.address,
        phone: setting.phone,
        receipt_footer: setting.receipt_footer,
        default_min_stock: String(setting.default_min_stock),
        logo: null,
        remove_logo: false,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.settings.update'), {
            forceFormData: true,
        });
    };

    return (
        <AppLayout title="Pengaturan Toko">
            <div className="grid gap-6 lg:grid-cols-12 animate-fade-up">
                {/* Left Form */}
                <Card className="p-6 lg:col-span-7">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                            <Store className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                Identitas & Informasi Struk Toko
                            </h2>
                            <p className="text-xs text-slate-500">
                                Perubahan langsung tercermin di sidebar, halaman login, laporan PDF, dan struk belanja.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submit} className="mt-5 space-y-4">
                        <Input
                            label="Nama Toko"
                            value={data.store_name}
                            onChange={(e) => setData('store_name', e.target.value)}
                            error={errors.store_name}
                            required
                        />

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                                label="Nomor Telepon"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                error={errors.phone}
                                placeholder="022-7123456"
                            />
                            <Input
                                type="number"
                                min={0}
                                label="Batas Minimum Stok Default"
                                value={data.default_min_stock}
                                onChange={(e) => setData('default_min_stock', e.target.value)}
                                error={errors.default_min_stock}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Alamat Toko
                            </label>
                            <textarea
                                rows={2}
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                            {errors.address && (
                                <p className="text-xs font-medium text-rose-500">{errors.address}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Pesan Footer Struk Pembelian
                            </label>
                            <textarea
                                rows={2}
                                value={data.receipt_footer}
                                onChange={(e) => setData('receipt_footer', e.target.value)}
                                placeholder="Terima kasih sudah berbelanja!"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>

                        {/* Logo Upload */}
                        <div className="space-y-2">
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Logo Toko (Opsional, PNG/JPG/WebP maks. 2MB)
                            </label>
                            <div className="flex flex-wrap items-center gap-4">
                                {logoPreview ? (
                                    <img
                                        src={logoPreview}
                                        alt="Logo Toko"
                                        className="h-16 w-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                                    />
                                ) : (
                                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-dashed border-slate-300 text-slate-400 dark:border-slate-700">
                                        <ImagePlus className="h-6 w-6" />
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0] || null;
                                            setData('logo', file);
                                            setData('remove_logo', false);
                                            if (file) {
                                                setLogoPreview(URL.createObjectURL(file));
                                            }
                                        }}
                                        className="block text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 py-1.5 file:py-2 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100 dark:file:bg-emerald-500/15 dark:file:text-emerald-300"
                                    />
                                    {logoPreview && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setLogoPreview(null);
                                                setData('logo', null);
                                                setData('remove_logo', true);
                                            }}
                                            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:underline cursor-pointer"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Hapus logo saat ini
                                        </button>
                                    )}
                                </div>
                            </div>
                            {errors.logo && (
                                <p className="text-xs font-medium text-rose-500">{errors.logo}</p>
                            )}
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                            <Button type="submit" disabled={processing}>
                                <Save className="h-4 w-4" />
                                {processing ? 'Menyimpan...' : 'Simpan Pengaturan Toko'}
                            </Button>
                        </div>
                    </form>
                </Card>

                {/* Right Live Receipt Preview */}
                <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                            <Receipt className="h-4 w-4 text-emerald-500" />
                            Pratinjau Langsung Struk Thermal
                        </div>
                        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px] font-bold dark:border-slate-700 dark:bg-slate-900">
                            {(['58mm', '80mm'] as const).map((w) => (
                                <button
                                    key={w}
                                    type="button"
                                    onClick={() => setPaperWidth(w)}
                                    className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                                        paperWidth === w
                                            ? 'bg-emerald-600 text-white'
                                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                                    }`}
                                >
                                    {w}
                                </button>
                            ))}
                        </div>
                    </div>

                    <ThermalReceipt
                        receipt={SAMPLE_RECEIPT}
                        paperWidth={paperWidth}
                        store={{
                            store_name: data.store_name || 'Nama Toko',
                            address: data.address,
                            phone: data.phone,
                            logo_url: logoPreview,
                            receipt_footer: data.receipt_footer,
                            default_min_stock: Number(data.default_min_stock || 5),
                        }}
                    />
                </div>
            </div>
        </AppLayout>
    );
}

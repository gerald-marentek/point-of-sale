import React, { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Calendar,
    CreditCard,
    DollarSign,
    FileSpreadsheet,
    FileText,
    Package,
    Receipt,
    RotateCcw,
    TrendingUp,
    Users,
} from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { toast } from 'sonner';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Button, Card } from '@/Components/ui/Primitives';
import { exportSalesReportToExcel } from '@/lib/exportExcel';
import { cn, formatNumber, formatRupiah } from '@/lib/utils';
import type { SharedPageProps } from '@/types';

interface Props {
    report: {
        summary: {
            gross_sales: number;
            total_returns: number;
            returns_count: number;
            total_revenue: number;
            total_transactions: number;
            total_items_sold: number;
            gross_profit: number;
            average_order: number;
            profit_margin: number;
        };
        dailySeries: Array<{
            date: string;
            label: string;
            revenue: number;
            profit: number;
            returns?: number;
            transactions: number;
        }>;
        byPaymentMethod: Array<{
            method: string;
            label: string;
            tx_count: number;
            total_amount: number;
        }>;
        byCashier: Array<{
            id: number;
            name: string;
            username: string;
            tx_count: number;
            total_items: number;
            total_amount: number;
        }>;
        topProducts: Array<{
            product_id: number;
            name: string;
            sku: string;
            total_qty: number;
            total_revenue: number;
            total_profit: number;
        }>;
    };
    cashiers: Array<{ id: number; name: string }>;
    filters: {
        preset: string;
        date_from: string;
        date_to: string;
        cashier_id: string;
        payment_method: string;
    };
}

export default function AdminReportsIndex({ report, cashiers, filters }: Props) {
    const { store } = usePage<SharedPageProps>().props;
    const [form, setForm] = useState(filters);
    const [exportingExcel, setExportingExcel] = useState(false);

    const navigate = (next: typeof form) => {
        setForm(next);
        router.get(route('admin.reports.index'), next, {
            preserveState: true,
            replace: true,
        });
    };

    const handleExportExcel = async () => {
        try {
            setExportingExcel(true);
            await exportSalesReportToExcel({
                storeName: store?.store_name || 'KasirKu POS',
                dateFrom: filters.date_from,
                dateTo: filters.date_to,
                ...report,
            });
            toast.success('Laporan Excel (.xlsx) berhasil diunduh.');
        } catch {
            toast.error('Gagal membuat file Excel.');
        } finally {
            setExportingExcel(false);
        }
    };

    const pdfExportUrl = route('admin.reports.export-pdf', {
        preset: filters.preset,
        date_from: filters.date_from,
        date_to: filters.date_to,
        cashier_id: filters.cashier_id,
        payment_method: filters.payment_method,
    });

    const { summary } = report;

    return (
        <AppLayout title="Laporan Penjualan">
            <div className="space-y-6 animate-fade-up">
                {/* Preset, Export & Filter Bar */}
                <Card className="p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950">
                            {[
                                { k: 'daily', l: 'Hari Ini' },
                                { k: 'weekly', l: '7 Hari' },
                                { k: 'monthly', l: 'Bulan Ini' },
                                { k: 'custom', l: 'Rentang Tanggal' },
                            ].map((p) => (
                                <button
                                    key={p.k}
                                    type="button"
                                    onClick={() => navigate({ ...form, preset: p.k })}
                                    className={cn(
                                        'rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer',
                                        form.preset === p.k
                                            ? 'bg-emerald-600 text-white shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                                    )}
                                >
                                    {p.l}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                disabled={exportingExcel}
                                onClick={handleExportExcel}
                                className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:text-emerald-300"
                            >
                                <FileSpreadsheet className="h-4 w-4" />
                                {exportingExcel ? 'Membuat Excel...' : 'Ekspor Excel (.xlsx)'}
                            </Button>
                            <a
                                href={pdfExportUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700"
                            >
                                <FileText className="h-4 w-4" />
                                Ekspor PDF
                            </a>
                        </div>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            navigate({ ...form, preset: 'custom' });
                        }}
                        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12 items-center"
                    >
                        <div className="lg:col-span-3">
                            <input
                                type="date"
                                value={form.date_from}
                                onChange={(e) =>
                                    setForm({ ...form, preset: 'custom', date_from: e.target.value })
                                }
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                        <div className="lg:col-span-3">
                            <input
                                type="date"
                                value={form.date_to}
                                onChange={(e) =>
                                    setForm({ ...form, preset: 'custom', date_to: e.target.value })
                                }
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                        <div className="lg:col-span-2">
                            <select
                                value={form.cashier_id}
                                onChange={(e) =>
                                    navigate({ ...form, cashier_id: e.target.value })
                                }
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            >
                                <option value="">Semua Kasir</option>
                                {cashiers.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="lg:col-span-2">
                            <select
                                value={form.payment_method}
                                onChange={(e) =>
                                    navigate({ ...form, payment_method: e.target.value })
                                }
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            >
                                <option value="">Semua Metode</option>
                                <option value="cash">Tunai</option>
                                <option value="qris">QRIS</option>
                                <option value="transfer">Transfer Bank</option>
                            </select>
                        </div>
                        <div className="lg:col-span-2">
                            <Button type="submit" size="sm" className="w-full h-9">
                                Terapkan
                            </Button>
                        </div>
                    </form>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                        <span>
                            Periode aktif: <strong>{filters.date_from}</strong> s/d{' '}
                            <strong>{filters.date_to}</strong> · Mengecualikan transaksi dibatalkan & memperhitungkan retur.
                        </span>
                    </div>
                </Card>

                {/* KPI Summary Cards */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className="p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                            <span>Pendapatan Bersih</span>
                            <DollarSign className="h-4 w-4 text-emerald-500" />
                        </div>
                        <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums">
                            {formatRupiah(summary.total_revenue)}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                            Bruto: {formatRupiah(summary.gross_sales)}
                        </p>
                    </Card>

                    <Card className="p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                            <span>Estimasi Laba Kotor</span>
                            <TrendingUp className="h-4 w-4 text-teal-500" />
                        </div>
                        <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                            {formatRupiah(summary.gross_profit)}
                        </p>
                        <p className="mt-1 text-[11px] text-emerald-600 font-semibold">
                            Margin bersih: {summary.profit_margin}%
                        </p>
                    </Card>

                    <Card className="p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                            <span>Transaksi Valid & Item</span>
                            <Receipt className="h-4 w-4 text-sky-500" />
                        </div>
                        <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums">
                            {formatNumber(summary.total_transactions)}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                            {formatNumber(summary.total_items_sold)} item · Avg {formatRupiah(summary.average_order)}
                        </p>
                    </Card>

                    <Card className="p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                            <span>Total Retur / Refund</span>
                            <RotateCcw className="h-4 w-4 text-rose-500" />
                        </div>
                        <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                            {formatRupiah(summary.total_returns)}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                            {summary.returns_count} dokumen retur
                        </p>
                    </Card>
                </div>

                {/* Daily Bar Chart */}
                <Card className="p-5">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                Perbandingan Pendapatan Bersih & Laba Kotor Harian
                            </h2>
                            <p className="text-xs text-slate-500">
                                Dihitung berdasarkan snapshot harga beli/jual serta dikurangi nilai retur
                            </p>
                        </div>
                        <BarChart3 className="h-4 w-4 text-emerald-500" />
                    </div>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={report.dailySeries}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.18} />
                                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                <YAxis
                                    tick={{ fontSize: 11, fill: '#64748b' }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`)}
                                />
                                <Tooltip
                                    formatter={(val: number, name: string) => [
                                        formatRupiah(val),
                                        name === 'revenue' ? 'Pendapatan Bersih' : 'Est. Laba Kotor',
                                    ]}
                                />
                                <Legend formatter={(v) => (v === 'revenue' ? 'Pendapatan Bersih' : 'Est. Laba Kotor')} />
                                <Bar dataKey="revenue" fill="#10b981" radius={[6, 6, 0, 0]} />
                                <Bar dataKey="profit" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Breakdown Grid: Payment Methods + Cashiers */}
                <div className="grid gap-6 lg:grid-cols-2">
                    <Card className="overflow-hidden">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                Berdasarkan Metode Pembayaran
                            </h3>
                            <CreditCard className="h-4 w-4 text-emerald-500" />
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {report.byPaymentMethod.length === 0 ? (
                                <p className="p-6 text-center text-xs text-slate-400">Belum ada data.</p>
                            ) : (
                                report.byPaymentMethod.map((row) => (
                                    <div
                                        key={row.method}
                                        className="flex items-center justify-between px-5 py-3.5 text-sm"
                                    >
                                        <div>
                                            <Badge
                                                variant={
                                                    row.method === 'cash'
                                                        ? 'emerald'
                                                        : row.method === 'qris'
                                                          ? 'violet'
                                                          : 'sky'
                                                }
                                            >
                                                {row.label}
                                            </Badge>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {row.tx_count} transaksi
                                            </p>
                                        </div>
                                        <p className="font-mono font-extrabold tabular-nums">
                                            {formatRupiah(row.total_amount)}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>

                    <Card className="overflow-hidden">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                Transaksi Berdasarkan Kasir
                            </h3>
                            <Users className="h-4 w-4 text-sky-500" />
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {report.byCashier.length === 0 ? (
                                <p className="p-6 text-center text-xs text-slate-400">Belum ada data.</p>
                            ) : (
                                report.byCashier.map((c) => (
                                    <div
                                        key={c.id}
                                        className="flex items-center justify-between px-5 py-3.5 text-sm"
                                    >
                                        <div>
                                            <p className="font-bold text-slate-900 dark:text-white">
                                                {c.name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                @{c.username} · {c.tx_count} trx · {c.total_items} item
                                            </p>
                                        </div>
                                        <p className="font-mono font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                                            {formatRupiah(c.total_amount)}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </div>

                {/* Top Products Detailed Table */}
                <Card className="overflow-hidden">
                    <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                            Laporan Produk Terlaris
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950/50">
                                <tr>
                                    <th className="px-5 py-3.5">#</th>
                                    <th className="px-5 py-3.5">Produk</th>
                                    <th className="px-5 py-3.5 text-center">Terjual</th>
                                    <th className="px-5 py-3.5 text-right">Pendapatan</th>
                                    <th className="px-5 py-3.5 text-right">Est. Laba Kotor</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {report.topProducts.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                                            Tidak ada produk terjual pada periode ini.
                                        </td>
                                    </tr>
                                ) : (
                                    report.topProducts.map((p, idx) => (
                                        <tr key={p.product_id}>
                                            <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-400">
                                                {idx + 1}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <p className="font-bold text-slate-900 dark:text-white">
                                                    {p.name}
                                                </p>
                                                <p className="font-mono text-[11px] text-slate-400">
                                                    {p.sku}
                                                </p>
                                            </td>
                                            <td className="px-5 py-3.5 text-center font-mono font-bold tabular-nums">
                                                {formatNumber(p.total_qty)}
                                            </td>
                                            <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums">
                                                {formatRupiah(p.total_revenue)}
                                            </td>
                                            <td className="px-5 py-3.5 text-right font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                                                {formatRupiah(p.total_profit)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </AppLayout>
    );
}

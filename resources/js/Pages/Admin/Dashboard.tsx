import React from 'react';
import { Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    Boxes,
    DollarSign,
    Package,
    Receipt,
    TrendingUp,
} from 'lucide-react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Card } from '@/Components/ui/Primitives';
import { cn, formatNumber, formatRupiah } from '@/lib/utils';

interface Props {
    period: string;
    kpis: {
        today_revenue: number;
        today_gross_sales?: number;
        today_returns?: number;
        today_transactions: number;
        today_items_sold: number;
        today_gross_profit: number;
        total_products: number;
        low_stock_count: number;
        out_of_stock_count: number;
        pending_cancel_requests?: number;
    };
    salesChart: Array<{
        date: string;
        label: string;
        revenue: number;
        profit: number;
        transactions: number;
    }>;
    topProducts: Array<{
        product_id: number;
        name: string;
        sku: string;
        total_qty: number;
        total_revenue: number;
    }>;
    recentTransactions: Array<{
        id: number;
        transaction_number: string;
        cashier_name: string;
        total_items: number;
        total_amount: number;
        payment_method: string;
        payment_method_label: string;
        status: string;
        status_label: string;
        transacted_at: string;
    }>;
    lowStockAlerts: Array<{
        id: number;
        name: string;
        sku: string;
        stock: number;
        min_stock: number;
        unit: string;
        category?: { name: string };
    }>;
}

export default function AdminDashboard({
    period,
    kpis,
    salesChart,
    topProducts,
    recentTransactions,
    lowStockAlerts,
}: Props) {
    const changePeriod = (next: string) => {
        router.get(route('admin.dashboard'), { period: next }, { preserveState: true, preserveScroll: true });
    };

    const maxTopQty = Math.max(...topProducts.map((p) => p.total_qty), 1);

    return (
        <AppLayout title="Dashboard Admin">
            <div className="space-y-6 animate-fade-up">
                {(kpis.pending_cancel_requests ?? 0) > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3.5 dark:border-amber-500/30 dark:bg-amber-500/10">
                        <div className="flex items-center gap-2.5 text-xs font-bold text-amber-900 dark:text-amber-200">
                            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                            <span>
                                Ada {kpis.pending_cancel_requests} pengajuan pembatalan transaksi dari Kasir yang menunggu persetujuan Anda.
                            </span>
                        </div>
                        <Link
                            href={route('admin.transactions.index', { status: 'cancel_requested' })}
                            className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                        >
                            Tinjau Sekarang <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                )}

                {/* KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className="p-5 relative overflow-hidden">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    Penjualan Hari Ini
                                </p>
                                <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                                    {formatRupiah(kpis.today_revenue)}
                                </p>
                                <p className="mt-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                                    {formatNumber(kpis.today_items_sold)} item terjual hari ini
                                </p>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                                <DollarSign className="h-5 w-5" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    Estimasi Laba Kotor Hari Ini
                                </p>
                                <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                                    {formatRupiah(kpis.today_gross_profit)}
                                </p>
                                <p className="mt-1.5 text-xs text-slate-500">
                                    Margin hari ini:{' '}
                                    <span className="font-bold text-slate-700 dark:text-slate-200">
                                        {kpis.today_revenue > 0
                                            ? `${Math.round((kpis.today_gross_profit / kpis.today_revenue) * 100)}%`
                                            : '0%'}
                                    </span>
                                </p>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                                <TrendingUp className="h-5 w-5" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    Transaksi Hari Ini
                                </p>
                                <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                                    {formatNumber(kpis.today_transactions)}
                                </p>
                                <p className="mt-1.5 text-xs text-slate-500">
                                    Total produk terdaftar:{' '}
                                    <span className="font-bold text-slate-700 dark:text-slate-200">
                                        {kpis.total_products} SKU
                                    </span>
                                </p>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                                <Receipt className="h-5 w-5" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    Peringatan Persediaan
                                </p>
                                <div className="mt-2 flex items-baseline gap-3">
                                    <span className="font-mono text-2xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
                                        {kpis.low_stock_count}
                                    </span>
                                    <span className="text-xs text-slate-500">menipis</span>
                                    <span className="font-mono text-2xl font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                                        {kpis.out_of_stock_count}
                                    </span>
                                    <span className="text-xs text-slate-500">habis</span>
                                </div>
                                <Link
                                    href={route('admin.stocks.index')}
                                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                                >
                                    Kelola Stok <ArrowRight className="h-3 w-3" />
                                </Link>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Sales Chart + Top Products */}
                <div className="grid gap-6 lg:grid-cols-12">
                    <Card className="p-5 lg:col-span-8">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                            <div>
                                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                    Grafik Penjualan & Estimasi Laba
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Performa pendapatan harian dari transaksi valid
                                </p>
                            </div>
                            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950">
                                {[
                                    { k: '7d', l: '7 Hari' },
                                    { k: '14d', l: '14 Hari' },
                                    { k: '30d', l: '30 Hari' },
                                    { k: 'month', l: 'Bulan Ini' },
                                ].map((p) => (
                                    <button
                                        key={p.k}
                                        type="button"
                                        onClick={() => changePeriod(p.k)}
                                        className={cn(
                                            'rounded-lg px-3 py-1 text-xs font-bold transition cursor-pointer',
                                            period === p.k
                                                ? 'bg-emerald-600 text-white shadow-xs'
                                                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                                        )}
                                    >
                                        {p.l}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={salesChart} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.25} />
                                            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.18} />
                                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <YAxis
                                        tick={{ fontSize: 11, fill: '#64748b' }}
                                        axisLine={false}
                                        tickLine={false}
                                        tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`)}
                                    />
                                    <Tooltip
                                        formatter={(value: number, name: string) => [
                                            formatRupiah(value),
                                            name === 'revenue' ? 'Pendapatan' : 'Est. Laba Kotor',
                                        ]}
                                        contentStyle={{
                                            borderRadius: '12px',
                                            border: '1px solid rgba(148,163,184,0.2)',
                                            fontSize: '12px',
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#10b981"
                                        strokeWidth={2.5}
                                        fill="url(#revGrad)"
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="profit"
                                        stroke="#0ea5e9"
                                        strokeWidth={2}
                                        fill="url(#profGrad)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    {/* Top Products */}
                    <Card className="p-5 lg:col-span-4 flex flex-col">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                    Produk Terlaris
                                </h2>
                                <p className="text-xs text-slate-500">Berdasarkan kuantitas terjual</p>
                            </div>
                            <Package className="h-4 w-4 text-emerald-500" />
                        </div>

                        <div className="space-y-4 flex-1">
                            {topProducts.length === 0 ? (
                                <p className="py-10 text-center text-xs text-slate-400">
                                    Belum ada data penjualan pada periode ini.
                                </p>
                            ) : (
                                topProducts.map((p, i) => (
                                    <div key={p.product_id} className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-2 text-xs">
                                            <div className="min-w-0">
                                                <span className="mr-1.5 font-mono font-bold text-emerald-600">
                                                    #{i + 1}
                                                </span>
                                                <span className="font-bold text-slate-800 dark:text-slate-100 truncate">
                                                    {p.name}
                                                </span>
                                            </div>
                                            <span className="shrink-0 font-mono font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                                                {p.total_qty} terjual
                                            </span>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                                                style={{
                                                    width: `${Math.max(10, Math.round((p.total_qty / maxTopQty) * 100))}%`,
                                                }}
                                            />
                                        </div>
                                        <p className="text-[11px] font-mono text-slate-400 tabular-nums">
                                            Omzet: {formatRupiah(p.total_revenue)}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </div>

                {/* Bottom Grid: Recent Transactions + Low Stock Alert */}
                <div className="grid gap-6 lg:grid-cols-12">
                    <Card className="lg:col-span-8 overflow-hidden">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                            <div>
                                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                    Transaksi Terbaru
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Aktivitas penjualan terkini dari seluruh kasir
                                </p>
                            </div>
                            <Link
                                href={route('admin.transactions.index')}
                                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                            >
                                Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-100 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-950/50">
                                    <tr>
                                        <th className="px-5 py-3">No. Transaksi</th>
                                        <th className="px-5 py-3">Kasir</th>
                                        <th className="px-5 py-3">Metode</th>
                                        <th className="px-5 py-3 text-right">Total</th>
                                        <th className="px-5 py-3 text-right">Waktu</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {recentTransactions.map((tx) => (
                                        <tr
                                            key={tx.id}
                                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="px-5 py-3.5">
                                                <Link
                                                    href={route('admin.transactions.show', tx.id)}
                                                    className="font-mono font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                                                >
                                                    {tx.transaction_number}
                                                </Link>
                                            </td>
                                            <td className="px-5 py-3.5 font-semibold text-slate-700 dark:text-slate-200">
                                                {tx.cashier_name}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <Badge
                                                    variant={
                                                        tx.payment_method === 'cash'
                                                            ? 'emerald'
                                                            : tx.payment_method === 'qris'
                                                              ? 'violet'
                                                              : 'sky'
                                                    }
                                                >
                                                    {tx.payment_method_label}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-3.5 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                                                {formatRupiah(tx.total_amount)}
                                            </td>
                                            <td className="px-5 py-3.5 text-right text-slate-500 whitespace-nowrap">
                                                {tx.transacted_at}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                    {/* Low Stock Alerts */}
                    <Card className="lg:col-span-4 overflow-hidden">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                            <div>
                                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                    Perlu Restock Segera
                                </h2>
                                <p className="text-xs text-slate-500">Produk stok menipis & habis</p>
                            </div>
                            <Boxes className="h-4 w-4 text-amber-500" />
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {lowStockAlerts.length === 0 ? (
                                <p className="p-6 text-center text-xs text-slate-400">
                                    Semua stok produk dalam kondisi aman.
                                </p>
                            ) : (
                                lowStockAlerts.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between gap-3 px-5 py-3.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                                {item.name}
                                            </p>
                                            <p className="font-mono text-[11px] text-slate-400">
                                                {item.sku} · Min {item.min_stock} {item.unit}
                                            </p>
                                        </div>
                                        <Badge variant={item.stock <= 0 ? 'rose' : 'amber'}>
                                            {item.stock <= 0 ? 'Habis' : `${item.stock} ${item.unit}`}
                                        </Badge>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}

import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    DollarSign,
    PackageCheck,
    Receipt,
    ShoppingCart,
    Sparkles,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Card } from '@/Components/ui/Primitives';
import { formatNumber, formatRupiah } from '@/lib/utils';
import type { SharedPageProps } from '@/types';

interface Props {
    summary: {
        today_transactions: number;
        today_sales: number;
        today_items: number;
        total_all_time: number;
    };
    recentTransactions: Array<{
        id: number;
        transaction_number: string;
        total_items: number;
        total_amount: number;
        payment_method: string;
        payment_method_label: string;
        status: string;
        status_label: string;
        transacted_at: string;
    }>;
}

export default function CashierDashboard({ summary, recentTransactions }: Props) {
    const { auth, store } = usePage<SharedPageProps>().props;

    return (
        <AppLayout title="Dashboard Kasir">
            <div className="space-y-6 animate-fade-up">
                {/* Hero Banner */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-6 sm:p-8 text-white shadow-lg">
                    <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-emerald-500/25 blur-3xl" />
                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                        <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                                <Sparkles className="h-3.5 w-3.5" />
                                Shift Aktif · {store?.store_name}
                            </span>
                            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                Halo, {auth.user?.name}!
                            </h2>
                            <p className="text-sm text-slate-300">
                                Siap melayani pelanggan hari ini? Buka halaman mesin kasir untuk
                                memulai transaksi cepat.
                            </p>
                        </div>

                        <Link
                            href={route('cashier.pos')}
                            className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-emerald-500 px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400 active:scale-[0.99] shrink-0"
                        >
                            <ShoppingCart className="h-5 w-5" />
                            Buka Mesin Kasir (POS)
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>

                {/* Cashier KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <Card className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold text-slate-500">
                                    Penjualan Anda Hari Ini
                                </p>
                                <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                                    {formatRupiah(summary.today_sales)}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                                <DollarSign className="h-5 w-5" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold text-slate-500">
                                    Transaksi Anda Hari Ini
                                </p>
                                <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums">
                                    {formatNumber(summary.today_transactions)}
                                </p>
                                <p className="mt-1 text-[11px] text-slate-400">
                                    Total keseluruhan: {summary.total_all_time} transaksi
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                                <Receipt className="h-5 w-5" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold text-slate-500">
                                    Item Terjual Hari Ini
                                </p>
                                <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums">
                                    {formatNumber(summary.today_items)}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                                <PackageCheck className="h-5 w-5" />
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Recent Transactions of this Cashier */}
                <Card className="overflow-hidden">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                Transaksi Terbaru Anda
                            </h3>
                            <p className="text-xs text-slate-500">
                                Hanya menampilkan transaksi yang diproses oleh akun Anda
                            </p>
                        </div>
                        <Link
                            href={route('cashier.transactions.index')}
                            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                        >
                            Semua Riwayat <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950/50">
                                <tr>
                                    <th className="px-5 py-3">No. Transaksi</th>
                                    <th className="px-5 py-3">Waktu</th>
                                    <th className="px-5 py-3 text-center">Item</th>
                                    <th className="px-5 py-3">Metode</th>
                                    <th className="px-5 py-3 text-right">Total</th>
                                    <th className="px-5 py-3 text-right">Struk</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {recentTransactions.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-10 text-center text-slate-400 text-xs">
                                            Belum ada transaksi. Klik tombol "Buka Mesin Kasir" untuk mulai berjualan.
                                        </td>
                                    </tr>
                                ) : (
                                    recentTransactions.map((tx) => (
                                        <tr
                                            key={tx.id}
                                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                                                {tx.transaction_number}
                                            </td>
                                            <td className="px-5 py-3.5 text-xs text-slate-500">
                                                {tx.transacted_at}
                                            </td>
                                            <td className="px-5 py-3.5 text-center font-mono text-xs tabular-nums">
                                                {tx.total_items}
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
                                            <td className="px-5 py-3.5 text-right font-mono font-bold tabular-nums">
                                                {formatRupiah(tx.total_amount)}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <Link
                                                    href={route('cashier.transactions.show', tx.id)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300"
                                                >
                                                    <Receipt className="h-3.5 w-3.5" />
                                                    Lihat Struk
                                                </Link>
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

import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Eye, Filter, RotateCcw, Search } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Button, Card, Pagination } from '@/Components/ui/Primitives';
import { formatRupiah } from '@/lib/utils';
import type { Paginated } from '@/types';

interface TxRow {
    id: number;
    transaction_number: string;
    cashier_name: string;
    total_items: number;
    total_amount: number;
    payment_method: string;
    payment_method_label: string;
    status: string;
    status_label: string;
    cancel_reason?: string | null;
    returns_count?: number;
    transacted_at: string;
}

interface Props {
    transactions: Paginated<TxRow>;
    cashiers: Array<{ id: number; name: string }>;
    filters: {
        search: string;
        date_from: string;
        date_to: string;
        status: string;
        cashier_id: string;
    };
}

export default function AdminTransactionsIndex({ transactions, cashiers, filters }: Props) {
    const [form, setForm] = useState(filters);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(route('admin.transactions.index'), form, {
            preserveState: true,
            replace: true,
        });
    };

    const resetFilter = () => {
        const clean = { search: '', date_from: '', date_to: '', status: 'all', cashier_id: '' };
        setForm(clean);
        router.get(route('admin.transactions.index'), clean, { replace: true });
    };

    const statusVariant = (status: string) => {
        if (status === 'cancelled') return 'rose';
        if (status === 'cancel_requested') return 'amber';
        return 'emerald';
    };

    return (
        <AppLayout title="Riwayat Transaksi">
            <div className="space-y-6 animate-fade-up">
                {/* Filter Card */}
                <Card className="p-4">
                    <form onSubmit={submit} className="grid gap-3 md:grid-cols-12">
                        <div className="relative md:col-span-3">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={form.search}
                                onChange={(e) => setForm({ ...form, search: e.target.value })}
                                placeholder="No. Transaksi (TRX-...)"
                                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <input
                                type="date"
                                value={form.date_from}
                                onChange={(e) => setForm({ ...form, date_from: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <input
                                type="date"
                                value={form.date_to}
                                onChange={(e) => setForm({ ...form, date_to: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <select
                                value={form.status}
                                onChange={(e) => setForm({ ...form, status: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            >
                                <option value="all">Semua Status</option>
                                <option value="completed">Selesai</option>
                                <option value="cancel_requested">Pengajuan Batal</option>
                                <option value="cancelled">Dibatalkan</option>
                            </select>
                        </div>
                        <div className="md:col-span-1">
                            <select
                                value={form.cashier_id}
                                onChange={(e) => setForm({ ...form, cashier_id: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            >
                                <option value="">Kasir</option>
                                {cashiers.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="md:col-span-2 flex items-center gap-1.5">
                            <Button type="submit" size="sm" className="flex-1">
                                <Filter className="h-3.5 w-3.5" />
                                Filter
                            </Button>
                            <Button type="button" size="sm" variant="outline" onClick={resetFilter}>
                                Reset
                            </Button>
                        </div>
                    </form>
                </Card>

                {/* Transactions Table */}
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950/50">
                                <tr>
                                    <th className="px-5 py-3.5">No. Transaksi</th>
                                    <th className="px-5 py-3.5">Waktu</th>
                                    <th className="px-5 py-3.5">Kasir</th>
                                    <th className="px-5 py-3.5 text-center">Item</th>
                                    <th className="px-5 py-3.5">Pembayaran</th>
                                    <th className="px-5 py-3.5 text-right">Total</th>
                                    <th className="px-5 py-3.5 text-center">Status</th>
                                    <th className="px-5 py-3.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {transactions.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-5 py-12 text-center text-slate-400">
                                            Tidak ada transaksi ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    transactions.data.map((tx) => (
                                        <tr
                                            key={tx.id}
                                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="px-5 py-3.5">
                                                <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                                                    {tx.transaction_number}
                                                </p>
                                                {(tx.returns_count ?? 0) > 0 && (
                                                    <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-rose-500">
                                                        <RotateCcw className="h-3 w-3" />
                                                        {tx.returns_count} retur
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                                                {tx.transacted_at}
                                            </td>
                                            <td className="px-5 py-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                                                {tx.cashier_name}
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
                                            <td className="px-5 py-3.5 text-center">
                                                <Badge variant={statusVariant(tx.status)}>
                                                    {tx.status_label}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <Link
                                                    href={route('admin.transactions.show', tx.id)}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    Detail
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Pagination data={transactions} />
                </Card>
            </div>
        </AppLayout>
    );
}

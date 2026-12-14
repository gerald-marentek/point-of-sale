import React, { useEffect, useMemo, useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    PackageCheck,
    RotateCcw,
    Search,
    XCircle,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Button, Card, Input, Pagination } from '@/Components/ui/Primitives';
import { cn, formatNumber, formatRupiah } from '@/lib/utils';
import type { Paginated } from '@/types';

interface ReturnRow {
    id: number;
    return_number: string;
    transaction_id: number;
    transaction_number: string;
    processor_name: string;
    reason: string;
    total_refund_amount: number;
    returned_at: string;
    items: Array<{
        id: number;
        product_name: string;
        sku: string;
        unit: string;
        quantity: number;
        refund_subtotal: number;
        is_resellable: boolean;
    }>;
}

interface FoundTransaction {
    id: number;
    transaction_number: string;
    cashier_name: string;
    transacted_at: string;
    total_amount: number;
    details: Array<{
        id: number;
        product_name: string;
        sku: string;
        unit: string;
        unit_price: number;
        quantity: number;
        returned_quantity: number;
        returnable_quantity: number;
    }>;
}

interface Props {
    returns: Paginated<ReturnRow>;
    foundTransaction: FoundTransaction | null;
    lookupError: string | null;
    recentCompleted: Array<{
        transaction_number: string;
        total_amount: number;
        transacted_at: string;
    }>;
    filters: { search: string; trx: string };
    summary: {
        total_returns: number;
        total_refund: number;
        today_returns: number;
    };
}

export default function AdminReturnsIndex({
    returns,
    foundTransaction,
    lookupError,
    recentCompleted,
    filters,
    summary,
}: Props) {
    const [trxQuery, setTrxQuery] = useState(filters.trx || '');
    const [historySearch, setHistorySearch] = useState(filters.search || '');

    const [returnDraft, setReturnDraft] = useState<
        Record<number, { quantity: number; is_resellable: boolean }>
    >({});

    const { data, setData, post, processing, errors, reset } = useForm<{
        transaction_id: number | '';
        reason: string;
        items: Array<{
            transaction_detail_id: number;
            quantity: number;
            is_resellable: boolean;
        }>;
    }>({
        transaction_id: foundTransaction?.id ?? '',
        reason: '',
        items: [],
    });

    useEffect(() => {
        if (foundTransaction) {
            const init: Record<number, { quantity: number; is_resellable: boolean }> = {};
            foundTransaction.details.forEach((d) => {
                init[d.id] = { quantity: 0, is_resellable: true };
            });
            setReturnDraft(init);
            setData('transaction_id', foundTransaction.id);
        } else {
            setReturnDraft({});
            setData('transaction_id', '');
        }
    }, [foundTransaction?.id]);

    const lookupTransaction = (trxNumber: string) => {
        setTrxQuery(trxNumber);
        router.get(
            route('admin.returns.index'),
            { trx: trxNumber.trim(), search: historySearch },
            { preserveState: true, replace: true }
        );
    };

    const totalRefundPreview = useMemo(() => {
        if (!foundTransaction) return 0;
        return foundTransaction.details.reduce((acc, d) => {
            const qty = returnDraft[d.id]?.quantity ?? 0;
            return acc + qty * d.unit_price;
        }, 0);
    }, [foundTransaction, returnDraft]);

    const totalQtyPreview = useMemo(() => {
        return Object.values(returnDraft).reduce((acc, row) => acc + (row.quantity || 0), 0);
    }, [returnDraft]);

    const submitReturn = (e: React.FormEvent) => {
        e.preventDefault();
        if (!foundTransaction) return;

        const items = Object.entries(returnDraft)
            .map(([detailId, val]) => ({
                transaction_detail_id: Number(detailId),
                quantity: val.quantity,
                is_resellable: val.is_resellable,
            }))
            .filter((i) => i.quantity > 0);

        router.post(
            route('admin.returns.store'),
            {
                transaction_id: foundTransaction.id,
                reason: data.reason,
                items,
            },
            {
                onSuccess: () => {
                    reset();
                    setTrxQuery('');
                },
            }
        );
    };

    return (
        <AppLayout title="Retur Barang">
            <div className="space-y-6 animate-fade-up">
                {/* KPI Strip */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <Card className="p-4">
                        <p className="text-xs font-semibold text-slate-500">Total Dokumen Retur</p>
                        <p className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums">
                            {formatNumber(summary.total_returns)}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-semibold text-slate-500">Retur Hari Ini</p>
                        <p className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
                            {formatNumber(summary.today_returns)}
                        </p>
                    </Card>
                    <Card className="p-4">
                        <p className="text-xs font-semibold text-slate-500">Total Pengembalian Dana</p>
                        <p className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                            {formatRupiah(summary.total_refund)}
                        </p>
                    </Card>
                </div>

                {/* Process New Return Card */}
                <Card className="p-5 space-y-5">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                                <RotateCcw className="h-4 w-4 text-emerald-500" />
                                Proses Retur Baru
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Cari nomor transaksi asal untuk memilih produk yang dikembalikan pelanggan.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            lookupTransaction(trxQuery);
                        }}
                        className="flex flex-col sm:flex-row gap-2.5"
                    >
                        <div className="relative flex-1 max-w-md">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={trxQuery}
                                onChange={(e) => setTrxQuery(e.target.value)}
                                placeholder="Masukkan nomor transaksi (misal: TRX-20261214-0001)"
                                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                        <Button type="submit">Cari Transaksi</Button>
                    </form>

                    {/* Recent Completed Transactions Quick Chips */}
                    {recentCompleted.length > 0 && !foundTransaction && (
                        <div className="space-y-2">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Atau pilih dari transaksi selesai terbaru:
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {recentCompleted.map((t) => (
                                    <button
                                        key={t.transaction_number}
                                        type="button"
                                        onClick={() => lookupTransaction(t.transaction_number)}
                                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs transition hover:border-emerald-500 hover:bg-emerald-50/60 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-emerald-500 cursor-pointer"
                                    >
                                        <span className="font-mono font-bold text-slate-800 dark:text-slate-100">
                                            {t.transaction_number}
                                        </span>
                                        <span className="ml-2 text-[11px] text-slate-500">
                                            {formatRupiah(t.total_amount)}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {lookupError && (
                        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            {lookupError}
                        </div>
                    )}

                    {/* Found Transaction Return Form */}
                    {foundTransaction && (
                        <form
                            onSubmit={submitReturn}
                            className="space-y-4 rounded-2xl border border-emerald-200/80 bg-emerald-50/30 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/5 animate-fade-up"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/60 pb-3 dark:border-emerald-500/20">
                                <div>
                                    <p className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                                        {foundTransaction.transaction_number}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {foundTransaction.transacted_at} · Kasir:{' '}
                                        {foundTransaction.cashier_name} · Total:{' '}
                                        {formatRupiah(foundTransaction.total_amount)}
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => lookupTransaction('')}
                                >
                                    Ganti Transaksi
                                </Button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead>
                                        <tr className="border-b border-slate-200/80 text-slate-500 dark:border-slate-800">
                                            <th className="py-2.5 pr-3">Produk</th>
                                            <th className="py-2.5 px-2 text-center">Beli / Sisa Retur</th>
                                            <th className="py-2.5 px-2 text-center">Qty Retur</th>
                                            <th className="py-2.5 px-2">Kondisi Barang</th>
                                            <th className="py-2.5 pl-2 text-right">Refund</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                                        {foundTransaction.details.map((d) => {
                                            const draft = returnDraft[d.id] || {
                                                quantity: 0,
                                                is_resellable: true,
                                            };
                                            const disabled = d.returnable_quantity <= 0;

                                            return (
                                                <tr key={d.id} className={cn(disabled && 'opacity-50')}>
                                                    <td className="py-3 pr-3">
                                                        <p className="font-bold text-slate-900 dark:text-white">
                                                            {d.product_name}
                                                        </p>
                                                        <p className="font-mono text-[11px] text-slate-400">
                                                            {d.sku} · {formatRupiah(d.unit_price)}/{d.unit}
                                                        </p>
                                                    </td>
                                                    <td className="py-3 px-2 text-center font-mono tabular-nums">
                                                        {d.quantity} /{' '}
                                                        <strong className="text-emerald-600">
                                                            {d.returnable_quantity}
                                                        </strong>
                                                    </td>
                                                    <td className="py-3 px-2 text-center">
                                                        <input
                                                            type="number"
                                                            min={0}
                                                            max={d.returnable_quantity}
                                                            disabled={disabled}
                                                            value={draft.quantity}
                                                            onChange={(e) => {
                                                                const v = Math.min(
                                                                    d.returnable_quantity,
                                                                    Math.max(0, parseInt(e.target.value, 10) || 0)
                                                                );
                                                                setReturnDraft({
                                                                    ...returnDraft,
                                                                    [d.id]: { ...draft, quantity: v },
                                                                });
                                                            }}
                                                            className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-center font-mono font-bold tabular-nums focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                                                        />
                                                    </td>
                                                    <td className="py-3 px-2">
                                                        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                                                            <input
                                                                type="checkbox"
                                                                disabled={disabled}
                                                                checked={draft.is_resellable}
                                                                onChange={(e) =>
                                                                    setReturnDraft({
                                                                        ...returnDraft,
                                                                        [d.id]: {
                                                                            ...draft,
                                                                            is_resellable: e.target.checked,
                                                                        },
                                                                    })
                                                                }
                                                                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                                            />
                                                            <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                                                                {draft.is_resellable
                                                                    ? 'Layak jual (tambah stok)'
                                                                    : 'Rusak (tidak tambah stok)'}
                                                            </span>
                                                        </label>
                                                    </td>
                                                    <td className="py-3 pl-2 text-right font-mono font-bold tabular-nums text-rose-600 dark:text-rose-400">
                                                        {formatRupiah(draft.quantity * d.unit_price)}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {errors.items && (
                                <p className="text-xs font-semibold text-rose-500">{errors.items}</p>
                            )}

                            <div className="grid gap-4 md:grid-cols-12 items-end pt-2">
                                <div className="md:col-span-7">
                                    <Input
                                        label="Alasan Retur Barang (Wajib)"
                                        value={data.reason}
                                        onChange={(e) => setData('reason', e.target.value)}
                                        error={errors.reason}
                                        placeholder="Contoh: Kemasan bocor / Salah beli varian / Kadaluarsa"
                                        required
                                    />
                                </div>
                                <div className="md:col-span-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-white p-3.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-900">
                                    <div>
                                        <p className="text-[11px] text-slate-500">
                                            Total Refund ({totalQtyPreview} item)
                                        </p>
                                        <p className="font-mono text-lg font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                                            {formatRupiah(totalRefundPreview)}
                                        </p>
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={processing || totalQtyPreview <= 0}
                                    >
                                        {processing ? 'Memproses...' : 'Simpan Retur'}
                                    </Button>
                                </div>
                            </div>
                        </form>
                    )}
                </Card>

                {/* Return History Table */}
                <Card className="overflow-hidden">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                Riwayat Retur Barang
                            </h3>
                            <p className="text-xs text-slate-500">
                                Seluruh retur terhubung dengan transaksi penjualan asal
                            </p>
                        </div>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                router.get(
                                    route('admin.returns.index'),
                                    { search: historySearch, trx: trxQuery },
                                    { preserveState: true, replace: true }
                                );
                            }}
                            className="relative w-full sm:w-64"
                        >
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={historySearch}
                                onChange={(e) => setHistorySearch(e.target.value)}
                                placeholder="Cari No. Retur / No. TRX..."
                                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </form>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-500 dark:border-slate-800 dark:bg-slate-950/50">
                                <tr>
                                    <th className="px-5 py-3.5">No. Retur & Waktu</th>
                                    <th className="px-5 py-3.5">Transaksi Asal</th>
                                    <th className="px-5 py-3.5">Item Diretur</th>
                                    <th className="px-5 py-3.5">Alasan & Pemroses</th>
                                    <th className="px-5 py-3.5 text-right">Total Refund</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {returns.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                                            Belum ada riwayat retur barang.
                                        </td>
                                    </tr>
                                ) : (
                                    returns.data.map((r) => (
                                        <tr key={r.id}>
                                            <td className="px-5 py-4 align-top whitespace-nowrap">
                                                <p className="font-mono font-bold text-slate-900 dark:text-white">
                                                    {r.return_number}
                                                </p>
                                                <p className="text-[11px] text-slate-400">
                                                    {r.returned_at}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4 align-top">
                                                <Link
                                                    href={route('admin.transactions.show', r.transaction_id)}
                                                    className="font-mono font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                                                >
                                                    {r.transaction_number}
                                                </Link>
                                            </td>
                                            <td className="px-5 py-4 align-top space-y-1.5">
                                                {r.items.map((it) => (
                                                    <div key={it.id} className="flex flex-wrap items-center gap-1.5">
                                                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                                                            {it.product_name}
                                                        </span>
                                                        <span className="font-mono text-slate-500">
                                                            ×{it.quantity} {it.unit}
                                                        </span>
                                                        <Badge variant={it.is_resellable ? 'emerald' : 'rose'}>
                                                            {it.is_resellable ? (
                                                                <>
                                                                    <PackageCheck className="h-3 w-3" /> Stok Kembali
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <XCircle className="h-3 w-3" /> Rusak
                                                                </>
                                                            )}
                                                        </Badge>
                                                    </div>
                                                ))}
                                            </td>
                                            <td className="px-5 py-4 align-top">
                                                <p className="text-slate-700 dark:text-slate-200">{r.reason}</p>
                                                <p className="text-[11px] text-slate-400 mt-0.5">
                                                    oleh {r.processor_name}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4 align-top text-right font-mono text-sm font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                                                {formatRupiah(r.total_refund_amount)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Pagination data={returns} />
                </Card>
            </div>
        </AppLayout>
    );
}

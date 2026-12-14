import React, { useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    Ban,
    CheckCircle2,
    Clock,
    CreditCard,
    Printer,
    Receipt,
    RotateCcw,
    XCircle,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import ThermalReceipt from '@/Components/pos/ThermalReceipt';
import { Badge, Button, Card, Input, Modal } from '@/Components/ui/Primitives';
import { formatRupiah } from '@/lib/utils';
import type { ReceiptData, SharedPageProps } from '@/types';

export default function TransactionShow({
    transaction,
    backRoute,
}: {
    transaction: ReceiptData;
    backRoute: string;
}) {
    const { store, auth } = usePage<SharedPageProps>().props;
    const isAdmin = auth.user?.role === 'admin';

    const [paperWidth, setPaperWidth] = useState<'58mm' | '80mm'>('80mm');
    const [cancelModalOpen, setCancelModalOpen] = useState(false);

    const cancelForm = useForm({
        reason: transaction.cancel_reason || '',
    });

    const statusBadge = () => {
        if (transaction.status === 'cancelled') {
            return (
                <Badge variant="rose">
                    <XCircle className="h-3.5 w-3.5" />
                    {transaction.status_label || 'Dibatalkan'}
                </Badge>
            );
        }
        if (transaction.status === 'cancel_requested') {
            return (
                <Badge variant="amber">
                    <Clock className="h-3.5 w-3.5" />
                    {transaction.status_label || 'Pengajuan Batal'}
                </Badge>
            );
        }
        return (
            <Badge variant="emerald">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {transaction.status_label || 'Selesai'}
            </Badge>
        );
    };

    const submitCancel = (e: React.FormEvent) => {
        e.preventDefault();
        const targetRoute = isAdmin
            ? route('admin.transactions.cancel', transaction.id)
            : route('cashier.transactions.request-cancel', transaction.id);

        cancelForm.post(targetRoute, {
            preserveScroll: true,
            onSuccess: () => {
                setCancelModalOpen(false);
            },
        });
    };

    const handleRejectCancel = () => {
        if (!confirm('Tolak pengajuan pembatalan ini dan kembalikan status ke Selesai?')) return;
        router.post(
            route('admin.transactions.reject-cancel', transaction.id),
            {},
            { preserveScroll: true }
        );
    };

    return (
        <AppLayout title={`Detail Transaksi ${transaction.transaction_number}`}>
            <div className="space-y-6 animate-fade-up">
                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 no-print">
                    <Link
                        href={backRoute}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali ke Riwayat
                    </Link>

                    <div className="flex flex-wrap items-center gap-2">
                        {isAdmin && transaction.status === 'completed' && (
                            <>
                                <Link
                                    href={route('admin.returns.index', {
                                        trx: transaction.transaction_number,
                                    })}
                                    className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
                                >
                                    <RotateCcw className="h-4 w-4" />
                                    Proses Retur
                                </Link>
                                <Button
                                    variant="danger"
                                    size="sm"
                                    className="h-9"
                                    onClick={() => {
                                        cancelForm.setData('reason', '');
                                        setCancelModalOpen(true);
                                    }}
                                >
                                    <Ban className="h-4 w-4" />
                                    Batalkan Transaksi
                                </Button>
                            </>
                        )}

                        {!isAdmin &&
                            transaction.status === 'completed' &&
                            !transaction.has_returns && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-9 border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-500/30 dark:text-amber-300"
                                    onClick={() => {
                                        cancelForm.setData('reason', '');
                                        setCancelModalOpen(true);
                                    }}
                                >
                                    <AlertTriangle className="h-4 w-4" />
                                    Ajukan Pembatalan
                                </Button>
                            )}

                        <Button onClick={() => window.print()}>
                            <Printer className="h-4 w-4" />
                            Cetak Struk ({paperWidth})
                        </Button>
                    </div>
                </div>

                {/* Cancellation Request Alert Banner */}
                {transaction.status === 'cancel_requested' && (
                    <div className="rounded-2xl border border-amber-300 bg-amber-50/90 p-5 dark:border-amber-500/30 dark:bg-amber-500/10 no-print">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-sm font-extrabold text-amber-900 dark:text-amber-200">
                                        Pengajuan Pembatalan Menunggu Persetujuan Admin
                                    </p>
                                    <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
                                        Alasan kasir: <strong>"{transaction.cancel_reason}"</strong>
                                    </p>
                                </div>
                            </div>
                            {isAdmin && (
                                <div className="flex items-center gap-2 shrink-0">
                                    <Button variant="outline" size="sm" onClick={handleRejectCancel}>
                                        Tolak Pengajuan
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => {
                                            cancelForm.setData(
                                                'reason',
                                                transaction.cancel_reason || ''
                                            );
                                            setCancelModalOpen(true);
                                        }}
                                    >
                                        Setujui & Batalkan
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Cancelled Info Banner */}
                {transaction.status === 'cancelled' && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50/90 p-5 dark:border-rose-500/30 dark:bg-rose-500/10 no-print">
                        <div className="flex items-start gap-3">
                            <Ban className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-extrabold text-rose-900 dark:text-rose-200">
                                    Transaksi Ini Telah Dibatalkan (Stok Dikembalikan)
                                </p>
                                <p className="mt-0.5 text-xs text-rose-700 dark:text-rose-300">
                                    Alasan: <strong>"{transaction.cancel_reason}"</strong> · Oleh:{' '}
                                    <strong>{transaction.cancelled_by_name || 'Admin'}</strong> pada{' '}
                                    {transaction.cancelled_at}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Left Detail Table */}
                    <div className="space-y-5 lg:col-span-7 xl:col-span-8 no-print">
                        <Card className="p-6">
                            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                                <div>
                                    <p className="text-xs font-semibold text-slate-500">
                                        Nomor Transaksi
                                    </p>
                                    <h2 className="mt-0.5 font-mono text-xl font-extrabold text-slate-900 dark:text-white">
                                        {transaction.transaction_number}
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {transaction.transacted_at} · Kasir:{' '}
                                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                                            {transaction.cashier_name}
                                        </span>
                                    </p>
                                </div>
                                {statusBadge()}
                            </div>

                            <div className="mt-5 overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-slate-800">
                                            <th className="pb-3">Produk</th>
                                            <th className="pb-3 text-right">Harga Satuan</th>
                                            <th className="pb-3 text-center">Qty</th>
                                            <th className="pb-3 text-right">Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {transaction.details.map((item) => (
                                            <tr key={item.id}>
                                                <td className="py-3.5">
                                                    <p className="font-semibold text-slate-900 dark:text-white">
                                                        {item.product_name}
                                                    </p>
                                                    <p className="font-mono text-[11px] text-slate-400">
                                                        {item.sku}
                                                        {(item.returned_quantity ?? 0) > 0 && (
                                                            <span className="ml-2 text-rose-500 font-sans font-semibold">
                                                                (Diretur: {item.returned_quantity}{' '}
                                                                {item.unit})
                                                            </span>
                                                        )}
                                                    </p>
                                                </td>
                                                <td className="py-3.5 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                                                    {formatRupiah(item.unit_price)}
                                                </td>
                                                <td className="py-3.5 text-center font-semibold tabular-nums">
                                                    {item.quantity} {item.unit}
                                                </td>
                                                <td className="py-3.5 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                                                    {formatRupiah(item.subtotal)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="mt-5 rounded-xl bg-slate-50 p-4 dark:bg-slate-950/70 space-y-2 text-sm tabular-nums">
                                <div className="flex justify-between text-slate-500">
                                    <span>Total Barang</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                        {transaction.total_items} item
                                    </span>
                                </div>
                                <div className="flex justify-between text-slate-500">
                                    <span className="flex items-center gap-1.5">
                                        <CreditCard className="h-4 w-4" /> Metode Pembayaran
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                        {transaction.payment.method_label}
                                        {transaction.payment.reference_number
                                            ? ` (${transaction.payment.reference_number})`
                                            : ''}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-900 dark:border-slate-800 dark:text-white">
                                    <span>Total Pembayaran</span>
                                    <span className="font-mono text-emerald-600 dark:text-emerald-400">
                                        {formatRupiah(transaction.total_amount)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-xs text-slate-500">
                                    <span>Nominal Dibayar</span>
                                    <span className="font-mono font-semibold">
                                        {formatRupiah(transaction.payment.amount_paid)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-xs text-slate-500">
                                    <span>Kembalian</span>
                                    <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                                        {formatRupiah(transaction.payment.change_amount)}
                                    </span>
                                </div>
                            </div>
                        </Card>

                        {/* Linked Returns Card */}
                        {transaction.returns && transaction.returns.length > 0 && (
                            <Card className="p-5">
                                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                    <RotateCcw className="h-4 w-4 text-rose-500" />
                                    Riwayat Retur pada Transaksi Ini
                                </h3>
                                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {transaction.returns.map((ret) => (
                                        <div
                                            key={ret.id}
                                            className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                                        >
                                            <div>
                                                <p className="font-mono font-bold text-slate-900 dark:text-white">
                                                    {ret.return_number} ({ret.items_count} item)
                                                </p>
                                                <p className="text-slate-500">
                                                    {ret.reason} · oleh {ret.processor_name} ({ret.returned_at})
                                                </p>
                                            </div>
                                            <span className="font-mono font-extrabold text-rose-600">
                                                - {formatRupiah(ret.total_refund_amount)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )}
                    </div>

                    {/* Right Thermal Receipt Preview */}
                    <div className="lg:col-span-5 xl:col-span-4">
                        <div className="sticky top-22 space-y-3">
                            <div className="flex items-center justify-between px-1 no-print">
                                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                                    <Receipt className="h-4 w-4 text-emerald-500" />
                                    Pratinjau Struk
                                </span>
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
                                receipt={transaction}
                                store={store}
                                paperWidth={paperWidth}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Cancel / Request Cancel Modal */}
            <Modal
                open={cancelModalOpen}
                onClose={() => setCancelModalOpen(false)}
                title={
                    isAdmin
                        ? `Batalkan Transaksi ${transaction.transaction_number}`
                        : `Ajukan Pembatalan ${transaction.transaction_number}`
                }
                subtitle={
                    isAdmin
                        ? 'Transaksi tidak dihapus dari database. Stok sisa produk akan dikembalikan otomatis.'
                        : 'Pengajuan akan dikirim ke Admin untuk ditinjau dan disetujui.'
                }
            >
                <form onSubmit={submitCancel} className="space-y-4">
                    <Input
                        label="Alasan Pembatalan (Wajib)"
                        value={cancelForm.data.reason}
                        onChange={(e) => cancelForm.setData('reason', e.target.value)}
                        error={cancelForm.errors.reason}
                        placeholder="Contoh: Salah input nominal / Pelanggan batal membeli"
                        required
                    />
                    <div className="flex justify-end gap-2 pt-2">
                        <Button variant="outline" onClick={() => setCancelModalOpen(false)}>
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            variant={isAdmin ? 'danger' : 'primary'}
                            disabled={cancelForm.processing}
                        >
                            {cancelForm.processing
                                ? 'Memproses...'
                                : isAdmin
                                  ? 'Konfirmasi Pembatalan'
                                  : 'Kirim Pengajuan'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}

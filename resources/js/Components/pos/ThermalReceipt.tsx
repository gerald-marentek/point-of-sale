import React from 'react';
import { cn, formatRupiah } from '@/lib/utils';
import type { ReceiptData, StoreInfo } from '@/types';

export default function ThermalReceipt({
    receipt,
    store,
    paperWidth = '80mm',
}: {
    receipt: ReceiptData;
    store: StoreInfo;
    paperWidth?: '58mm' | '80mm';
}) {
    const is58 = paperWidth === '58mm';

    return (
        <div
            id="thermal-receipt"
            data-paper={paperWidth}
            className={cn(
                'mx-auto w-full rounded-2xl border border-slate-200 bg-white font-mono text-slate-900 shadow-sm transition-all',
                is58 ? 'max-w-[240px] p-3.5 text-[11px]' : 'max-w-[330px] p-5 text-xs'
            )}
        >
            {/* Header Toko */}
            <div className="text-center border-b border-dashed border-slate-300 pb-3">
                {store.logo_url && (
                    <img
                        src={store.logo_url}
                        alt={store.store_name}
                        className="mx-auto mb-2 h-11 w-11 rounded-lg object-contain"
                    />
                )}
                <p
                    className={cn(
                        'font-extrabold uppercase tracking-wide text-slate-900',
                        is58 ? 'text-xs' : 'text-sm'
                    )}
                >
                    {store.store_name}
                </p>
                {store.address && (
                    <p className="mt-0.5 text-[10px] leading-snug text-slate-600">
                        {store.address}
                    </p>
                )}
                {store.phone && (
                    <p className="text-[10px] text-slate-600">Telp: {store.phone}</p>
                )}
            </div>

            {/* Meta Transaksi */}
            <div className="space-y-1 border-b border-dashed border-slate-300 py-2.5 text-[10px]">
                <div className="flex justify-between gap-2">
                    <span className="text-slate-500">No. Struk</span>
                    <span className="font-bold text-right">{receipt.transaction_number}</span>
                </div>
                <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Tanggal</span>
                    <span className="text-right">{receipt.transacted_at}</span>
                </div>
                <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Kasir</span>
                    <span className="text-right">{receipt.cashier_name}</span>
                </div>
            </div>

            {/* Daftar Item */}
            <div className="space-y-2 border-b border-dashed border-slate-300 py-2.5">
                {receipt.details.map((item) => (
                    <div key={item.id} className="space-y-0.5">
                        <p className="font-semibold text-slate-900 leading-tight">
                            {item.product_name}
                        </p>
                        <div className="flex justify-between text-[10px] text-slate-600 tabular-nums">
                            <span>
                                {item.quantity} {item.unit} × {formatRupiah(item.unit_price)}
                            </span>
                            <span className="font-semibold text-slate-900">
                                {formatRupiah(item.subtotal)}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Total & Pembayaran */}
            <div className="space-y-1 border-b border-dashed border-slate-300 py-2.5 tabular-nums">
                <div className="flex justify-between text-[10px] text-slate-600">
                    <span>Total Item</span>
                    <span>{receipt.total_items} pcs</span>
                </div>
                <div
                    className={cn(
                        'flex justify-between font-extrabold text-slate-900 pt-1',
                        is58 ? 'text-xs' : 'text-sm'
                    )}
                >
                    <span>TOTAL</span>
                    <span>{formatRupiah(receipt.total_amount)}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-600 pt-1">
                    <span>Metode</span>
                    <span className="font-semibold text-slate-900">
                        {receipt.payment.method_label}
                    </span>
                </div>
                {receipt.payment.reference_number && (
                    <div className="flex justify-between text-[10px] text-slate-600">
                        <span>Referensi</span>
                        <span>{receipt.payment.reference_number}</span>
                    </div>
                )}
                <div className="flex justify-between text-[10px] text-slate-600">
                    <span>Dibayar</span>
                    <span>{formatRupiah(receipt.payment.amount_paid)}</span>
                </div>
                <div className="flex justify-between text-[10px] font-bold text-slate-900">
                    <span>Kembalian</span>
                    <span>{formatRupiah(receipt.payment.change_amount)}</span>
                </div>
            </div>

            {/* Footer */}
            <div className="pt-3 text-center text-[10px] text-slate-500">
                <p>{store.receipt_footer || 'Terima kasih sudah berbelanja!'}</p>
                <p className="mt-1 text-[10px] tracking-widest text-slate-400">
                    {receipt.status === 'cancelled' ? '*** DIBATALKAN ***' : '*** LUNAS ***'}
                </p>
            </div>
        </div>
    );
}

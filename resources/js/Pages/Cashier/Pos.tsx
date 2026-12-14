import React, { useEffect, useMemo, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import {
    Banknote,
    Barcode,
    Building2,
    CheckCircle2,
    CreditCard,
    Minus,
    Package,
    Plus,
    Printer,
    QrCode,
    Search,
    ShoppingBag,
    ShoppingCart,
    Sparkles,
    Trash2,
    Volume2,
    VolumeX,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import AppLayout from '@/Layouts/AppLayout';
import ThermalReceipt from '@/Components/pos/ThermalReceipt';
import { Badge, Button, Modal } from '@/Components/ui/Primitives';
import { cn, formatRupiah } from '@/lib/utils';
import { useCartStore } from '@/stores/useCartStore';
import type { Category, Product, ReceiptData, SharedPageProps } from '@/types';

interface Props {
    products: Product[];
    categories: Category[];
}

export default function CashierPos({ products, categories }: Props) {
    const { store, flash } = usePage<SharedPageProps>().props;
    const searchInputRef = useRef<HTMLInputElement>(null);

    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
    const [onlyInStock, setOnlyInStock] = useState(false);

    // Payment Modal State
    const [payOpen, setPayOpen] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris' | 'transfer'>('cash');
    const [amountPaid, setAmountPaid] = useState('');
    const [referenceNumber, setReferenceNumber] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Receipt Modal State
    const [receipt, setReceipt] = useState<ReceiptData | null>(null);
    const [paperWidth, setPaperWidth] = useState<'58mm' | '80mm'>('80mm');
    const [soundEnabled, setSoundEnabled] = useState(true);

    const playBeep = (freq = 920, duration = 0.08) => {
        if (!soundEnabled || typeof window === 'undefined') return;
        try {
            const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.value = 0.08;
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + duration);
        } catch {
            // Audio context unavailable
        }
    };

    const {
        items,
        idempotencyKey,
        addItem,
        increment,
        decrement,
        setQuantity,
        removeItem,
        clearCart,
    } = useCartStore();

    // Sync receipt from Inertia flash after checkout
    useEffect(() => {
        if (flash?.receipt) {
            setReceipt(flash.receipt);
            clearCart();
            setPayOpen(false);
            setAmountPaid('');
            setReferenceNumber('');
        }
    }, [flash?.receipt, clearCart]);

    const cartQtyByProduct = useMemo(() => {
        const map = new Map<number, number>();
        items.forEach((i) => map.set(i.product_id, i.quantity));
        return map;
    }, [items]);

    const totalItems = useMemo(
        () => items.reduce((acc, i) => acc + i.quantity, 0),
        [items]
    );
    const totalAmount = useMemo(
        () => items.reduce((acc, i) => acc + i.unit_price * i.quantity, 0),
        [items]
    );

    const filteredProducts = useMemo(() => {
        const q = search.trim().toLowerCase();
        return products.filter((p) => {
            if (selectedCategory !== 'all' && p.category_id !== selectedCategory) return false;
            if (onlyInStock && p.stock <= 0) return false;
            if (!q) return true;
            return (
                p.name.toLowerCase().includes(q) ||
                p.sku.toLowerCase().includes(q) ||
                (p.barcode && p.barcode.toLowerCase().includes(q))
            );
        });
    }, [products, selectedCategory, onlyInStock, search]);

    // Keyboard shortcuts: F1 focus search, F2 open payment
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'F1') {
                e.preventDefault();
                searchInputRef.current?.focus();
                searchInputRef.current?.select();
            } else if (e.key === 'F2') {
                e.preventDefault();
                if (items.length > 0 && !payOpen && !receipt) {
                    openPaymentModal();
                }
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [items.length, payOpen, receipt, totalAmount]);

    const handleAddProduct = (product: Product) => {
        const res = addItem(product);
        if (!res.ok && res.message) {
            playBeep(260, 0.14);
            toast.error(res.message);
        } else if (res.ok) {
            playBeep(920, 0.06);
        }
    };

    const handleSearchEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const q = search.trim().toLowerCase();
        if (!q) return;

        // Exact barcode or SKU match first (for USB barcode scanners!)
        const exactMatch = products.find(
            (p) =>
                (p.barcode && p.barcode.toLowerCase() === q) ||
                p.sku.toLowerCase() === q
        );

        const target = exactMatch || (filteredProducts.length === 1 ? filteredProducts[0] : null);
        if (target) {
            handleAddProduct(target);
            setSearch('');
            toast.success(`${target.name} ditambahkan ke keranjang`, { duration: 1400 });
        }
    };

    const openPaymentModal = () => {
        if (items.length === 0) {
            toast.error('Keranjang belanja masih kosong.');
            return;
        }
        setPaymentMethod('cash');
        setAmountPaid(String(totalAmount));
        setReferenceNumber('');
        setPayOpen(true);
    };

    const parsedPaid = Number(amountPaid || 0);
    const changeAmount =
        paymentMethod === 'cash' ? Math.max(0, parsedPaid - totalAmount) : 0;
    const isCashSufficient = paymentMethod !== 'cash' || parsedPaid >= totalAmount;

    const quickCashOptions = useMemo(() => {
        const set = new Set<number>([totalAmount]);
        const nextRound5k = Math.ceil(totalAmount / 5000) * 5000;
        if (nextRound5k > totalAmount) set.add(nextRound5k);
        [20000, 50000, 100000, 200000].forEach((n) => {
            if (n >= totalAmount) set.add(n);
        });
        return Array.from(set).slice(0, 5);
    }, [totalAmount]);

    const handleCheckout = (e: React.FormEvent) => {
        e.preventDefault();
        if (submitting || items.length === 0) return;

        if (!isCashSufficient) {
            toast.error('Nominal uang tunai belum mencukupi total pembayaran.');
            return;
        }

        setSubmitting(true);
        router.post(
            route('cashier.pos.checkout'),
            {
                idempotency_key: idempotencyKey,
                payment_method: paymentMethod,
                amount_paid: paymentMethod === 'cash' ? parsedPaid : totalAmount,
                reference_number: paymentMethod === 'cash' ? null : referenceNumber.trim() || null,
                items: items.map((i) => ({
                    product_id: i.product_id,
                    quantity: i.quantity,
                })),
            },
            {
                preserveScroll: true,
                onError: (errors) => {
                    const firstErr = Object.values(errors)[0];
                    if (firstErr) toast.error(String(firstErr));
                },
                onFinish: () => {
                    setSubmitting(false);
                },
            }
        );
    };

    const closeReceiptAndFocus = () => {
        setReceipt(null);
        setTimeout(() => searchInputRef.current?.focus(), 100);
    };

    return (
        <AppLayout title="Mesin Kasir (POS)" fullBleed>
            <div className="grid h-[calc(100vh-4rem)] lg:grid-cols-12 overflow-hidden">
                {/* LEFT: Product Catalog */}
                <div className="flex flex-col lg:col-span-8 xl:col-span-8 h-full overflow-hidden border-r border-slate-200/80 dark:border-slate-800">
                    {/* Search & Category Header */}
                    <div className="shrink-0 space-y-3 border-b border-slate-200/80 bg-white/90 p-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90">
                        <div className="flex flex-col sm:flex-row gap-2.5">
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={handleSearchEnter}
                                    autoFocus
                                    placeholder="Scan barcode atau ketik nama / SKU produk... (Tekan Enter)"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-24 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] font-mono text-slate-400">
                                    <Barcode className="h-3.5 w-3.5 text-emerald-500" />
                                    <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 dark:border-slate-700 dark:bg-slate-900">
                                        F1
                                    </kbd>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setOnlyInStock(!onlyInStock)}
                                className={cn(
                                    'shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer',
                                    onlyInStock
                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                )}
                            >
                                Hanya Tersedia
                            </button>

                            <button
                                type="button"
                                onClick={() => setSoundEnabled(!soundEnabled)}
                                title={soundEnabled ? 'Suara Scan Aktif' : 'Suara Scan Nonaktif'}
                                className={cn(
                                    'shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer',
                                    soundEnabled
                                        ? 'border-emerald-500/40 bg-emerald-50/70 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                        : 'border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900'
                                )}
                            >
                                {soundEnabled ? (
                                    <Volume2 className="h-4 w-4" />
                                ) : (
                                    <VolumeX className="h-4 w-4" />
                                )}
                                <span className="hidden sm:inline">Beep</span>
                            </button>
                        </div>

                        {/* Category Pills */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                            <button
                                type="button"
                                onClick={() => setSelectedCategory('all')}
                                className={cn(
                                    'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer',
                                    selectedCategory === 'all'
                                        ? 'bg-emerald-600 text-white shadow-xs shadow-emerald-600/25'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                                )}
                            >
                                Semua ({products.length})
                            </button>
                            {categories.map((cat) => {
                                const count = products.filter((p) => p.category_id === cat.id).length;
                                return (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => setSelectedCategory(cat.id)}
                                        className={cn(
                                            'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer',
                                            selectedCategory === cat.id
                                                ? 'bg-emerald-600 text-white shadow-xs shadow-emerald-600/25'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                                        )}
                                    >
                                        {cat.name} ({count})
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Product Grid */}
                    <div className="flex-1 overflow-y-auto p-4 bg-slate-50/70 dark:bg-slate-950">
                        {filteredProducts.length === 0 ? (
                            <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
                                <Package className="h-12 w-12 opacity-40" />
                                <p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                    Produk tidak ditemukan
                                </p>
                                <p className="text-xs">
                                    Coba kata kunci lain atau ubah filter kategori.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                                {filteredProducts.map((product) => {
                                    const inCartQty = cartQtyByProduct.get(product.id) ?? 0;
                                    const isOut = product.stock <= 0;
                                    const isLow = !isOut && product.stock <= product.min_stock;

                                    return (
                                        <button
                                            key={product.id}
                                            type="button"
                                            disabled={isOut}
                                            onClick={() => handleAddProduct(product)}
                                            className={cn(
                                                'group relative flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all duration-150',
                                                isOut
                                                    ? 'cursor-not-allowed border-slate-200/70 bg-slate-100/80 opacity-60 dark:border-slate-800 dark:bg-slate-900/40'
                                                    : inCartQty > 0
                                                      ? 'cursor-pointer border-emerald-500 bg-white ring-2 ring-emerald-500/20 shadow-sm hover:-translate-y-0.5 dark:bg-slate-900'
                                                      : 'cursor-pointer border-slate-200/80 bg-white hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900'
                                            )}
                                        >
                                            {/* Quantity Floating Pill */}
                                            {inCartQty > 0 && (
                                                <span className="absolute -right-2 -top-2 z-10 flex h-7 min-w-7 items-center justify-center rounded-full bg-emerald-600 px-2 font-mono text-xs font-extrabold text-white shadow-md shadow-emerald-600/30 animate-pop">
                                                    {inCartQty}
                                                </span>
                                            )}

                                            <div>
                                                {product.image_url ? (
                                                    <img
                                                        src={product.image_url}
                                                        alt={product.name}
                                                        className="mb-3 h-24 w-full rounded-xl object-cover"
                                                    />
                                                ) : (
                                                    <div className="mb-3 flex h-20 w-full items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-slate-50 text-slate-400 group-hover:from-emerald-50 group-hover:to-teal-50 group-hover:text-emerald-600 transition dark:from-slate-800 dark:to-slate-800/50 dark:group-hover:from-emerald-500/15 dark:group-hover:to-teal-500/10">
                                                        <ShoppingBag className="h-7 w-7" />
                                                    </div>
                                                )}

                                                <p className="font-mono text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                                    {product.sku} · {product.category?.name}
                                                </p>
                                                <h3 className="mt-0.5 line-clamp-2 text-xs font-bold leading-snug text-slate-900 dark:text-white sm:text-sm">
                                                    {product.name}
                                                </h3>
                                            </div>

                                            <div className="mt-3 flex items-end justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                                                <div>
                                                    <p className="font-mono text-sm font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                                                        {formatRupiah(product.selling_price)}
                                                    </p>
                                                    <p className="text-[10px] text-slate-400">
                                                        per {product.unit}
                                                    </p>
                                                </div>
                                                <span
                                                    className={cn(
                                                        'rounded-lg px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums',
                                                        isOut
                                                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                                                            : isLow
                                                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                                                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                                    )}
                                                >
                                                    {isOut ? 'Habis' : `Stok ${product.stock}`}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT: Interactive Cart Panel */}
                <div className="flex flex-col lg:col-span-4 xl:col-span-4 h-full bg-white dark:bg-slate-900 overflow-hidden">
                    {/* Cart Header */}
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                                <ShoppingCart className="h-4 w-4" />
                            </div>
                            <div>
                                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                    Keranjang Belanja
                                </h2>
                                <p className="text-[11px] text-slate-500 tabular-nums">
                                    {items.length} jenis · {totalItems} item
                                </p>
                            </div>
                        </div>

                        {items.length > 0 && (
                            <button
                                type="button"
                                onClick={clearCart}
                                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Kosongkan
                            </button>
                        )}
                    </div>

                    {/* Cart Items List */}
                    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
                        {items.length === 0 ? (
                            <div className="flex h-full flex-col items-center justify-center text-center px-6">
                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                                    <ShoppingCart className="h-7 w-7" />
                                </div>
                                <p className="mt-4 text-sm font-bold text-slate-700 dark:text-slate-200">
                                    Keranjang masih kosong
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                    Klik produk di sebelah kiri atau scan barcode untuk memulai
                                    transaksi.
                                </p>
                            </div>
                        ) : (
                            items.map((item) => (
                                <div
                                    key={item.product_id}
                                    className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60 animate-pop"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                                {item.name}
                                            </p>
                                            <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                                                {formatRupiah(item.unit_price)} / {item.unit}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeItem(item.product_id)}
                                            className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10 cursor-pointer"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </div>

                                    <div className="mt-2.5 flex items-center justify-between gap-2">
                                        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                                            <button
                                                type="button"
                                                onClick={() => decrement(item.product_id)}
                                                className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-slate-100 rounded-l-lg dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                                            >
                                                <Minus className="h-3.5 w-3.5" />
                                            </button>
                                            <input
                                                type="number"
                                                min={1}
                                                max={item.stock}
                                                value={item.quantity}
                                                onChange={(e) => {
                                                    const val = parseInt(e.target.value, 10);
                                                    if (!isNaN(val)) {
                                                        const res = setQuantity(item.product_id, val);
                                                        if (!res.ok && res.message) {
                                                            toast.error(res.message);
                                                        }
                                                    }
                                                }}
                                                className="h-7 w-11 border-x border-slate-200 bg-transparent text-center font-mono text-xs font-bold tabular-nums focus:outline-none dark:border-slate-700"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const res = increment(item.product_id);
                                                    if (!res.ok && res.message) {
                                                        toast.error(res.message);
                                                    }
                                                }}
                                                className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-slate-100 rounded-r-lg dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                            </button>
                                        </div>

                                        <p className="font-mono text-sm font-extrabold tabular-nums text-slate-900 dark:text-white">
                                            {formatRupiah(item.unit_price * item.quantity)}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Sticky Checkout Footer */}
                    <div className="shrink-0 border-t border-slate-200/80 bg-slate-50/90 p-5 space-y-3 dark:border-slate-800 dark:bg-slate-950/80">
                        <div className="space-y-1.5 text-xs tabular-nums">
                            <div className="flex justify-between text-slate-500">
                                <span>Total Kuantitas</span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                    {totalItems} barang
                                </span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>Subtotal</span>
                                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                                    {formatRupiah(totalAmount)}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                Total Bayar
                            </span>
                            <span className="font-mono text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                                {formatRupiah(totalAmount)}
                            </span>
                        </div>

                        <Button
                            size="lg"
                            disabled={items.length === 0}
                            onClick={openPaymentModal}
                            className="w-full justify-between px-5"
                        >
                            <span className="flex items-center gap-2">
                                <CreditCard className="h-5 w-5" />
                                Proses Pembayaran
                            </span>
                            <kbd className="rounded-lg bg-white/20 px-2 py-0.5 font-mono text-xs">
                                F2
                            </kbd>
                        </Button>
                    </div>
                </div>
            </div>

            {/* Payment Modal */}
            <Modal
                open={payOpen}
                onClose={() => !submitting && setPayOpen(false)}
                title="Pembayaran Transaksi"
                subtitle={`${totalItems} item dalam keranjang · Pilih metode pembayaran`}
                maxWidth="max-w-lg"
            >
                <form onSubmit={handleCheckout} className="space-y-5">
                    {/* Total Banner */}
                    <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 p-5 text-white shadow-md shadow-emerald-600/20">
                        <p className="text-xs font-medium text-emerald-100">Total Tagihan</p>
                        <p className="mt-1 font-mono text-3xl font-extrabold tabular-nums">
                            {formatRupiah(totalAmount)}
                        </p>
                    </div>

                    {/* Payment Method Selector */}
                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                            Metode Pembayaran
                        </label>
                        <div className="grid grid-cols-3 gap-2.5">
                            {[
                                { key: 'cash', label: 'Tunai', icon: Banknote },
                                { key: 'qris', label: 'QRIS', icon: QrCode },
                                { key: 'transfer', label: 'Transfer', icon: Building2 },
                            ].map((m) => {
                                const Icon = m.icon;
                                const active = paymentMethod === m.key;
                                return (
                                    <button
                                        key={m.key}
                                        type="button"
                                        onClick={() =>
                                            setPaymentMethod(m.key as 'cash' | 'qris' | 'transfer')
                                        }
                                        className={cn(
                                            'flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3.5 text-xs font-bold transition cursor-pointer',
                                            active
                                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300'
                                                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                        )}
                                    >
                                        <Icon className="h-5 w-5" />
                                        {m.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Cash Input + Quick Cash */}
                    {paymentMethod === 'cash' ? (
                        <div className="space-y-3">
                            <div className="space-y-1.5">
                                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                                    Nominal Uang Diterima (Rp)
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    value={amountPaid}
                                    onChange={(e) => setAmountPaid(e.target.value)}
                                    autoFocus
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono text-xl font-extrabold tabular-nums text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {quickCashOptions.map((nom) => (
                                    <button
                                        key={nom}
                                        type="button"
                                        onClick={() => setAmountPaid(String(nom))}
                                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-bold text-slate-700 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                                    >
                                        {nom === totalAmount ? 'Uang Pas' : formatRupiah(nom)}
                                    </button>
                                ))}
                            </div>

                            <div
                                className={cn(
                                    'flex items-center justify-between rounded-xl px-4 py-3.5 tabular-nums',
                                    isCashSufficient
                                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                                        : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                                )}
                            >
                                <span className="text-xs font-bold">
                                    {isCashSufficient ? 'Uang Kembalian' : 'Kurang Bayar'}
                                </span>
                                <span className="font-mono text-xl font-extrabold">
                                    {isCashSufficient
                                        ? formatRupiah(changeAmount)
                                        : formatRupiah(totalAmount - parsedPaid)}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
                                Pastikan pelanggan sudah menyelesaikan pembayaran{' '}
                                <strong>{paymentMethod === 'qris' ? 'QRIS' : 'Transfer Bank'}</strong>{' '}
                                sebesar <strong>{formatRupiah(totalAmount)}</strong> sebelum
                                mengonfirmasi transaksi.
                            </div>
                            <div className="space-y-1.5">
                                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                                    No. Referensi / Catatan (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={referenceNumber}
                                    onChange={(e) => setReferenceNumber(e.target.value)}
                                    placeholder="Contoh: 4 digit akhir ref QRIS / Nama pengirim"
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <Button
                            variant="outline"
                            onClick={() => setPayOpen(false)}
                            disabled={submitting}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            size="lg"
                            disabled={submitting || !isCashSufficient}
                            className="min-w-44"
                        >
                            {submitting ? 'Memproses...' : 'Konfirmasi & Selesaikan'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Receipt Success Modal */}
            <Modal
                open={!!receipt}
                onClose={closeReceiptAndFocus}
                title="Transaksi Berhasil!"
                subtitle="Stok produk telah diperbarui otomatis. Struk siap dicetak."
                maxWidth="max-w-md"
            >
                {receipt && (
                    <div className="space-y-5">
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 no-print">
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4" />
                                Kembalian: {formatRupiah(receipt.payment.change_amount)}
                            </span>
                            <div className="inline-flex rounded-lg border border-emerald-200 bg-white p-0.5 text-[10px] dark:border-emerald-500/30 dark:bg-slate-900">
                                {(['58mm', '80mm'] as const).map((w) => (
                                    <button
                                        key={w}
                                        type="button"
                                        onClick={() => setPaperWidth(w)}
                                        className={cn(
                                            'rounded-md px-2 py-0.5 font-bold cursor-pointer',
                                            paperWidth === w
                                                ? 'bg-emerald-600 text-white'
                                                : 'text-slate-500'
                                        )}
                                    >
                                        {w}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <ThermalReceipt receipt={receipt} store={store} paperWidth={paperWidth} />

                        <div className="grid grid-cols-2 gap-2.5 pt-2 no-print">
                            <Button variant="outline" onClick={() => window.print()}>
                                <Printer className="h-4 w-4" />
                                Cetak ({paperWidth})
                            </Button>
                            <Button onClick={closeReceiptAndFocus}>
                                <Sparkles className="h-4 w-4" />
                                Transaksi Baru
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </AppLayout>
    );
}

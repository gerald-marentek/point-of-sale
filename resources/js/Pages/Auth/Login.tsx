import React, { useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Eye,
    EyeOff,
    Lock,
    ShieldCheck,
    Store,
    User,
} from 'lucide-react';
import { Button, FlashToastListener, ThemeToggle } from '@/Components/ui/Primitives';
import type { SharedPageProps } from '@/types';

export default function Login() {
    const { store } = usePage<SharedPageProps>().props;
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        login: '',
        password: '',
        remember: false,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('login.store'));
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-12 bg-slate-50 dark:bg-slate-950">
            <Head title="Masuk" />
            <FlashToastListener />

            {/* Left Brand Showcase */}
            <div className="relative hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white">
                {/* Ambient Glow */}
                <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-teal-400/15 blur-3xl" />
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.06]"
                    style={{
                        backgroundImage:
                            'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
                        backgroundSize: '28px 28px',
                    }}
                />

                <div className="relative z-10 flex items-center gap-3">
                    {store?.logo_url ? (
                        <img
                            src={store.logo_url}
                            alt={store.store_name}
                            className="h-11 w-11 rounded-2xl object-cover border border-white/15"
                        />
                    ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/25">
                            <Store className="h-6 w-6 text-white" />
                        </div>
                    )}
                    <div>
                        <p className="text-lg font-extrabold tracking-tight">
                            {store?.store_name || 'KasirKu Minimarket'}
                        </p>
                        <p className="text-xs text-emerald-300/80 font-medium">
                            Point of Sale Retail & Minimarket
                        </p>
                    </div>
                </div>

                <div className="relative z-10 max-w-lg space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Sistem POS Terintegrasi · Real-time Stock
                    </div>
                    <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
                        Transaksi lebih cepat,{' '}
                        <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                            stok & laporan selalu akurat.
                        </span>
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-400">
                        Kelola operasional toko retail dalam satu platform modern — mulai dari
                        kasir super cepat, pencatatan mutasi stok otomatis, cetak struk thermal,
                        hingga laporan laba kotor harian.
                    </p>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                        {[
                            'Checkout cepat & barcode-ready',
                            'Stok otomatis & anti-minus',
                            'Struk thermal 58mm / 80mm',
                            'Laporan omzet & laba kotor',
                        ].map((feat) => (
                            <div
                                key={feat}
                                className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 text-xs font-medium text-slate-200"
                            >
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                                <span>{feat}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-500">
                    <span>{store?.address || 'Cimanggis, Depok'}</span>
                    <span>v1.0</span>
                </div>
            </div>

            {/* Right Login Panel */}
            <div className="relative flex flex-col justify-center px-6 py-10 sm:px-12 lg:col-span-6 xl:col-span-5">
                <div className="absolute right-6 top-6">
                    <ThemeToggle />
                </div>

                <div className="mx-auto w-full max-w-md space-y-7 animate-fade-up">
                    {/* Mobile Brand */}
                    <div className="flex items-center gap-3 lg:hidden">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
                            <Store className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="font-extrabold text-slate-900 dark:text-white">
                                {store?.store_name || 'KasirKu Minimarket'}
                            </p>
                            <p className="text-xs text-emerald-600 dark:text-emerald-400">
                                Point of Sale System
                            </p>
                        </div>
                    </div>

                    <div>
                        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                            Selamat datang kembali
                        </h1>
                        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                            Masuk menggunakan akun Admin atau Kasir untuk memulai operasional.
                        </p>
                    </div>

                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Username atau Email
                            </label>
                            <div className="relative">
                                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={data.login}
                                    onChange={(e) => setData('login', e.target.value)}
                                    placeholder="Masukkan username atau email"
                                    autoFocus
                                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                />
                            </div>
                            {errors.login && (
                                <p className="text-xs font-medium text-rose-500">{errors.login}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="text-xs font-medium text-rose-500">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                            />
                            Ingat sesi saya di perangkat ini
                        </label>

                        <Button
                            type="submit"
                            size="lg"
                            disabled={processing}
                            className="w-full"
                        >
                            {processing ? 'Memverifikasi...' : 'Masuk ke Aplikasi'}
                            <ArrowRight className="h-4 w-4" />
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}

import React, { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    BarChart3,
    Boxes,
    ChevronRight,
    Clock,
    FolderKanban,
    History,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    RotateCcw,
    Settings,
    ShoppingCart,
    Store,
    User,
    Users,
    X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { FlashToastListener, ThemeToggle } from '@/Components/ui/Primitives';
import type { SharedPageProps } from '@/types';

interface NavItem {
    label: string;
    href: string;
    active: boolean;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
}

export default function AppLayout({
    title,
    children,
    fullBleed = false,
}: {
    title: string;
    children: React.ReactNode;
    fullBleed?: boolean;
}) {
    const { auth, store, badges } = usePage<SharedPageProps>().props;
    const user = auth.user;
    const isAdmin = user?.role === 'admin';
    const pendingCancelCount = badges?.pending_cancellations ?? 0;

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [clock, setClock] = useState('');

    useEffect(() => {
        const update = () => {
            setClock(
                new Date().toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                })
            );
        };
        update();
        const timer = setInterval(update, 1000);
        return () => clearInterval(timer);
    }, []);

    const path = typeof window !== 'undefined' ? window.location.pathname : '';

    const adminMainNav: NavItem[] = [
        {
            label: 'Dashboard',
            href: route('admin.dashboard'),
            active: path.startsWith('/admin/dashboard'),
            icon: LayoutDashboard,
        },
        {
            label: 'Produk',
            href: route('admin.products.index'),
            active: path.startsWith('/admin/products'),
            icon: Package,
        },
        {
            label: 'Kategori',
            href: route('admin.categories.index'),
            active: path.startsWith('/admin/categories'),
            icon: FolderKanban,
        },
        {
            label: 'Stok Barang',
            href: route('admin.stocks.index'),
            active: path.startsWith('/admin/stocks'),
            icon: Boxes,
        },
        {
            label: 'Riwayat Transaksi',
            href: route('admin.transactions.index'),
            active: path.startsWith('/admin/transactions'),
            icon: History,
            badgeCount: pendingCancelCount,
        },
        {
            label: 'Retur Barang',
            href: route('admin.returns.index'),
            active: path.startsWith('/admin/returns'),
            icon: RotateCcw,
        },
        {
            label: 'Laporan Penjualan',
            href: route('admin.reports.index'),
            active: path.startsWith('/admin/reports'),
            icon: BarChart3,
        },
    ];

    const adminSystemNav: NavItem[] = [
        {
            label: 'Pengguna',
            href: route('admin.users.index'),
            active: path.startsWith('/admin/users'),
            icon: Users,
        },
        {
            label: 'Pengaturan Toko',
            href: route('admin.settings.edit'),
            active: path.startsWith('/admin/settings'),
            icon: Settings,
        },
        {
            label: 'Log Aktivitas',
            href: route('admin.activity-logs.index'),
            active: path.startsWith('/admin/activity-logs'),
            icon: Activity,
        },
    ];

    const cashierNav: NavItem[] = [
        {
            label: 'Dashboard Kasir',
            href: route('cashier.dashboard'),
            active: path.startsWith('/cashier/dashboard'),
            icon: LayoutDashboard,
        },
        {
            label: 'Mesin Kasir (POS)',
            href: route('cashier.pos'),
            active: path.startsWith('/cashier/pos'),
            icon: ShoppingCart,
        },
        {
            label: 'Riwayat Transaksi',
            href: route('cashier.transactions.index'),
            active: path.startsWith('/cashier/transactions'),
            icon: History,
        },
    ];

    const handleLogout = () => {
        router.post(route('logout'));
    };

    const renderNavLink = (item: NavItem) => {
        const Icon = item.icon;
        return (
            <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                    'group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-all',
                    item.active
                        ? 'bg-emerald-50 text-emerald-700 shadow-2xs dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                )}
            >
                <span className="flex items-center gap-3 min-w-0">
                    <Icon
                        className={cn(
                            'h-4 w-4 shrink-0 transition-colors',
                            item.active
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'
                        )}
                    />
                    <span className="truncate">{item.label}</span>
                </span>
                {item.badgeCount && item.badgeCount > 0 ? (
                    <span className="rounded-full bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-extrabold text-white">
                        {item.badgeCount}
                    </span>
                ) : item.active ? (
                    <ChevronRight className="h-4 w-4 text-emerald-500 shrink-0" />
                ) : null}
            </Link>
        );
    };

    const SidebarContent = () => (
        <div className="flex h-full flex-col">
            {/* Brand */}
            <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100 dark:border-slate-800/80">
                {store?.logo_url ? (
                    <img
                        src={store.logo_url}
                        alt={store.store_name}
                        className="h-10 w-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                    />
                ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-600/25">
                        <Store className="h-5 w-5" />
                    </div>
                )}
                <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                        {store?.store_name || 'KasirKu POS'}
                    </p>
                    <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        {isAdmin ? 'Admin Console' : 'Terminal Kasir'}
                    </p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Operasional
                </p>
                {(isAdmin ? adminMainNav : cashierNav).map(renderNavLink)}

                {isAdmin && (
                    <>
                        <p className="px-3 pt-4 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Sistem & Pengaturan
                        </p>
                        {adminSystemNav.map(renderNavLink)}
                    </>
                )}
            </nav>

            {/* User Card */}
            <div className="border-t border-slate-100 p-3 dark:border-slate-800/80">
                <Link
                    href={route('profile.show')}
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-slate-100 dark:hover:bg-slate-800/70"
                >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white dark:bg-emerald-500/20 dark:text-emerald-300">
                        {user?.name?.slice(0, 2).toUpperCase() || 'US'}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                            {user?.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            @{user?.username} · {user?.role_label}
                        </p>
                    </div>
                    <User className="h-4 w-4 text-slate-400" />
                </Link>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 cursor-pointer"
                >
                    <LogOut className="h-3.5 w-3.5" />
                    Keluar
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <Head title={title} />
            <FlashToastListener />

            {/* Desktop Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900 lg:block no-print">
                <SidebarContent />
            </aside>

            {/* Mobile Sidebar Drawer */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 lg:hidden no-print">
                    <div
                        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <aside className="fixed inset-y-0 left-0 z-10 w-68 bg-white shadow-2xl dark:bg-slate-900">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(false)}
                            className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                            <X className="h-5 w-5" />
                        </button>
                        <SidebarContent />
                    </aside>
                </div>
            )}

            {/* Main Container */}
            <div className="flex min-h-screen flex-col lg:pl-64">
                <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/85 sm:px-6 no-print">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                            {title}
                        </h1>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {!isAdmin && !path.startsWith('/cashier/pos') && (
                            <Link
                                href={route('cashier.pos')}
                                className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-emerald-600/25 transition hover:bg-emerald-700"
                            >
                                <ShoppingCart className="h-3.5 w-3.5" />
                                Mulai Transaksi
                            </Link>
                        )}
                        <div className="hidden md:flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-mono font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 tabular-nums">
                            <Clock className="h-3.5 w-3.5 text-emerald-500" />
                            {clock || '--:--:--'}
                        </div>
                        <ThemeToggle />
                    </div>
                </header>

                <main className={cn('flex-1', fullBleed ? 'p-0' : 'p-4 sm:p-6 lg:p-7')}>
                    {children}
                </main>
            </div>
        </div>
    );
}

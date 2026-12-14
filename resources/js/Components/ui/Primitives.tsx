import React, { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Moon, Sun, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { Paginated, SharedPageProps } from '@/types';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg' | 'icon';
}

export function Button({
    className,
    variant = 'primary',
    size = 'md',
    type = 'button',
    ...props
}: ButtonProps) {
    const variants = {
        primary:
            'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.99] shadow-sm shadow-emerald-600/20 dark:bg-emerald-500 dark:hover:bg-emerald-600',
        secondary:
            'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white',
        outline:
            'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800',
        ghost:
            'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
        danger:
            'bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-600/20',
    };

    const sizes = {
        sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
        md: 'h-10 px-4 text-sm rounded-xl gap-2',
        lg: 'h-12 px-5 text-base rounded-xl gap-2',
        icon: 'h-9 w-9 rounded-xl justify-center',
    };

    return (
        <button
            type={type}
            className={cn(
                'inline-flex items-center justify-center font-semibold transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer',
                variants[variant],
                sizes[size],
                className
            )}
            {...props}
        />
    );
}

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'default' | 'emerald' | 'amber' | 'rose' | 'sky' | 'violet';
    className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
    const variants = {
        default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
        emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/20',
        amber: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/20',
        rose: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/20',
        sky: 'bg-sky-50 text-sky-700 ring-1 ring-sky-600/20 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/20',
        violet: 'bg-violet-50 text-violet-700 ring-1 ring-violet-600/20 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-400/20',
    };

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
                variants[variant],
                className
            )}
        >
            {children}
        </span>
    );
}

export function Card({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900/90',
                className
            )}
        >
            {children}
        </div>
    );
}

export function Modal({
    open,
    onClose,
    title,
    subtitle,
    children,
    maxWidth = 'max-w-lg',
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    maxWidth?: string;
}) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
                onClick={onClose}
            />
            <div
                className={cn(
                    'relative z-10 w-full rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-pop max-h-[90vh] flex flex-col',
                    maxWidth
                )}
            >
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
                    <div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            {title}
                        </h3>
                        {subtitle && (
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                {subtitle}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>
                <div className="overflow-y-auto px-6 py-5">{children}</div>
            </div>
        </div>
    );
}

export function Input({
    label,
    error,
    className,
    ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
    error?: string;
}) {
    return (
        <div className="space-y-1.5">
            {label && (
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {label}
                </label>
            )}
            <input
                className={cn(
                    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500',
                    error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20',
                    className
                )}
                {...props}
            />
            {error && <p className="text-xs font-medium text-rose-500">{error}</p>}
        </div>
    );
}

export function Select({
    label,
    error,
    children,
    className,
    ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
    label?: string;
    error?: string;
}) {
    return (
        <div className="space-y-1.5">
            {label && (
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {label}
                </label>
            )}
            <select
                className={cn(
                    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white',
                    error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20',
                    className
                )}
                {...props}
            >
                {children}
            </select>
            {error && <p className="text-xs font-medium text-rose-500">{error}</p>}
        </div>
    );
}

export function Pagination<T>({ data }: { data: Paginated<T> }) {
    if (data.last_page <= 1) return null;

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
                Menampilkan <span className="font-semibold text-slate-700 dark:text-slate-200">{data.from ?? 0}</span>–
                <span className="font-semibold text-slate-700 dark:text-slate-200">{data.to ?? 0}</span> dari{' '}
                <span className="font-semibold text-slate-700 dark:text-slate-200">{data.total}</span> data
            </p>
            <div className="flex flex-wrap items-center gap-1">
                {data.links.map((link, idx) => {
                    const label = link.label
                        .replace('&laquo; Previous', '←')
                        .replace('Next &raquo;', '→');
                    if (!link.url) {
                        return (
                            <span
                                key={idx}
                                className="px-2.5 py-1.5 text-xs text-slate-300 dark:text-slate-600 select-none"
                            >
                                {label}
                            </span>
                        );
                    }
                    return (
                        <Link
                            key={idx}
                            href={link.url}
                            preserveScroll
                            className={cn(
                                'min-w-8 rounded-lg px-2.5 py-1.5 text-center text-xs font-semibold transition',
                                link.active
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                            )}
                        >
                            {label}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}

export function ThemeToggle() {
    const [dark, setDark] = useState(false);

    useEffect(() => {
        setDark(document.documentElement.classList.contains('dark'));
    }, []);

    const toggle = () => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle('dark', next);
        localStorage.setItem('pos-theme', next ? 'dark' : 'light');
    };

    return (
        <button
            type="button"
            onClick={toggle}
            title={dark ? 'Mode Terang' : 'Mode Gelap'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
        >
            {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>
    );
}

export function FlashToastListener() {
    const { flash } = usePage<SharedPageProps>().props;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash?.success, flash?.error]);

    return null;
}

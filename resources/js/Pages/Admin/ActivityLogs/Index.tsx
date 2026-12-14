import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Activity, Code2, Filter, Search } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Button, Card, Modal, Pagination } from '@/Components/ui/Primitives';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types';

interface LogRow {
    id: number;
    user_name: string;
    user_username: string | null;
    action: string;
    module: string;
    subject_type: string | null;
    subject_id: number | null;
    description: string;
    properties: Record<string, unknown> | null;
    ip_address: string | null;
    created_at: string;
}

interface Props {
    logs: Paginated<LogRow>;
    users: Array<{ id: number; name: string; username: string }>;
    filters: {
        search: string;
        user_id: string;
        module: string;
        date_from: string;
        date_to: string;
    };
}

const MODULES = [
    { key: 'all', label: 'Semua' },
    { key: 'auth', label: 'Auth' },
    { key: 'transaction', label: 'Transaksi' },
    { key: 'return', label: 'Retur' },
    { key: 'stock', label: 'Stok' },
    { key: 'product', label: 'Produk' },
    { key: 'category', label: 'Kategori' },
    { key: 'user', label: 'Pengguna' },
    { key: 'settings', label: 'Pengaturan' },
];

export default function AdminActivityLogsIndex({ logs, users, filters }: Props) {
    const [form, setForm] = useState(filters);
    const [detailLog, setDetailLog] = useState<LogRow | null>(null);

    const navigate = (next: typeof form) => {
        setForm(next);
        router.get(route('admin.activity-logs.index'), next, {
            preserveState: true,
            replace: true,
        });
    };

    const moduleBadge = (mod: string) => {
        switch (mod) {
            case 'auth':
                return 'sky';
            case 'transaction':
                return 'emerald';
            case 'return':
                return 'rose';
            case 'stock':
                return 'amber';
            case 'user':
            case 'settings':
                return 'violet';
            default:
                return 'default';
        }
    };

    return (
        <AppLayout title="Riwayat Aktivitas Sistem">
            <div className="space-y-6 animate-fade-up">
                {/* Module Pills & Filter Bar */}
                <Card className="p-4 space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                        {MODULES.map((m) => (
                            <button
                                key={m.key}
                                type="button"
                                onClick={() => navigate({ ...form, module: m.key })}
                                className={cn(
                                    'rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer',
                                    form.module === m.key
                                        ? 'bg-emerald-600 text-white shadow-xs'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300'
                                )}
                            >
                                {m.label}
                            </button>
                        ))}
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            navigate(form);
                        }}
                        className="grid gap-3 md:grid-cols-12"
                    >
                        <div className="relative md:col-span-4">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={form.search}
                                onChange={(e) => setForm({ ...form, search: e.target.value })}
                                placeholder="Cari keterangan atau aksi..."
                                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <select
                                value={form.user_id}
                                onChange={(e) => navigate({ ...form, user_id: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            >
                                <option value="">Semua Pengguna</option>
                                {users.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.name} (@{u.username})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <input
                                type="date"
                                value={form.date_from}
                                onChange={(e) => setForm({ ...form, date_from: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <input
                                type="date"
                                value={form.date_to}
                                onChange={(e) => setForm({ ...form, date_to: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                        <div className="md:col-span-2 flex gap-2">
                            <Button type="submit" size="sm" className="flex-1">
                                <Filter className="h-3.5 w-3.5" />
                                Filter
                            </Button>
                        </div>
                    </form>
                </Card>

                {/* Audit Table */}
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-500 dark:border-slate-800 dark:bg-slate-950/50">
                                <tr>
                                    <th className="px-5 py-3.5">Waktu</th>
                                    <th className="px-5 py-3.5">Pengguna</th>
                                    <th className="px-5 py-3.5">Aktivitas</th>
                                    <th className="px-5 py-3.5">Keterangan</th>
                                    <th className="px-5 py-3.5 text-right">Detail</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {logs.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                                            Belum ada catatan aktivitas untuk filter ini.
                                        </td>
                                    </tr>
                                ) : (
                                    logs.data.map((log) => (
                                        <tr
                                            key={log.id}
                                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="px-5 py-3.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                                                {log.created_at}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <p className="font-bold text-slate-900 dark:text-white">
                                                    {log.user_name}
                                                </p>
                                                {log.user_username && (
                                                    <p className="text-[11px] text-slate-400">
                                                        @{log.user_username}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap">
                                                <Badge variant={moduleBadge(log.module)}>
                                                    <Activity className="h-3 w-3" />
                                                    {log.action}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-3.5 text-slate-700 dark:text-slate-200 max-w-md">
                                                {log.description}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                {log.properties ? (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => setDetailLog(log)}
                                                    >
                                                        <Code2 className="h-3.5 w-3.5" />
                                                        Data
                                                    </Button>
                                                ) : (
                                                    <span className="text-[11px] text-slate-400 font-mono">
                                                        {log.ip_address || '-'}
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Pagination data={logs} />
                </Card>
            </div>

            <Modal
                open={!!detailLog}
                onClose={() => setDetailLog(null)}
                title={`Detail Aktivitas — ${detailLog?.action || ''}`}
                subtitle={`${detailLog?.user_name || ''} · ${detailLog?.created_at || ''} · IP ${detailLog?.ip_address || '-'}`}
            >
                {detailLog && (
                    <div className="space-y-3">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {detailLog.description}
                        </p>
                        <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs text-emerald-300">
                            {JSON.stringify(detailLog.properties, null, 2)}
                        </pre>
                    </div>
                )}
            </Modal>
        </AppLayout>
    );
}

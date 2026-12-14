import React, { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import { KeyRound, Pencil, Plus, Power, Search, ShieldCheck, ShoppingBag } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Button, Card, Input, Modal, Pagination, Select } from '@/Components/ui/Primitives';
import { cn } from '@/lib/utils';
import type { Paginated, SharedPageProps } from '@/types';

interface UserRow {
    id: number;
    name: string;
    username: string;
    email: string | null;
    role_id: number;
    role_name: string;
    role_label: string;
    is_active: boolean;
    transactions_count: number;
    created_at: string;
}

interface RoleItem {
    id: number;
    name: string;
    display_name: string;
}

interface Props {
    users: Paginated<UserRow>;
    roles: RoleItem[];
    filters: { search: string };
}

export default function UsersIndex({ users, roles, filters }: Props) {
    const { auth } = usePage<SharedPageProps>().props;
    const [search, setSearch] = useState(filters.search || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<UserRow | null>(null);
    const [resetTarget, setResetTarget] = useState<UserRow | null>(null);

    const form = useForm({
        name: '',
        username: '',
        email: '',
        password: '',
        role_id: String(roles.find((r) => r.name === 'kasir')?.id ?? roles[0]?.id ?? ''),
        is_active: true,
    });

    const resetForm = useForm({
        password: '',
        password_confirmation: '',
    });

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({
            name: '',
            username: '',
            email: '',
            password: '',
            role_id: String(roles.find((r) => r.name === 'kasir')?.id ?? roles[0]?.id ?? ''),
            is_active: true,
        });
        setModalOpen(true);
    };

    const openEdit = (u: UserRow) => {
        setEditing(u);
        form.clearErrors();
        form.setData({
            name: u.name,
            username: u.username,
            email: u.email || '',
            password: '',
            role_id: String(u.role_id),
            is_active: u.is_active,
        });
        setModalOpen(true);
    };

    const submitUser = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(route('admin.users.update', editing.id), {
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post(route('admin.users.store'), {
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const submitResetPassword = (e: React.FormEvent) => {
        e.preventDefault();
        if (!resetTarget) return;
        resetForm.patch(route('admin.users.reset-password', resetTarget.id), {
            onSuccess: () => {
                resetForm.reset();
                setResetTarget(null);
            },
        });
    };

    return (
        <AppLayout title="Manajemen Pengguna">
            <div className="space-y-6 animate-fade-up">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.get(
                                route('admin.users.index'),
                                { search },
                                { preserveState: true, replace: true }
                            );
                        }}
                        className="relative flex-1 max-w-md"
                    >
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama, username, atau email..."
                            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                    </form>

                    <Button onClick={openCreate}>
                        <Plus className="h-4 w-4" />
                        Tambah Pengguna
                    </Button>
                </div>

                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950/50">
                                <tr>
                                    <th className="px-5 py-3.5">Pengguna</th>
                                    <th className="px-5 py-3.5">Role</th>
                                    <th className="px-5 py-3.5 text-center">Transaksi</th>
                                    <th className="px-5 py-3.5 text-center">Status</th>
                                    <th className="px-5 py-3.5">Dibuat</th>
                                    <th className="px-5 py-3.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {users.data.map((u) => {
                                    const isSelf = u.id === auth.user?.id;
                                    return (
                                        <tr
                                            key={u.id}
                                            className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white dark:bg-emerald-500/20 dark:text-emerald-300">
                                                        {u.name.slice(0, 2).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-900 dark:text-white">
                                                            {u.name}{' '}
                                                            {isSelf && (
                                                                <span className="text-[11px] font-medium text-emerald-600">
                                                                    (Anda)
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            @{u.username}
                                                            {u.email ? ` · ${u.email}` : ''}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <Badge
                                                    variant={
                                                        u.role_name === 'admin' ? 'violet' : 'sky'
                                                    }
                                                >
                                                    {u.role_name === 'admin' ? (
                                                        <ShieldCheck className="h-3 w-3" />
                                                    ) : (
                                                        <ShoppingBag className="h-3 w-3" />
                                                    )}
                                                    {u.role_label}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-3.5 text-center font-mono text-xs font-semibold tabular-nums">
                                                {u.transactions_count}
                                            </td>
                                            <td className="px-5 py-3.5 text-center">
                                                <Badge variant={u.is_active ? 'emerald' : 'rose'}>
                                                    {u.is_active ? 'Aktif' : 'Nonaktif'}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-3.5 text-xs text-slate-500">
                                                {u.created_at}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => openEdit(u)}
                                                        title="Edit Pengguna"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => {
                                                            resetForm.reset();
                                                            resetForm.clearErrors();
                                                            setResetTarget(u);
                                                        }}
                                                        title="Reset Password"
                                                    >
                                                        <KeyRound className="h-4 w-4 text-sky-500" />
                                                    </Button>
                                                    {!isSelf && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                router.patch(
                                                                    route('admin.users.toggle', u.id),
                                                                    {},
                                                                    { preserveScroll: true }
                                                                )
                                                            }
                                                            title={
                                                                u.is_active
                                                                    ? 'Nonaktifkan Akun'
                                                                    : 'Aktifkan Akun'
                                                            }
                                                        >
                                                            <Power
                                                                className={cn(
                                                                    'h-4 w-4',
                                                                    u.is_active
                                                                        ? 'text-rose-500'
                                                                        : 'text-emerald-500'
                                                                )}
                                                            />
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <Pagination data={users} />
                </Card>
            </div>

            {/* Create / Edit Modal */}
            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna Baru'}
            >
                <form onSubmit={submitUser} className="space-y-4">
                    <Input
                        label="Nama Lengkap"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        error={form.errors.name}
                        required
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Username"
                            value={form.data.username}
                            onChange={(e) => form.setData('username', e.target.value)}
                            error={form.errors.username}
                            placeholder="kasir3"
                            required
                        />
                        <Select
                            label="Role Hak Akses"
                            value={form.data.role_id}
                            onChange={(e) => form.setData('role_id', e.target.value)}
                            error={form.errors.role_id}
                            required
                        >
                            {roles.map((r) => (
                                <option key={r.id} value={r.id}>
                                    {r.display_name}
                                </option>
                            ))}
                        </Select>
                    </div>
                    <Input
                        type="email"
                        label="Email (Opsional)"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        error={form.errors.email}
                        placeholder="kasir@toko.id"
                    />
                    {!editing && (
                        <Input
                            type="password"
                            label="Password Awal"
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                            error={form.errors.password}
                            placeholder="Minimal 6 karakter"
                            required
                        />
                    )}
                    <div className="flex justify-end gap-2 pt-2">
                        <Button variant="outline" onClick={() => setModalOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Menyimpan...' : 'Simpan'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Reset Password Modal */}
            <Modal
                open={!!resetTarget}
                onClose={() => setResetTarget(null)}
                title={`Reset Password — ${resetTarget?.name || ''}`}
                subtitle={`@${resetTarget?.username || ''}`}
            >
                <form onSubmit={submitResetPassword} className="space-y-4">
                    <Input
                        type="password"
                        label="Password Baru"
                        value={resetForm.data.password}
                        onChange={(e) => resetForm.setData('password', e.target.value)}
                        error={resetForm.errors.password}
                        required
                    />
                    <Input
                        type="password"
                        label="Konfirmasi Password Baru"
                        value={resetForm.data.password_confirmation}
                        onChange={(e) =>
                            resetForm.setData('password_confirmation', e.target.value)
                        }
                        required
                    />
                    <div className="flex justify-end gap-2 pt-2">
                        <Button variant="outline" onClick={() => setResetTarget(null)}>
                            Batal
                        </Button>
                        <Button type="submit" disabled={resetForm.processing}>
                            {resetForm.processing ? 'Mereset...' : 'Reset Password'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}

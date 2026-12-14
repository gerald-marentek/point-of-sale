import React from 'react';
import { useForm } from '@inertiajs/react';
import { Calendar, KeyRound, Mail, ShieldCheck, User } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { Badge, Button, Card, Input } from '@/Components/ui/Primitives';

interface ProfileProps {
    profile: {
        id: number;
        name: string;
        username: string;
        email: string | null;
        role_label: string;
        created_at: string;
    };
}

export default function ProfileShow({ profile }: ProfileProps) {
    const { data, setData, put, processing, errors, reset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('profile.password'), {
            onSuccess: () => reset(),
        });
    };

    return (
        <AppLayout title="Profil Akun">
            <div className="mx-auto max-w-4xl grid gap-6 md:grid-cols-12 animate-fade-up">
                {/* Profile Summary */}
                <Card className="md:col-span-5 p-6 h-fit">
                    <div className="flex flex-col items-center text-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-2xl font-extrabold text-white shadow-lg shadow-emerald-600/20">
                            {profile.name.slice(0, 2).toUpperCase()}
                        </div>
                        <h2 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">
                            {profile.name}
                        </h2>
                        <p className="text-xs font-mono text-slate-500">@{profile.username}</p>
                        <div className="mt-3">
                            <Badge variant="emerald">
                                <ShieldCheck className="h-3 w-3" />
                                {profile.role_label}
                            </Badge>
                        </div>
                    </div>

                    <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-xs dark:border-slate-800">
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2 text-slate-500">
                                <User className="h-3.5 w-3.5" /> Username
                            </span>
                            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                                {profile.username}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2 text-slate-500">
                                <Mail className="h-3.5 w-3.5" /> Email
                            </span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {profile.email || '-'}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2 text-slate-500">
                                <Calendar className="h-3.5 w-3.5" /> Bergabung
                            </span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {profile.created_at}
                            </span>
                        </div>
                    </div>
                </Card>

                {/* Change Password */}
                <Card className="md:col-span-7 p-6">
                    <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-slate-800">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                            <KeyRound className="h-4 w-4" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                Ubah Password
                            </h3>
                            <p className="text-xs text-slate-500">
                                Gunakan password yang kuat minimal 6 karakter.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submit} className="mt-5 space-y-4">
                        <Input
                            type="password"
                            label="Password Saat Ini"
                            value={data.current_password}
                            onChange={(e) => setData('current_password', e.target.value)}
                            error={errors.current_password}
                            required
                        />
                        <Input
                            type="password"
                            label="Password Baru"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            error={errors.password}
                            required
                        />
                        <Input
                            type="password"
                            label="Konfirmasi Password Baru"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            required
                        />
                        <div className="pt-2">
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Menyimpan...' : 'Simpan Password Baru'}
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </AppLayout>
    );
}

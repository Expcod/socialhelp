'use client';

import { ReactNode } from 'react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
    applicationsApi,
    assistanceApi,
    complaintsApi,
    familiesApi,
    usersApi,
} from '@/lib/api';
import { useAuthStore } from '@/lib/auth';
import { Application, Complaint, User } from '@/types';
import DataTable, { StatusBadge } from '@/components/ui/DataTable';
import {
    AlertTriangle,
    FileText,
    MessageSquare,
    ShieldCheck,
    UserPlus,
    Users,
} from 'lucide-react';

interface AdminFormData {
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    password: string;
    password_confirm: string;
}

const applicationStatusVariants: Record<string, 'default' | 'warning' | 'info' | 'success' | 'danger'> = {
    new: 'warning',
    checking: 'info',
    approving: 'info',
    assigned: 'success',
    delivered: 'success',
    closed: 'default',
    rejected: 'danger',
};

const complaintStatusVariants: Record<string, 'default' | 'warning' | 'info' | 'success' | 'danger'> = {
    new: 'warning',
    in_review: 'info',
    responded: 'info',
    resolved: 'success',
    rejected: 'danger',
};

export default function AdminPanelPage() {
    const { user } = useAuthStore();
    const [loading, setLoading] = useState(true);
    const [creatingAdmin, setCreatingAdmin] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [applications, setApplications] = useState<Application[]>([]);
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [stats, setStats] = useState({
        families: 0,
        applications: 0,
        assistance: 0,
        complaints: 0,
        users: 0,
    });

    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors },
    } = useForm<AdminFormData>({
        defaultValues: {
            username: '',
            email: '',
            first_name: '',
            last_name: '',
            phone: '',
            password: '',
            password_confirm: '',
        },
    });

    const password = watch('password');

    const fetchAdminData = useCallback(async () => {
        if (!user?.is_superuser) {
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            const [familiesStats, applicationsStats, assistanceStats, complaintsStats, usersData, applicationsData, complaintsData] = await Promise.all([
                familiesApi.getStatistics(),
                applicationsApi.getStatistics(),
                assistanceApi.getStatistics(),
                complaintsApi.getAll({ page_size: 1 }).then((res) => ({
                    total: res.count || 0,
                })),
                usersApi.getAll({ page_size: 10 }),
                applicationsApi.getAll({ page_size: 10 }),
                complaintsApi.getAll({ page_size: 10 }),
            ]);

            setStats({
                families: familiesStats.total_families || 0,
                applications: applicationsStats.total || 0,
                assistance: assistanceStats.total_records || 0,
                complaints: complaintsStats.total || 0,
                users: usersData.count || usersData.results?.length || 0,
            });
            setUsers(usersData.results || usersData || []);
            setApplications(applicationsData.results || []);
            setComplaints(complaintsData.results || []);
        } catch (err) {
            console.error('Admin panel fetch error:', err);
            setError('Admin panel ma\'lumotlarini yuklashda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    }, [user?.is_superuser]);

    useEffect(() => {
        fetchAdminData();
    }, [fetchAdminData]);

    const onCreateAdmin = async (data: AdminFormData) => {
        setCreatingAdmin(true);
        setMessage(null);
        setError(null);

        try {
            await usersApi.createAdmin(data);
            reset();
            setMessage('Yangi admin muvaffaqiyatli yaratildi');
            fetchAdminData();
        } catch (err: any) {
            const responseData = err.response?.data;
            const errorMessage = responseData
                ? Object.values(responseData).flat().join(' ')
                : 'Admin yaratishda xatolik yuz berdi';
            setError(errorMessage);
        } finally {
            setCreatingAdmin(false);
        }
    };

    if (!user?.is_superuser) {
        return (
            <div className="glass-card rounded-xl p-8 text-center">
                <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                <h1 className="text-xl font-semibold text-slate-800">Ruxsat yo'q</h1>
                <p className="text-slate-500 mt-2">Bu panel faqat superadmin uchun.</p>
            </div>
        );
    }

    const userColumns = [
        {
            key: 'user',
            header: 'Foydalanuvchi',
            render: (item: User) => (
                <div>
                    <div className="font-medium text-slate-800">{item.full_name || item.username}</div>
                    <div className="text-xs text-slate-500">{item.username}</div>
                </div>
            ),
        },
        { key: 'role', header: 'Rol', render: (item: User) => <StatusBadge status={item.role_display} variant={item.is_superuser ? 'danger' : item.role === 'admin' ? 'info' : 'default'} /> },
        { key: 'phone', header: 'Telefon', render: (item: User) => <span>{item.phone || '-'}</span> },
        { key: 'region', header: 'Hudud', render: (item: User) => <span>{item.mahalla_name || item.district_name || item.region_name || '-'}</span> },
        { key: 'active', header: 'Holat', render: (item: User) => <StatusBadge status={item.is_active === false ? 'Nofaol' : 'Faol'} variant={item.is_active === false ? 'danger' : 'success'} /> },
    ];

    const applicationColumns = [
        { key: 'reference_number', header: 'Ariza', render: (item: Application) => <span className="font-medium">{item.reference_number}</span> },
        { key: 'applicant_name', header: 'Arizachi', render: (item: Application) => <span>{item.applicant_name}</span> },
        { key: 'type_display', header: 'Turi', render: (item: Application) => <span>{item.type_display}</span> },
        { key: 'status', header: 'Holat', render: (item: Application) => <StatusBadge status={item.status_display} variant={applicationStatusVariants[item.status]} /> },
        { key: 'created_at', header: 'Sana', render: (item: Application) => <span>{new Date(item.created_at).toLocaleDateString('uz-UZ')}</span> },
    ];

    const complaintColumns = [
        { key: 'reference_number', header: 'Shikoyat', render: (item: Complaint) => <span className="font-medium">{item.reference_number}</span> },
        { key: 'complainant_name', header: 'Shikoyatchi', render: (item: Complaint) => <span>{item.complainant_name}</span> },
        { key: 'subject', header: 'Mavzu', render: (item: Complaint) => <span>{item.subject}</span> },
        { key: 'status', header: 'Holat', render: (item: Complaint) => <StatusBadge status={item.status_display} variant={complaintStatusVariants[item.status]} /> },
        { key: 'created_at', header: 'Sana', render: (item: Complaint) => <span>{new Date(item.created_at).toLocaleDateString('uz-UZ')}</span> },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 flex items-center">
                    <ShieldCheck className="w-7 h-7 mr-3 text-primary-600" />
                    Superadmin panel
                </h1>
                <p className="text-slate-500">Tizimdagi foydalanuvchilar, arizalar va shikoyatlarni umumiy nazorat qilish</p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <StatCard icon={Users} label="Userlar" value={stats.users} color="blue" />
                <StatCard icon={Users} label="Oilalar" value={stats.families} color="green" />
                <StatCard icon={FileText} label="Arizalar" value={stats.applications} color="yellow" />
                <StatCard icon={ShieldCheck} label="Yordamlar" value={stats.assistance} color="purple" />
                <StatCard icon={MessageSquare} label="Shikoyatlar" value={stats.complaints} color="red" />
            </div>

            <div className="glass-card rounded-xl p-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-1 flex items-center">
                    <UserPlus className="w-5 h-5 mr-2 text-primary-600" />
                    Yangi admin yaratish
                </h2>
                <p className="text-sm text-slate-500 mb-5">Yaratilgan admin role=`admin` va staff huquqi bilan tizimga qo'shiladi.</p>

                {message && <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">{message}</div>}
                {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}

                <form onSubmit={handleSubmit(onCreateAdmin)} className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                    <FormField label="Username" error={errors.username?.message}>
                        <input {...register('username', { required: 'Username majburiy' })} className="input" autoComplete="username" />
                    </FormField>
                    <FormField label="Ism" error={errors.first_name?.message}>
                        <input {...register('first_name', { required: 'Ism majburiy' })} className="input" />
                    </FormField>
                    <FormField label="Familiya" error={errors.last_name?.message}>
                        <input {...register('last_name', { required: 'Familiya majburiy' })} className="input" />
                    </FormField>
                    <FormField label="Email">
                        <input type="email" {...register('email')} className="input" autoComplete="email" />
                    </FormField>
                    <FormField label="Telefon">
                        <input type="tel" {...register('phone')} className="input" />
                    </FormField>
                    <FormField label="Parol" error={errors.password?.message}>
                        <input
                            type="password"
                            {...register('password', {
                                required: 'Parol majburiy',
                                minLength: { value: 8, message: 'Parol kamida 8 ta belgi bo\'lsin' },
                            })}
                            className="input"
                            autoComplete="new-password"
                        />
                    </FormField>
                    <FormField label="Parolni tasdiqlash" error={errors.password_confirm?.message}>
                        <input
                            type="password"
                            {...register('password_confirm', {
                                required: 'Parolni tasdiqlang',
                                validate: (value) => value === password || 'Parollar mos kelmadi',
                            })}
                            className="input"
                            autoComplete="new-password"
                        />
                    </FormField>
                    <div className="md:col-span-2 lg:col-span-3">
                        <button type="submit" disabled={creatingAdmin} className="btn btn-primary">
                            <UserPlus className="w-4 h-4 mr-2" />
                            {creatingAdmin ? 'Yaratilmoqda...' : 'Admin yaratish'}
                        </button>
                    </div>
                </form>
            </div>

            <section className="space-y-3">
                <h2 className="text-lg font-semibold text-slate-800">Foydalanuvchilar</h2>
                <DataTable columns={userColumns} data={users} loading={loading} emptyMessage="Foydalanuvchilar topilmadi" />
            </section>

            <section className="space-y-3">
                <h2 className="text-lg font-semibold text-slate-800">Oxirgi arizalar</h2>
                <DataTable columns={applicationColumns} data={applications} loading={loading} emptyMessage="Arizalar topilmadi" />
            </section>

            <section className="space-y-3">
                <h2 className="text-lg font-semibold text-slate-800">Oxirgi shikoyatlar</h2>
                <DataTable columns={complaintColumns} data={complaints} loading={loading} emptyMessage="Shikoyatlar topilmadi" />
            </section>
        </div>
    );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: number; color: 'blue' | 'green' | 'yellow' | 'purple' | 'red' }) {
    const colors = {
        blue: 'bg-blue-50 text-blue-600',
        green: 'bg-green-50 text-green-600',
        yellow: 'bg-yellow-50 text-yellow-600',
        purple: 'bg-purple-50 text-purple-600',
        red: 'bg-red-50 text-red-600',
    };

    return (
        <div className="glass-card rounded-xl p-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colors[color]}`}>
                <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-slate-800">{value}</div>
            <div className="text-sm text-slate-500">{label}</div>
        </div>
    );
}

function FormField({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return (
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
            {children}
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
}

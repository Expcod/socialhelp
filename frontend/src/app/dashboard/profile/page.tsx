'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/auth';
import { BadgeCheck, FileText, Mail, Phone, Save, UserCircle } from 'lucide-react';

interface ProfileFormData {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    passport_series: string;
    passport_number: string;
    pinfl: string;
}

const cleanProfilePayload = (data: ProfileFormData) => ({
    ...data,
    passport_series: data.passport_series.toUpperCase(),
    pinfl: data.pinfl || null,
});

export default function ProfilePage() {
    const { user, fetchUser } = useAuthStore();
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<ProfileFormData>({
        defaultValues: {
            first_name: '',
            last_name: '',
            email: '',
            phone: '',
            passport_series: '',
            passport_number: '',
            pinfl: '',
        },
    });

    useEffect(() => {
        if (user) {
            reset({
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                email: user.email || '',
                phone: user.phone || '',
                passport_series: user.passport_series || '',
                passport_number: user.passport_number || '',
                pinfl: user.pinfl || '',
            });
        }
    }, [user, reset]);

    const onSubmit = async (data: ProfileFormData) => {
        setSaving(true);
        setMessage(null);
        setError(null);

        try {
            await authApi.updateProfile(cleanProfilePayload(data));
            await fetchUser();
            setMessage('Profil ma\'lumotlari saqlandi');
        } catch (err: any) {
            const responseData = err.response?.data;
            const errorMessage = responseData
                ? Object.values(responseData).flat().join(' ')
                : 'Profilni saqlashda xatolik yuz berdi';
            setError(errorMessage);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 flex items-center">
                    <UserCircle className="w-7 h-7 mr-3 text-primary-600" />
                    Mening profilim
                </h1>
                <p className="text-slate-500">Shaxsiy ma'lumotlaringizni ko'ring va tahrirlang</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                <div className="space-y-6">
                    <div className="glass-card rounded-xl p-6">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-4xl font-semibold">
                                {user?.first_name?.[0] || user?.username?.[0] || 'U'}
                            </div>
                            <h2 className="mt-4 text-xl font-semibold text-slate-800">
                                {user?.full_name || user?.username}
                            </h2>
                            <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full bg-primary-50 text-primary-600 text-sm font-medium">
                                <BadgeCheck className="w-4 h-4 mr-1.5" />
                                {user?.role_display}
                            </div>
                        </div>
                    </div>

                    <div className="glass-card rounded-xl p-6 space-y-4">
                        <InfoItem icon={UserCircle} label="Username" value={user?.username} />
                        <InfoItem icon={Mail} label="Email" value={user?.email || 'Kiritilmagan'} />
                        <InfoItem icon={Phone} label="Telefon" value={user?.phone || 'Kiritilmagan'} />
                        <InfoItem icon={FileText} label="PINFL" value={user?.pinfl || 'Kiritilmagan'} />
                    </div>
                </div>

                <div className="glass-card rounded-xl p-6 lg:col-span-2">
                    <h2 className="text-lg font-semibold text-slate-800 mb-1">Profil ma'lumotlari</h2>
                    <p className="text-sm text-slate-500 mb-5">O'zgartirishlardan keyin yuqoridagi profil ma'lumotlari yangilanadi.</p>

                    {message && (
                        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                            {message}
                        </div>
                    )}
                    {error && (
                        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div className="grid md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="first_name" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Ism
                                </label>
                                <input
                                    id="first_name"
                                    type="text"
                                    {...register('first_name', { required: 'Ism majburiy' })}
                                    className="input"
                                />
                                {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="last_name" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Familiya
                                </label>
                                <input
                                    id="last_name"
                                    type="text"
                                    {...register('last_name', { required: 'Familiya majburiy' })}
                                    className="input"
                                />
                                {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name.message}</p>}
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Email
                                </label>
                                <input id="email" type="email" {...register('email')} className="input" />
                            </div>

                            <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Telefon
                                </label>
                                <input id="phone" type="tel" {...register('phone')} className="input" />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-5">
                            <div>
                                <label htmlFor="passport_series" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Pasport seriyasi
                                </label>
                                <input
                                    id="passport_series"
                                    type="text"
                                    maxLength={2}
                                    {...register('passport_series', {
                                        maxLength: { value: 2, message: '2 ta harf kiriting' },
                                    })}
                                    className="input uppercase"
                                />
                                {errors.passport_series && <p className="text-red-500 text-xs mt-1">{errors.passport_series.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="passport_number" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Pasport raqami
                                </label>
                                <input
                                    id="passport_number"
                                    type="text"
                                    maxLength={7}
                                    {...register('passport_number', {
                                        maxLength: { value: 7, message: '7 ta raqam kiriting' },
                                    })}
                                    className="input"
                                />
                                {errors.passport_number && <p className="text-red-500 text-xs mt-1">{errors.passport_number.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="pinfl" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    PINFL
                                </label>
                                <input
                                    id="pinfl"
                                    type="text"
                                    maxLength={14}
                                    {...register('pinfl', {
                                        minLength: { value: 14, message: 'PINFL 14 ta raqam bo\'lishi kerak' },
                                        maxLength: { value: 14, message: 'PINFL 14 ta raqam bo\'lishi kerak' },
                                    })}
                                    className="input"
                                />
                                {errors.pinfl && <p className="text-red-500 text-xs mt-1">{errors.pinfl.message}</p>}
                            </div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-5">
                            <ReadOnlyField label="Rol" value={user?.role_display} />
                            <ReadOnlyField label="Hudud" value={user?.region_name || 'Kiritilmagan'} />
                            <ReadOnlyField label="Tuman/Mahalla" value={user?.mahalla_name || user?.district_name || 'Kiritilmagan'} />
                        </div>

                        <button type="submit" disabled={saving} className="btn btn-primary">
                            <Save className="w-4 h-4 mr-2" />
                            {saving ? 'Saqlanmoqda...' : 'Profilni saqlash'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

function InfoItem({ icon: Icon, label, value }: { icon: any; label: string; value?: string }) {
    return (
        <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                <Icon className="w-4 h-4" />
            </div>
            <div>
                <div className="text-xs text-slate-500">{label}</div>
                <div className="text-sm font-medium text-slate-800">{value || '-'}</div>
            </div>
        </div>
    );
}

function ReadOnlyField({ label, value }: { label: string; value?: string }) {
    return (
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
            <div className="min-h-[42px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                {value || '-'}
            </div>
        </div>
    );
}

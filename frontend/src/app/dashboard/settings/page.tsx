'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/auth';
import { KeyRound, Save, Settings, Shield, User } from 'lucide-react';

interface ProfileFormData {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
}

interface PasswordFormData {
    old_password: string;
    new_password: string;
    new_password_confirm: string;
}

export default function SettingsPage() {
    const { user, fetchUser } = useAuthStore();
    const [profileMessage, setProfileMessage] = useState<string | null>(null);
    const [profileError, setProfileError] = useState<string | null>(null);
    const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);

    const {
        register: registerProfile,
        handleSubmit: handleProfileSubmit,
        reset: resetProfile,
        formState: { errors: profileErrors },
    } = useForm<ProfileFormData>();

    const {
        register: registerPassword,
        handleSubmit: handlePasswordSubmit,
        watch,
        reset: resetPassword,
        formState: { errors: passwordErrors },
    } = useForm<PasswordFormData>({
        defaultValues: {
            old_password: '',
            new_password: '',
            new_password_confirm: '',
        },
    });

    const newPassword = watch('new_password');

    useEffect(() => {
        if (user) {
            resetProfile({
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                email: user.email || '',
                phone: user.phone || '',
            });
        }
    }, [user, resetProfile]);

    const onProfileSubmit = async (data: ProfileFormData) => {
        setSavingProfile(true);
        setProfileMessage(null);
        setProfileError(null);

        try {
            await authApi.updateProfile(data);
            await fetchUser();
            setProfileMessage('Profil ma\'lumotlari saqlandi');
        } catch (err: any) {
            const responseData = err.response?.data;
            const message = responseData
                ? Object.values(responseData).flat().join(' ')
                : 'Profilni saqlashda xatolik yuz berdi';
            setProfileError(message);
        } finally {
            setSavingProfile(false);
        }
    };

    const onPasswordSubmit = async (data: PasswordFormData) => {
        setSavingPassword(true);
        setPasswordMessage(null);
        setPasswordError(null);

        try {
            await authApi.changePassword(data.old_password, data.new_password);
            resetPassword();
            setPasswordMessage('Parol muvaffaqiyatli o\'zgartirildi');
        } catch (err: any) {
            const responseData = err.response?.data;
            const message = responseData
                ? Object.values(responseData).flat().join(' ')
                : 'Parolni o\'zgartirishda xatolik yuz berdi';
            setPasswordError(message);
        } finally {
            setSavingPassword(false);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 flex items-center">
                    <Settings className="w-7 h-7 mr-3 text-primary-600" />
                    Sozlamalar
                </h1>
                <p className="text-slate-500">Profil ma'lumotlari va xavfsizlik sozlamalari</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                <div className="glass-card rounded-xl p-6 lg:col-span-1">
                    <div className="flex items-center">
                        <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center">
                            <User className="w-7 h-7 text-primary-600" />
                        </div>
                        <div className="ml-4">
                            <div className="text-lg font-semibold text-slate-800">
                                {user?.full_name || user?.username}
                            </div>
                            <div className="text-sm text-slate-500">{user?.role_display}</div>
                        </div>
                    </div>

                    <div className="mt-6 space-y-3 text-sm">
                        <InfoRow label="Username" value={user?.username} />
                        <InfoRow label="Hudud" value={user?.region_name || 'Kiritilmagan'} />
                        <InfoRow label="Tuman" value={user?.district_name || 'Kiritilmagan'} />
                        <InfoRow label="Mahalla" value={user?.mahalla_name || 'Kiritilmagan'} />
                    </div>
                </div>

                <div className="glass-card rounded-xl p-6 lg:col-span-2">
                    <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
                        <User className="w-5 h-5 mr-2 text-primary-600" />
                        Profil
                    </h2>

                    {profileMessage && (
                        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                            {profileMessage}
                        </div>
                    )}
                    {profileError && (
                        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                            {profileError}
                        </div>
                    )}

                    <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-5">
                        <div className="grid md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="first_name" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Ism
                                </label>
                                <input
                                    id="first_name"
                                    type="text"
                                    {...registerProfile('first_name', { required: 'Ism majburiy' })}
                                    className="input"
                                />
                                {profileErrors.first_name && <p className="text-red-500 text-xs mt-1">{profileErrors.first_name.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="last_name" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Familiya
                                </label>
                                <input
                                    id="last_name"
                                    type="text"
                                    {...registerProfile('last_name', { required: 'Familiya majburiy' })}
                                    className="input"
                                />
                                {profileErrors.last_name && <p className="text-red-500 text-xs mt-1">{profileErrors.last_name.message}</p>}
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Email
                                </label>
                                <input id="email" type="email" {...registerProfile('email')} className="input" />
                            </div>

                            <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Telefon
                                </label>
                                <input id="phone" type="tel" {...registerProfile('phone')} className="input" />
                            </div>
                        </div>

                        <button type="submit" disabled={savingProfile} className="btn btn-primary">
                            <Save className="w-4 h-4 mr-2" />
                            {savingProfile ? 'Saqlanmoqda...' : 'Saqlash'}
                        </button>
                    </form>
                </div>
            </div>

            <div className="glass-card rounded-xl p-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
                    <Shield className="w-5 h-5 mr-2 text-primary-600" />
                    Xavfsizlik
                </h2>

                {passwordMessage && (
                    <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                        {passwordMessage}
                    </div>
                )}
                {passwordError && (
                    <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                        {passwordError}
                    </div>
                )}

                <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="grid md:grid-cols-3 gap-5 items-start">
                    <div>
                        <label htmlFor="old_password" className="block text-sm font-medium text-slate-700 mb-1.5">
                            Eski parol
                        </label>
                        <input
                            id="old_password"
                            type="password"
                            {...registerPassword('old_password', { required: 'Eski parol majburiy' })}
                            className="input"
                            autoComplete="current-password"
                        />
                        {passwordErrors.old_password && <p className="text-red-500 text-xs mt-1">{passwordErrors.old_password.message}</p>}
                    </div>

                    <div>
                        <label htmlFor="new_password" className="block text-sm font-medium text-slate-700 mb-1.5">
                            Yangi parol
                        </label>
                        <input
                            id="new_password"
                            type="password"
                            {...registerPassword('new_password', {
                                required: 'Yangi parol majburiy',
                                minLength: { value: 8, message: 'Parol kamida 8 ta belgidan iborat bo\'lsin' },
                            })}
                            className="input"
                            autoComplete="new-password"
                        />
                        {passwordErrors.new_password && <p className="text-red-500 text-xs mt-1">{passwordErrors.new_password.message}</p>}
                    </div>

                    <div>
                        <label htmlFor="new_password_confirm" className="block text-sm font-medium text-slate-700 mb-1.5">
                            Yangi parolni tasdiqlash
                        </label>
                        <input
                            id="new_password_confirm"
                            type="password"
                            {...registerPassword('new_password_confirm', {
                                required: 'Yangi parolni tasdiqlang',
                                validate: (value) => value === newPassword || 'Parollar mos kelmadi',
                            })}
                            className="input"
                            autoComplete="new-password"
                        />
                        {passwordErrors.new_password_confirm && <p className="text-red-500 text-xs mt-1">{passwordErrors.new_password_confirm.message}</p>}
                    </div>

                    <div className="md:col-span-3">
                        <button type="submit" disabled={savingPassword} className="btn btn-primary">
                            <KeyRound className="w-4 h-4 mr-2" />
                            {savingPassword ? 'O\'zgartirilmoqda...' : 'Parolni o\'zgartirish'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
    return (
        <div className="flex justify-between gap-4 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
            <span className="text-slate-500">{label}</span>
            <span className="font-medium text-slate-800 text-right">{value || '-'}</span>
        </div>
    );
}

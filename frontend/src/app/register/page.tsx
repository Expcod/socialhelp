'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/auth';
import { Eye, EyeOff, Shield, UserPlus } from 'lucide-react';

interface RegisterFormData {
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    passport_series: string;
    passport_number: string;
    pinfl: string;
    password: string;
    password_confirm: string;
}

const normalizePayload = (data: RegisterFormData) =>
    Object.fromEntries(
        Object.entries({
            ...data,
            passport_series: data.passport_series.toUpperCase(),
        }).filter(([, value]) => value !== '')
    );

export default function RegisterPage() {
    const router = useRouter();
    const { login } = useAuthStore();
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterFormData>({
        defaultValues: {
            username: '',
            email: '',
            first_name: '',
            last_name: '',
            phone: '',
            passport_series: '',
            passport_number: '',
            pinfl: '',
            password: '',
            password_confirm: '',
        },
    });

    const password = watch('password');

    const onSubmit = async (data: RegisterFormData) => {
        setIsLoading(true);
        setError(null);
        setSuccess(false);

        try {
            await authApi.register(normalizePayload(data));
            setSuccess(true);
            await login(data.username, data.password);
            router.push('/dashboard');
        } catch (err: any) {
            const responseData = err.response?.data;
            const message = responseData
                ? Object.values(responseData).flat().join(' ')
                : 'Ro\'yxatdan o\'tishda xatolik yuz berdi';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-2xl">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-primary mb-4 shadow-lg shadow-primary-500/30">
                        <Shield className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800">Ijtimoiy Yordam Tizimi</h1>
                    <p className="text-slate-500 mt-1">Fuqaro sifatida ro'yxatdan o'tish</p>
                </div>

                <div className="glass-card rounded-2xl p-8 animate-fade-in">
                    {error && (
                        <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mb-5 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                            Hisob yaratildi. Tizimga kiritilmoqda...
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
                                    placeholder="Ali"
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
                                    placeholder="Valiyev"
                                />
                                {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name.message}</p>}
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Foydalanuvchi nomi
                                </label>
                                <input
                                    id="username"
                                    type="text"
                                    {...register('username', { required: 'Foydalanuvchi nomi majburiy' })}
                                    className="input"
                                    placeholder="ali123"
                                    autoComplete="username"
                                />
                                {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Email
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    {...register('email')}
                                    className="input"
                                    placeholder="ali@example.com"
                                    autoComplete="email"
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-5">
                            <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Telefon
                                </label>
                                <input
                                    id="phone"
                                    type="tel"
                                    {...register('phone')}
                                    className="input"
                                    placeholder="+998901234567"
                                />
                            </div>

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
                                    placeholder="AA"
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
                                    placeholder="1234567"
                                />
                                {errors.passport_number && <p className="text-red-500 text-xs mt-1">{errors.passport_number.message}</p>}
                            </div>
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
                                placeholder="12345678901234"
                            />
                            {errors.pinfl && <p className="text-red-500 text-xs mt-1">{errors.pinfl.message}</p>}
                        </div>

                        <div className="grid md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Parol
                                </label>
                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        {...register('password', {
                                            required: 'Parol majburiy',
                                            minLength: { value: 8, message: 'Parol kamida 8 ta belgidan iborat bo\'lsin' },
                                        })}
                                        className="input pr-10"
                                        placeholder="••••••••"
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="password_confirm" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Parolni tasdiqlash
                                </label>
                                <div className="relative">
                                    <input
                                        id="password_confirm"
                                        type={showPasswordConfirm ? 'text' : 'password'}
                                        {...register('password_confirm', {
                                            required: 'Parolni tasdiqlang',
                                            validate: (value) => value === password || 'Parollar mos kelmadi',
                                        })}
                                        className="input pr-10"
                                        placeholder="••••••••"
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                        {showPasswordConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.password_confirm && <p className="text-red-500 text-xs mt-1">{errors.password_confirm.message}</p>}
                            </div>
                        </div>

                        <button type="submit" disabled={isLoading || success} className="w-full btn btn-primary py-3 text-base">
                            <span className="flex items-center justify-center">
                                <UserPlus className="w-5 h-5 mr-2" />
                                {isLoading ? 'Yaratilmoqda...' : 'Ro\'yxatdan o\'tish'}
                            </span>
                        </button>
                    </form>

                    <div className="mt-6 text-center text-sm text-slate-500">
                        Hisobingiz bormi?{' '}
                        <Link href="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                            Tizimga kiring
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

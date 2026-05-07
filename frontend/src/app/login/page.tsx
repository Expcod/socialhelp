'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@/lib/auth';
import { Eye, EyeOff, LogIn, Shield } from 'lucide-react';

interface LoginFormData {
    username: string;
    password: string;
}

export default function LoginPage() {
    const router = useRouter();
    const { login, isLoading, error, clearError } = useAuthStore();
    const [showPassword, setShowPassword] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>();

    const onSubmit = async (data: LoginFormData) => {
        try {
            await login(data.username, data.password);
            router.push('/dashboard');
        } catch (err) {
            // Error is handled in the store
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo/Brand */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-primary mb-4 shadow-lg shadow-primary-500/30">
                        <Shield className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800">Ijtimoiy Yordam Tizimi</h1>
                    <p className="text-slate-500 mt-1">Tizimga kirish</p>
                </div>

                {/* Login Card */}
                <div className="glass-card rounded-2xl p-8 animate-fade-in">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-center">
                                <span className="flex-1">{error}</span>
                                <button type="button" onClick={clearError} className="text-red-500 hover:text-red-700">
                                    ×
                                </button>
                            </div>
                        )}

                        {/* Username */}
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-1.5">
                                Foydalanuvchi nomi
                            </label>
                            <input
                                id="username"
                                type="text"
                                {...register('username', { required: 'Foydalanuvchi nomi majburiy' })}
                                className="input"
                                placeholder="username"
                                autoComplete="username"
                            />
                            {errors.username && (
                                <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>
                            )}
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
                                Parol
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    {...register('password', { required: 'Parol majburiy' })}
                                    className="input pr-10"
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full btn btn-primary py-3 text-base"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Yuklanmoqda...
                                </span>
                            ) : (
                                <span className="flex items-center justify-center">
                                    <LogIn className="w-5 h-5 mr-2" />
                                    Kirish
                                </span>
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="mt-6 text-center text-sm text-slate-500">
                        <p>Hisobingiz yo'qmi?{' '}
                            <a href="/register" className="text-primary-600 hover:text-primary-700 font-medium">
                                Ro'yxatdan o'ting
                            </a>
                        </p>
                    </div>
                </div>

                {/* Demo credentials hint */}
                <div className="mt-6 text-center text-xs text-slate-400">
                    <p>Demo uchun: admin / admin123</p>
                </div>
            </div>
        </div>
    );
}

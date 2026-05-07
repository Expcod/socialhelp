'use client';

import Link from 'next/link';
import { useAuthStore } from '@/lib/auth';
import { Bell, Search } from 'lucide-react';

export default function Header() {
    const { user } = useAuthStore();

    return (
        <header className="h-16 bg-white/80 backdrop-blur-sm border-b border-slate-200 flex items-center justify-between px-6">
            {/* Search */}
            <div className="flex-1 max-w-md">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Qidirish..."
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm"
                    />
                </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-4">
                {/* Notifications */}
                <button className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors">
                    <Bell className="w-5 h-5 text-slate-600" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

                {/* User */}
                <Link
                    href="/dashboard/profile"
                    className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-slate-100 transition-colors"
                    title="Profilni ko'rish"
                >
                    <div className="text-right">
                        <div className="text-sm font-medium text-slate-800">
                            {user?.full_name || user?.username}
                        </div>
                        <div className="text-xs text-slate-500">{user?.mahalla_name || user?.district_name}</div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-medium">
                        {user?.first_name?.[0] || user?.username?.[0] || 'U'}
                    </div>
                </Link>
            </div>
        </header>
    );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/auth';
import {
    LayoutDashboard,
    Users,
    ShieldCheck,
    FileText,
    BarChart3,
    Gift,
    MessageSquare,
    Settings,
    UserCircle,
    LogOut,
    ChevronLeft,
    Shield,
    Menu
} from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';

const menuItems = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['mahalla', 'tuman', 'admin', 'citizen'] },
    { href: '/dashboard/admin', icon: ShieldCheck, label: 'Admin panel', roles: ['admin'], superadminOnly: true },
    { href: '/dashboard/families', icon: Users, label: 'Oilalar', roles: ['mahalla', 'tuman', 'admin'] },
    { href: '/dashboard/applications', icon: FileText, label: 'Arizalar', roles: ['mahalla', 'tuman', 'admin', 'citizen'] },
    { href: '/dashboard/scoring', icon: BarChart3, label: 'Scoring', roles: ['mahalla', 'tuman', 'admin'] },
    { href: '/dashboard/assistance', icon: Gift, label: 'Yordam', roles: ['mahalla', 'tuman', 'admin'] },
    { href: '/dashboard/complaints', icon: MessageSquare, label: 'Shikoyatlar', roles: ['mahalla', 'tuman', 'admin', 'citizen'] },
    { href: '/dashboard/profile', icon: UserCircle, label: 'Profil', roles: ['mahalla', 'tuman', 'admin', 'citizen'] },
    { href: '/dashboard/settings', icon: Settings, label: 'Sozlamalar', roles: ['admin'] },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuthStore();
    const [collapsed, setCollapsed] = useState(false);

    const filteredMenuItems = menuItems.filter(item => {
        if (item.superadminOnly) {
            return !!user?.is_superuser;
        }

        return item.roles.includes(user?.role || '');
    });

    return (
        <>
            {/* Mobile menu button */}
            <button
                className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white shadow-lg"
                onClick={() => setCollapsed(!collapsed)}
            >
                <Menu className="w-6 h-6 text-slate-600" />
            </button>

            {/* Sidebar */}
            <aside className={clsx(
                'fixed top-0 left-0 h-full bg-white border-r border-slate-200 transition-all duration-300 z-40',
                collapsed ? 'w-20' : 'w-64',
                'lg:translate-x-0',
                collapsed ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            )}>
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
                        {!collapsed && (
                            <div className="flex items-center">
                                <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                                    <Shield className="w-4 h-4 text-white" />
                                </div>
                                <span className="ml-3 font-semibold text-slate-800">IYT</span>
                            </div>
                        )}
                        <button
                            onClick={() => setCollapsed(!collapsed)}
                            className="hidden lg:flex p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
                        >
                            <ChevronLeft className={clsx(
                                'w-5 h-5 transition-transform',
                                collapsed && 'rotate-180'
                            )} />
                        </button>
                    </div>

                    {/* User info */}
                    {!collapsed && user && (
                        <div className="p-4 border-b border-slate-100">
                            <div className="flex items-center">
                                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                                    <span className="text-primary-600 font-medium">
                                        {user.first_name?.[0] || user.username[0]}
                                    </span>
                                </div>
                                <div className="ml-3">
                                    <div className="font-medium text-slate-800 text-sm">
                                        {user.full_name || user.username}
                                    </div>
                                    <div className="text-xs text-slate-500">{user.role_display}</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Navigation */}
                    <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                        {filteredMenuItems.map((item) => {
                            const isActive = pathname === item.href ||
                                (item.href !== '/dashboard' && pathname.startsWith(item.href));

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={clsx(
                                        'flex items-center px-3 py-2.5 rounded-lg transition-all duration-200',
                                        isActive
                                            ? 'bg-primary-50 text-primary-600'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800',
                                        collapsed && 'justify-center'
                                    )}
                                >
                                    <item.icon className={clsx('w-5 h-5', !collapsed && 'mr-3')} />
                                    {!collapsed && <span className="font-medium text-sm">{item.label}</span>}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Logout */}
                    <div className="p-3 border-t border-slate-100">
                        <button
                            onClick={logout}
                            className={clsx(
                                'flex items-center w-full px-3 py-2.5 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all duration-200',
                                collapsed && 'justify-center'
                            )}
                        >
                            <LogOut className={clsx('w-5 h-5', !collapsed && 'mr-3')} />
                            {!collapsed && <span className="font-medium text-sm">Chiqish</span>}
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}

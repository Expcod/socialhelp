'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/auth';
import { familiesApi, applicationsApi, assistanceApi, complaintsApi } from '@/lib/api';
import {
    Users,
    FileText,
    Gift,
    MessageSquare,
    TrendingUp,
    TrendingDown,
    AlertCircle,
    CheckCircle,
    Clock
} from 'lucide-react';
import clsx from 'clsx';

interface StatsCard {
    title: string;
    value: number | string;
    change?: number;
    icon: any;
    color: 'blue' | 'green' | 'yellow' | 'red' | 'purple';
}

export default function DashboardPage() {
    const { user } = useAuthStore();
    const isCitizen = user?.role === 'citizen';
    const [stats, setStats] = useState<{
        families: any;
        applications: any;
        assistance: any;
        complaints: any;
    } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            if (!user) {
                return;
            }

            try {
                const [familiesStats, appsStats, assistanceStats, complaintsStats] = isCitizen
                    ? await Promise.all([
                        Promise.resolve({ total_families: 0, by_income_level: null }),
                        applicationsApi.getStatistics(),
                        Promise.resolve({ families_helped: 0 }),
                        complaintsApi.getAll({ page_size: 20 }).then(res => ({
                            total: res.count,
                            unresolved: res.results?.filter((c: any) => !['resolved', 'rejected'].includes(c.status)).length || 0
                        })).catch(() => ({ total: 0, unresolved: 0 }))
                    ])
                    : await Promise.all([
                        familiesApi.getStatistics(),
                        applicationsApi.getStatistics(),
                        assistanceApi.getStatistics(),
                        complaintsApi.getAll({ page_size: 1 }).then(res => ({
                            total: res.count,
                            unresolved: res.results?.filter((c: any) => !['resolved', 'rejected'].includes(c.status)).length || 0
                        })).catch(() => ({ total: 0, unresolved: 0 }))
                    ]);

                setStats({
                    families: familiesStats,
                    applications: appsStats,
                    assistance: assistanceStats,
                    complaints: complaintsStats
                });
            } catch (error) {
                console.error('Stats fetch error:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [isCitizen, user]);

    const colorClasses = {
        blue: 'bg-blue-50 text-blue-600',
        green: 'bg-green-50 text-green-600',
        yellow: 'bg-yellow-50 text-yellow-600',
        red: 'bg-red-50 text-red-600',
        purple: 'bg-purple-50 text-purple-600',
    };

    const gradientClasses = {
        blue: 'from-blue-500 to-blue-600',
        green: 'from-green-500 to-green-600',
        yellow: 'from-yellow-500 to-yellow-600',
        red: 'from-red-500 to-red-600',
        purple: 'from-purple-500 to-purple-600',
    };

    const statsCards: StatsCard[] = isCitizen ? [
        {
            title: 'Mening arizalarim',
            value: stats?.applications?.total || 0,
            icon: FileText,
            color: 'blue',
        },
        {
            title: 'Yangi arizalar',
            value: stats?.applications?.by_status?.new || 0,
            icon: Clock,
            color: 'yellow',
        },
        {
            title: 'Shikoyatlarim',
            value: stats?.complaints?.total || 0,
            icon: MessageSquare,
            color: 'purple',
        },
        {
            title: 'Ochiq shikoyatlar',
            value: stats?.complaints?.unresolved || 0,
            icon: AlertCircle,
            color: 'red',
        },
    ] : [
        {
            title: 'Jami oilalar',
            value: stats?.families?.total_families || 0,
            icon: Users,
            color: 'blue',
        },
        {
            title: 'Yangi arizalar',
            value: stats?.applications?.by_status?.new || 0,
            icon: FileText,
            color: 'yellow',
        },
        {
            title: 'Yordam olgan oilalar',
            value: stats?.assistance?.families_helped || 0,
            icon: Gift,
            color: 'green',
        },
        {
            title: 'Ochiq shikoyatlar',
            value: stats?.complaints?.unresolved || 0,
            icon: MessageSquare,
            color: 'red',
        },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Welcome */}
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 text-white">
                <h1 className="text-2xl font-bold mb-2">
                    Xush kelibsiz, {user?.first_name || user?.username}! 👋
                </h1>
                <p className="text-primary-100">
                    {user?.role === 'mahalla' && `${user.mahalla_name} mahallasi bo'yicha statistika`}
                    {user?.role === 'tuman' && `${user.district_name} tumani bo'yicha statistika`}
                    {user?.role === 'admin' && 'Butun tizim bo\'yicha umumiy statistika'}
                    {user?.role === 'citizen' && 'Sizning arizalaringiz va shikoyatlaringiz'}
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statsCards.map((card, index) => (
                    <div key={index} className="glass-card rounded-xl p-6 card-hover">
                        <div className="flex items-center justify-between mb-4">
                            <div className={clsx('p-3 rounded-xl', colorClasses[card.color])}>
                                <card.icon className="w-6 h-6" />
                            </div>
                            {card.change !== undefined && (
                                <div className={clsx(
                                    'flex items-center text-sm font-medium',
                                    card.change >= 0 ? 'text-green-600' : 'text-red-600'
                                )}>
                                    {card.change >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                                    {Math.abs(card.change)}%
                                </div>
                            )}
                        </div>
                        <div className="text-2xl font-bold text-slate-800 mb-1">{card.value}</div>
                        <div className="text-sm text-slate-500">{card.title}</div>
                    </div>
                ))}
            </div>

            {/* Quick Stats */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Applications by Status */}
                <div className="glass-card rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">Arizalar holati</h3>
                    <div className="space-y-3">
                        <StatusBar
                            label="Yangi"
                            value={stats?.applications?.by_status?.new || 0}
                            total={stats?.applications?.total || 1}
                            color="bg-yellow-500"
                        />
                        <StatusBar
                            label="Tekshiruvda"
                            value={stats?.applications?.by_status?.checking || 0}
                            total={stats?.applications?.total || 1}
                            color="bg-blue-500"
                        />
                        <StatusBar
                            label="Tasdiqlashda"
                            value={stats?.applications?.by_status?.approving || 0}
                            total={stats?.applications?.total || 1}
                            color="bg-purple-500"
                        />
                        <StatusBar
                            label="Yetkazildi"
                            value={stats?.applications?.by_status?.delivered || 0}
                            total={stats?.applications?.total || 1}
                            color="bg-green-500"
                        />
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="glass-card rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">Tezkor harakatlar</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {!isCitizen && (
                            <a href="/dashboard/families" className="p-4 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors">
                                <Users className="w-6 h-6 text-blue-600 mb-2" />
                                <div className="text-sm font-medium text-slate-800">Oila qo'shish</div>
                            </a>
                        )}
                        <a href="/dashboard/applications" className="p-4 rounded-lg bg-yellow-50 hover:bg-yellow-100 transition-colors">
                            <FileText className="w-6 h-6 text-yellow-600 mb-2" />
                            <div className="text-sm font-medium text-slate-800">Ariza yaratish</div>
                        </a>
                        {!isCitizen && (
                            <a href="/dashboard/scoring" className="p-4 rounded-lg bg-purple-50 hover:bg-purple-100 transition-colors">
                                <TrendingUp className="w-6 h-6 text-purple-600 mb-2" />
                                <div className="text-sm font-medium text-slate-800">Scoring hisoblash</div>
                            </a>
                        )}
                        <a href="/dashboard/complaints" className="p-4 rounded-lg bg-red-50 hover:bg-red-100 transition-colors">
                            <MessageSquare className="w-6 h-6 text-red-600 mb-2" />
                            <div className="text-sm font-medium text-slate-800">Shikoyatlar</div>
                        </a>
                    </div>
                </div>
            </div>

            {/* Families by Category */}
            {stats?.families?.by_income_level && (
                <div className="glass-card rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">Oilalar daromad darajasi bo'yicha</h3>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {Object.entries(stats.families.by_income_level).map(([level, count]) => {
                            const labels: Record<string, string> = {
                                'none': 'Daromad yo\'q',
                                'very_low': 'Juda past',
                                'low': 'Past',
                                'medium': 'O\'rtacha',
                                'above_medium': 'Yuqori'
                            };
                            const colors: Record<string, string> = {
                                'none': 'bg-red-100 text-red-600',
                                'very_low': 'bg-orange-100 text-orange-600',
                                'low': 'bg-yellow-100 text-yellow-600',
                                'medium': 'bg-blue-100 text-blue-600',
                                'above_medium': 'bg-green-100 text-green-600'
                            };
                            return (
                                <div key={level} className={clsx('p-4 rounded-xl text-center', colors[level] || 'bg-slate-100')}>
                                    <div className="text-2xl font-bold">{count as number}</div>
                                    <div className="text-xs font-medium mt-1">{labels[level] || level}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

function StatusBar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
    const percentage = total > 0 ? (value / total) * 100 : 0;

    return (
        <div>
            <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-600">{label}</span>
                <span className="font-medium text-slate-800">{value}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                    className={clsx('h-full rounded-full transition-all duration-500', color)}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

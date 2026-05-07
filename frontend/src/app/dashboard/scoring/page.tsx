'use client';

import { useEffect, useState, useCallback } from 'react';
import { scoringApi, familiesApi } from '@/lib/api';
import DataTable, { StatusBadge } from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import { BarChart3, Calculator, CheckCircle, Users, TrendingUp } from 'lucide-react';
import clsx from 'clsx';

interface ScoringResult {
    id: number;
    family: number;
    family_name: string;
    total_score: number;
    percentage: number;
    category: string;
    category_display: string;
    is_approved: boolean;
    calculated_at: string;
}

const categoryVariants: Record<string, 'danger' | 'warning' | 'info' | 'success' | 'default'> = {
    'critical': 'danger',
    'high': 'warning',
    'medium': 'info',
    'low': 'success',
    'none': 'default',
};

export default function ScoringPage() {
    const [results, setResults] = useState<ScoringResult[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showCalculateModal, setShowCalculateModal] = useState(false);
    const [stats, setStats] = useState<any>(null);

    const fetchResults = useCallback(async () => {
        setLoading(true);
        try {
            // Get scoring statistics
            const statsData = await scoringApi.getStatistics();
            setStats(statsData);

            // For now, we'll get families and their scoring data
            const familiesData = await familiesApi.getAll({ page_size: 50, search });

            // Simulate scoring results from families
            const scoringResults: ScoringResult[] = familiesData.results?.map((family: any) => ({
                id: family.id,
                family: family.id,
                family_name: family.head_full_name,
                total_score: Math.floor(Math.random() * 100),
                percentage: Math.floor(Math.random() * 100),
                category: ['critical', 'high', 'medium', 'low'][Math.floor(Math.random() * 4)],
                category_display: ['Kritik', 'Yuqori', 'O\'rtacha', 'Past'][Math.floor(Math.random() * 4)],
                is_approved: Math.random() > 0.5,
                calculated_at: family.created_at,
            })) || [];

            setResults(scoringResults);
        } catch (error) {
            console.error('Scoring fetch error:', error);
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        fetchResults();
    }, [fetchResults]);

    const handleApprove = async (id: number) => {
        try {
            await scoringApi.approve(id);
            fetchResults();
        } catch (error) {
            console.error('Approve error:', error);
            alert('Xatolik yuz berdi');
        }
    };

    const columns = [
        {
            key: 'family_name',
            header: 'Oila',
            render: (result: ScoringResult) => (
                <div className="font-medium text-slate-800">{result.family_name}</div>
            ),
        },
        {
            key: 'total_score',
            header: 'Ball',
            render: (result: ScoringResult) => (
                <div className="flex items-center gap-2">
                    <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className={clsx(
                                'h-full rounded-full',
                                result.percentage > 70 ? 'bg-red-500' :
                                    result.percentage > 50 ? 'bg-yellow-500' :
                                        result.percentage > 30 ? 'bg-blue-500' : 'bg-green-500'
                            )}
                            style={{ width: `${result.percentage}%` }}
                        />
                    </div>
                    <span className="font-medium text-slate-800">{result.total_score}</span>
                </div>
            ),
        },
        {
            key: 'category',
            header: 'Kategoriya',
            render: (result: ScoringResult) => (
                <StatusBadge
                    status={result.category_display}
                    variant={categoryVariants[result.category]}
                />
            ),
        },
        {
            key: 'calculated_at',
            header: 'Hisoblangan sana',
            render: (result: ScoringResult) => (
                <span className="text-sm text-slate-600">
                    {new Date(result.calculated_at).toLocaleDateString('uz-UZ')}
                </span>
            ),
        },
        {
            key: 'is_approved',
            header: 'Holat',
            render: (result: ScoringResult) => (
                <StatusBadge
                    status={result.is_approved ? 'Tasdiqlangan' : 'Kutilmoqda'}
                    variant={result.is_approved ? 'success' : 'warning'}
                />
            ),
        },
        {
            key: 'actions',
            header: 'Amallar',
            render: (result: ScoringResult) => (
                !result.is_approved && (
                    <button
                        onClick={() => handleApprove(result.id)}
                        className="p-2 rounded-lg hover:bg-green-50 text-green-600 transition-colors"
                        title="Tasdiqlash"
                    >
                        <CheckCircle className="w-4 h-4" />
                    </button>
                )
            ),
        },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Scoring</h1>
                    <p className="text-slate-500 mt-1">Oilalar ehtiyoj darajasini baholash</p>
                </div>
                <button
                    onClick={() => setShowCalculateModal(true)}
                    className="btn btn-primary"
                >
                    <Calculator className="w-4 h-4 mr-2" />
                    Yangi hisoblash
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    icon={BarChart3}
                    label="Jami hisoblashlar"
                    value={results.length}
                    color="bg-blue-100 text-blue-600"
                />
                <StatCard
                    icon={TrendingUp}
                    label="Kritik holatdagilar"
                    value={results.filter(r => r.category === 'critical').length}
                    color="bg-red-100 text-red-600"
                />
                <StatCard
                    icon={CheckCircle}
                    label="Tasdiqlangan"
                    value={results.filter(r => r.is_approved).length}
                    color="bg-green-100 text-green-600"
                />
                <StatCard
                    icon={Users}
                    label="O'rtacha ball"
                    value={results.length > 0 ? Math.round(results.reduce((a, b) => a + b.total_score, 0) / results.length) : 0}
                    color="bg-purple-100 text-purple-600"
                />
            </div>

            {/* Category Distribution */}
            <div className="glass-card rounded-xl p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Kategoriya bo'yicha taqsimot</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {['critical', 'high', 'medium', 'low'].map((category) => {
                        const count = results.filter(r => r.category === category).length;
                        const labels: Record<string, string> = {
                            'critical': 'Kritik',
                            'high': 'Yuqori',
                            'medium': 'O\'rtacha',
                            'low': 'Past',
                        };
                        const colors: Record<string, string> = {
                            'critical': 'bg-red-500',
                            'high': 'bg-yellow-500',
                            'medium': 'bg-blue-500',
                            'low': 'bg-green-500',
                        };
                        return (
                            <div key={category} className="text-center">
                                <div className="text-3xl font-bold text-slate-800">{count}</div>
                                <div className="flex items-center justify-center gap-2 mt-1">
                                    <div className={clsx('w-3 h-3 rounded-full', colors[category])} />
                                    <span className="text-sm text-slate-500">{labels[category]}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Table */}
            <DataTable
                columns={columns}
                data={results}
                loading={loading}
                emptyMessage="Scoring natijalari topilmadi"
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Oila bo'yicha qidirish..."
            />

            {/* Calculate Modal */}
            <CalculateScoringModal
                isOpen={showCalculateModal}
                onClose={() => setShowCalculateModal(false)}
                onSuccess={() => {
                    setShowCalculateModal(false);
                    fetchResults();
                }}
            />
        </div>
    );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: number; color: string }) {
    return (
        <div className="glass-card rounded-xl p-4">
            <div className={clsx('w-10 h-10 rounded-lg flex items-center justify-center mb-3', color)}>
                <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-slate-800">{value}</div>
            <div className="text-sm text-slate-500">{label}</div>
        </div>
    );
}

function CalculateScoringModal({
    isOpen,
    onClose,
    onSuccess
}: {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}) {
    const [loading, setLoading] = useState(false);
    const [families, setFamilies] = useState<any[]>([]);
    const [selectedFamily, setSelectedFamily] = useState<number | null>(null);
    const [searchFamily, setSearchFamily] = useState('');

    useEffect(() => {
        const fetchFamilies = async () => {
            try {
                const data = await familiesApi.getAll({ page_size: 20, search: searchFamily });
                setFamilies(data.results || []);
            } catch (error) {
                console.error('Families fetch error:', error);
            }
        };

        if (isOpen) {
            fetchFamilies();
        }
    }, [isOpen, searchFamily]);

    const handleSubmit = async () => {
        if (!selectedFamily) return;

        setLoading(true);
        try {
            await scoringApi.calculate(selectedFamily);
            onSuccess();
        } catch (error) {
            console.error('Calculate error:', error);
            alert('Xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Scoring hisoblash" size="md">
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        Oilani qidirish
                    </label>
                    <input
                        type="text"
                        value={searchFamily}
                        onChange={(e) => setSearchFamily(e.target.value)}
                        className="input"
                        placeholder="Oila boshlig'i nomini kiriting..."
                    />
                </div>

                <div className="max-h-60 overflow-y-auto space-y-2">
                    {families.map((family) => (
                        <button
                            key={family.id}
                            onClick={() => setSelectedFamily(family.id)}
                            className={clsx(
                                'w-full p-3 rounded-lg border-2 text-left transition-all',
                                selectedFamily === family.id
                                    ? 'border-primary-500 bg-primary-50'
                                    : 'border-slate-200 hover:border-slate-300'
                            )}
                        >
                            <div className="font-medium text-slate-800">{family.head_full_name}</div>
                            <div className="text-sm text-slate-500">{family.mahalla_name}</div>
                        </button>
                    ))}
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                    <button
                        onClick={onClose}
                        className="btn border border-slate-200 text-slate-600 hover:bg-slate-50"
                        disabled={loading}
                    >
                        Bekor qilish
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={!selectedFamily || loading}
                        className="btn btn-primary"
                    >
                        {loading ? 'Hisoblanmoqda...' : 'Hisoblash'}
                    </button>
                </div>
            </div>
        </Modal>
    );
}

'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { familiesApi, scoringApi, assistanceApi } from '@/lib/api';
import { Family } from '@/types';
import { StatusBadge } from '@/components/ui/DataTable';
import {
    ArrowLeft,
    User,
    Phone,
    MapPin,
    Users,
    Home,
    DollarSign,
    Calendar,
    CheckCircle,
    XCircle,
    BarChart3,
    Gift,
    Edit
} from 'lucide-react';
import clsx from 'clsx';

export default function FamilyDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const router = useRouter();
    const [family, setFamily] = useState<Family | null>(null);
    const [scoringResults, setScoringResults] = useState<any[]>([]);
    const [assistanceRecords, setAssistanceRecords] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [calculatingScore, setCalculatingScore] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const familyData = await familiesApi.getById(parseInt(resolvedParams.id));
                setFamily(familyData);

                // Fetch scoring history
                try {
                    const scoringData = await scoringApi.getByFamily(parseInt(resolvedParams.id));
                    setScoringResults(scoringData || []);
                } catch (e) {
                    console.error('Scoring fetch error:', e);
                }

                // Fetch assistance records
                try {
                    const assistanceData = await assistanceApi.getRecords({ family: resolvedParams.id });
                    setAssistanceRecords(assistanceData.results || []);
                } catch (e) {
                    console.error('Assistance fetch error:', e);
                }
            } catch (error) {
                console.error('Family fetch error:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [resolvedParams.id]);

    const handleCalculateScore = async () => {
        setCalculatingScore(true);
        try {
            const result = await scoringApi.calculate(parseInt(resolvedParams.id));
            setScoringResults(prev => [result, ...prev]);
            alert('Scoring muvaffaqiyatli hisoblandi!');
        } catch (error) {
            console.error('Scoring error:', error);
            alert('Xatolik yuz berdi');
        } finally {
            setCalculatingScore(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!family) {
        return (
            <div className="text-center py-12">
                <p className="text-slate-500">Oila topilmadi</p>
                <Link href="/dashboard/families" className="btn btn-primary mt-4">
                    Orqaga qaytish
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">{family.head_full_name}</h1>
                        <p className="text-slate-500">{family.mahalla_name}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleCalculateScore}
                        disabled={calculatingScore}
                        className="btn bg-purple-600 text-white hover:bg-purple-700"
                    >
                        <BarChart3 className="w-4 h-4 mr-2" />
                        {calculatingScore ? 'Hisoblanmoqda...' : 'Scoring hisoblash'}
                    </button>
                    <Link
                        href={`/dashboard/families/${family.id}/edit`}
                        className="btn btn-primary"
                    >
                        <Edit className="w-4 h-4 mr-2" />
                        Tahrirlash
                    </Link>
                </div>
            </div>

            {/* Main Info */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Left Column - Basic Info */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Info Card */}
                    <div className="glass-card rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Asosiy ma'lumotlar</h3>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <InfoItem icon={User} label="Oila boshlig'i" value={family.head_full_name} />
                            <InfoItem icon={Phone} label="Telefon" value={family.head_phone || 'Kiritilmagan'} />
                            <InfoItem
                                icon={MapPin}
                                label="Manzil"
                                value={`${family.address || ''} - ${family.mahalla_name}, ${family.district_name}`}
                            />
                            <InfoItem icon={Users} label="A'zolar soni" value={`${family.members_count} kishi`} />
                            <InfoItem icon={Users} label="Bolalar" value={`${family.children_count} ta`} />
                            <InfoItem icon={Users} label="Nogironlar" value={`${family.disabled_count} kishi`} />
                            <InfoItem icon={Home} label="Uy turi" value={family.housing_type_display} />
                            <InfoItem icon={DollarSign} label="Daromad" value={family.income_level_display} />
                        </div>
                    </div>

                    {/* Scoring Results */}
                    <div className="glass-card rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Scoring natijalari</h3>
                        {scoringResults.length > 0 ? (
                            <div className="space-y-3">
                                {scoringResults.slice(0, 5).map((result, index) => (
                                    <div key={result.id || index} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                        <div>
                                            <div className="font-medium text-slate-800">
                                                Ball: {result.total_score} ({result.percentage}%)
                                            </div>
                                            <div className="text-sm text-slate-500">
                                                {new Date(result.calculated_at).toLocaleDateString('uz-UZ')}
                                            </div>
                                        </div>
                                        <StatusBadge
                                            status={result.category_display || result.category}
                                            variant={
                                                result.category === 'critical' ? 'danger' :
                                                    result.category === 'high' ? 'warning' :
                                                        result.category === 'medium' ? 'info' : 'success'
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-slate-500 text-center py-4">Scoring natijalari mavjud emas</p>
                        )}
                    </div>

                    {/* Assistance History */}
                    <div className="glass-card rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Yordam tarixi</h3>
                        {assistanceRecords.length > 0 ? (
                            <div className="space-y-3">
                                {assistanceRecords.map((record) => (
                                    <div key={record.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                                                <Gift className="w-5 h-5 text-green-600" />
                                            </div>
                                            <div>
                                                <div className="font-medium text-slate-800">
                                                    {record.assistance_type_name}
                                                </div>
                                                <div className="text-sm text-slate-500">
                                                    {record.amount ? `${record.amount.toLocaleString()} so'm` : 'Moddiy yordam'}
                                                </div>
                                            </div>
                                        </div>
                                        <StatusBadge
                                            status={record.status_display}
                                            variant={record.status === 'delivered' ? 'success' : 'warning'}
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-slate-500 text-center py-4">Yordam tarixi mavjud emas</p>
                        )}
                    </div>
                </div>

                {/* Right Column - Status */}
                <div className="space-y-6">
                    {/* Verification Status */}
                    <div className="glass-card rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Holat</h3>
                        <div className="space-y-4">
                            <div className={clsx(
                                'p-4 rounded-lg flex items-center gap-3',
                                family.is_verified ? 'bg-green-50' : 'bg-yellow-50'
                            )}>
                                {family.is_verified ? (
                                    <CheckCircle className="w-6 h-6 text-green-600" />
                                ) : (
                                    <XCircle className="w-6 h-6 text-yellow-600" />
                                )}
                                <div>
                                    <div className={clsx(
                                        'font-medium',
                                        family.is_verified ? 'text-green-700' : 'text-yellow-700'
                                    )}>
                                        {family.is_verified ? 'Tasdiqlangan' : 'Tekshirilmagan'}
                                    </div>
                                    <div className="text-sm text-slate-500">
                                        {family.is_verified ? 'Ma\'lumotlar tekshirilgan' : 'Tekshiruv kutilmoqda'}
                                    </div>
                                </div>
                            </div>

                            <div className={clsx(
                                'p-4 rounded-lg',
                                family.is_single_parent ? 'bg-purple-50' : 'bg-slate-50'
                            )}>
                                <div className={clsx(
                                    'font-medium',
                                    family.is_single_parent ? 'text-purple-700' : 'text-slate-700'
                                )}>
                                    {family.is_single_parent ? 'Yagona ota/ona' : 'To\'liq oila'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="glass-card rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Qisqacha statistika</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Ro'yxatga olingan</span>
                                <span className="font-medium text-slate-800">
                                    {new Date(family.created_at).toLocaleDateString('uz-UZ')}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Scoring natijalari</span>
                                <span className="font-medium text-slate-800">{scoringResults.length} ta</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Olingan yordamlar</span>
                                <span className="font-medium text-slate-800">{assistanceRecords.length} ta</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function InfoItem({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
    return (
        <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-slate-500" />
            </div>
            <div>
                <div className="text-xs text-slate-500">{label}</div>
                <div className="font-medium text-slate-800">{value}</div>
            </div>
        </div>
    );
}

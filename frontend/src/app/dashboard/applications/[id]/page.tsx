'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { applicationsApi } from '@/lib/api';
import { Application } from '@/types';
import { StatusBadge } from '@/components/ui/DataTable';
import Modal, { ConfirmModal } from '@/components/ui/Modal';
import {
    ArrowLeft,
    User,
    Phone,
    FileText,
    Calendar,
    AlertCircle,
    Clock,
    CheckCircle,
    XCircle,
    MessageSquare
} from 'lucide-react';
import clsx from 'clsx';

const statusVariants: Record<string, 'default' | 'warning' | 'info' | 'success' | 'danger'> = {
    'new': 'warning',
    'checking': 'info',
    'approving': 'info',
    'assigned': 'success',
    'delivered': 'success',
    'closed': 'default',
    'rejected': 'danger',
};

const statusOptions = [
    { value: 'new', label: 'Yangi', icon: Clock },
    { value: 'checking', label: 'Tekshiruvda', icon: FileText },
    { value: 'approving', label: 'Tasdiqlashda', icon: AlertCircle },
    { value: 'assigned', label: 'Yordam tayinlandi', icon: CheckCircle },
    { value: 'delivered', label: 'Yetkazildi', icon: CheckCircle },
    { value: 'closed', label: 'Yopildi', icon: XCircle },
    { value: 'rejected', label: 'Rad etildi', icon: XCircle },
];

export default function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const router = useRouter();
    const [application, setApplication] = useState<Application | null>(null);
    const [loading, setLoading] = useState(true);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState('');
    const [statusNotes, setStatusNotes] = useState('');
    const [changingStatus, setChangingStatus] = useState(false);

    useEffect(() => {
        const fetchApplication = async () => {
            try {
                const data = await applicationsApi.getById(parseInt(resolvedParams.id));
                setApplication(data);
            } catch (error) {
                console.error('Application fetch error:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchApplication();
    }, [resolvedParams.id]);

    const handleStatusChange = async () => {
        if (!selectedStatus) return;

        setChangingStatus(true);
        try {
            await applicationsApi.changeStatus(parseInt(resolvedParams.id), selectedStatus, statusNotes);
            const updated = await applicationsApi.getById(parseInt(resolvedParams.id));
            setApplication(updated);
            setShowStatusModal(false);
            setSelectedStatus('');
            setStatusNotes('');
        } catch (error) {
            console.error('Status change error:', error);
            alert('Xatolik yuz berdi');
        } finally {
            setChangingStatus(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!application) {
        return (
            <div className="text-center py-12">
                <p className="text-slate-500">Ariza topilmadi</p>
                <Link href="/dashboard/applications" className="btn btn-primary mt-4">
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
                        <h1 className="text-2xl font-bold text-slate-800">Ariza #{application.reference_number}</h1>
                        <div className="flex items-center gap-2 mt-1">
                            <StatusBadge
                                status={application.status_display}
                                variant={statusVariants[application.status]}
                            />
                            {application.is_urgent && (
                                <span className="flex items-center text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full">
                                    <AlertCircle className="w-3 h-3 mr-1" />
                                    Shoshilinch
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                <button
                    onClick={() => setShowStatusModal(true)}
                    className="btn btn-primary"
                >
                    Holatni o'zgartirish
                </button>
            </div>

            {/* Main Content */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Left - Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Applicant Info */}
                    <div className="glass-card rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Ariza beruvchi ma'lumotlari</h3>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <InfoItem icon={User} label="F.I.O" value={application.applicant_name} />
                            <InfoItem icon={Phone} label="Telefon" value={application.applicant_phone} />
                            <InfoItem icon={FileText} label="Ariza turi" value={application.type_display} />
                            <InfoItem icon={Calendar} label="Yaratilgan sana" value={new Date(application.created_at).toLocaleString('uz-UZ')} />
                        </div>
                    </div>

                    {/* Description */}
                    {application.description && (
                        <div className="glass-card rounded-xl p-6">
                            <h3 className="text-lg font-semibold text-slate-800 mb-4">Ariza mazmuni</h3>
                            <p className="text-slate-600 whitespace-pre-wrap">{application.description}</p>
                        </div>
                    )}

                    {/* Family Info */}
                    {application.family && (
                        <div className="glass-card rounded-xl p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-slate-800">Bog'langan oila</h3>
                                <Link
                                    href={`/dashboard/families/${application.family}`}
                                    className="text-sm text-primary-600 hover:text-primary-700"
                                >
                                    Oilani ko'rish →
                                </Link>
                            </div>
                            <p className="text-slate-600">{application.family_name}</p>
                        </div>
                    )}
                </div>

                {/* Right - Status Timeline */}
                <div className="space-y-6">
                    {/* Current Status */}
                    <div className="glass-card rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Joriy holat</h3>
                        <div className={clsx(
                            'p-4 rounded-lg flex items-center gap-3',
                            application.status === 'delivered' || application.status === 'assigned' ? 'bg-green-50' :
                                application.status === 'rejected' ? 'bg-red-50' : 'bg-yellow-50'
                        )}>
                            {application.status === 'delivered' || application.status === 'assigned' ? (
                                <CheckCircle className="w-6 h-6 text-green-600" />
                            ) : application.status === 'rejected' ? (
                                <XCircle className="w-6 h-6 text-red-600" />
                            ) : (
                                <Clock className="w-6 h-6 text-yellow-600" />
                            )}
                            <div>
                                <div className="font-medium text-slate-800">{application.status_display}</div>
                                <div className="text-sm text-slate-500">
                                    {application.status === 'new' && 'Ariza ko\'rib chiqilmoqda'}
                                    {application.status === 'checking' && 'Ma\'lumotlar tekshirilmoqda'}
                                    {application.status === 'approving' && 'Tasdiqlash kutilmoqda'}
                                    {application.status === 'assigned' && 'Yordam tayinlandi'}
                                    {application.status === 'delivered' && 'Yordam yetkazildi'}
                                    {application.status === 'closed' && 'Ariza yopildi'}
                                    {application.status === 'rejected' && 'Ariza rad etildi'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Additional Info */}
                    <div className="glass-card rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Qo'shimcha ma'lumot</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Mahalla</span>
                                <span className="font-medium text-slate-800">{application.mahalla_name}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Yaratdi</span>
                                <span className="font-medium text-slate-800">{application.created_by_name}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Ustuvorlik</span>
                                <span className="font-medium text-slate-800">{application.priority_level}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Status Change Modal */}
            <Modal isOpen={showStatusModal} onClose={() => setShowStatusModal(false)} title="Holatni o'zgartirish" size="md">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Yangi holat
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            {statusOptions.map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => setSelectedStatus(option.value)}
                                    className={clsx(
                                        'p-3 rounded-lg border-2 text-left transition-all',
                                        selectedStatus === option.value
                                            ? 'border-primary-500 bg-primary-50'
                                            : 'border-slate-200 hover:border-slate-300'
                                    )}
                                >
                                    <div className="flex items-center gap-2">
                                        <option.icon className="w-4 h-4" />
                                        <span className="text-sm font-medium">{option.label}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Izoh (ixtiyoriy)
                        </label>
                        <textarea
                            value={statusNotes}
                            onChange={(e) => setStatusNotes(e.target.value)}
                            className="input min-h-[80px]"
                            placeholder="O'zgartirish sababi..."
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                        <button
                            onClick={() => setShowStatusModal(false)}
                            className="btn border border-slate-200 text-slate-600 hover:bg-slate-50"
                            disabled={changingStatus}
                        >
                            Bekor qilish
                        </button>
                        <button
                            onClick={handleStatusChange}
                            disabled={!selectedStatus || changingStatus}
                            className="btn btn-primary"
                        >
                            {changingStatus ? 'Saqlanmoqda...' : 'O\'zgartirish'}
                        </button>
                    </div>
                </div>
            </Modal>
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

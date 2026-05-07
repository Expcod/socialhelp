'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { applicationsApi } from '@/lib/api';
import { Application, PaginatedResponse } from '@/types';
import DataTable, { StatusBadge } from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import { Plus, Eye, Clock, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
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

export default function ApplicationsPage() {
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);

    const pageSize = 20;
    const totalPages = Math.ceil(totalCount / pageSize);

    const fetchApplications = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = { page, page_size: pageSize };
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;

            const response = await applicationsApi.getAll(params);
            setApplications(response.results || []);
            setTotalCount(response.count || 0);
        } catch (error) {
            console.error('Applications fetch error:', error);
        } finally {
            setLoading(false);
        }
    }, [page, search, statusFilter]);

    useEffect(() => {
        fetchApplications();
    }, [fetchApplications]);

    useEffect(() => {
        setPage(1);
    }, [search, statusFilter]);

    const columns = [
        {
            key: 'reference_number',
            header: 'Ariza №',
            render: (app: Application) => (
                <div>
                    <div className="font-medium text-slate-800">{app.reference_number}</div>
                    <div className="text-xs text-slate-500">
                        {new Date(app.created_at).toLocaleDateString('uz-UZ')}
                    </div>
                </div>
            ),
        },
        {
            key: 'applicant_name',
            header: 'Ariza beruvchi',
            render: (app: Application) => (
                <div>
                    <div className="font-medium text-slate-800">{app.applicant_name}</div>
                    <div className="text-xs text-slate-500">{app.applicant_phone}</div>
                </div>
            ),
        },
        {
            key: 'type',
            header: 'Turi',
            render: (app: Application) => (
                <span className="text-sm text-slate-600">{app.type_display}</span>
            ),
        },
        {
            key: 'mahalla',
            header: 'Mahalla',
            render: (app: Application) => (
                <span className="text-sm text-slate-600">{app.mahalla_name}</span>
            ),
        },
        {
            key: 'status',
            header: 'Holat',
            render: (app: Application) => (
                <div className="flex items-center gap-2">
                    <StatusBadge
                        status={app.status_display}
                        variant={statusVariants[app.status]}
                    />
                    {app.is_urgent && (
                        <span className="flex items-center text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Shoshilinch
                        </span>
                    )}
                </div>
            ),
        },
        {
            key: 'actions',
            header: 'Amallar',
            render: (app: Application) => (
                <Link
                    href={`/dashboard/applications/${app.id}`}
                    className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors inline-flex"
                >
                    <Eye className="w-4 h-4" />
                </Link>
            ),
        },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Arizalar</h1>
                    <p className="text-slate-500 mt-1">Ijtimoiy yordam arizalarini boshqarish</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="btn btn-primary"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Yangi ariza
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <StatCard
                    label="Jami"
                    value={totalCount}
                    icon={Clock}
                    color="bg-slate-100 text-slate-600"
                    onClick={() => setStatusFilter('')}
                    active={statusFilter === ''}
                />
                <StatCard
                    label="Yangi"
                    value={applications.filter(a => a.status === 'new').length}
                    icon={AlertCircle}
                    color="bg-yellow-100 text-yellow-600"
                    onClick={() => setStatusFilter('new')}
                    active={statusFilter === 'new'}
                />
                <StatCard
                    label="Tekshiruvda"
                    value={applications.filter(a => a.status === 'checking').length}
                    icon={Clock}
                    color="bg-blue-100 text-blue-600"
                    onClick={() => setStatusFilter('checking')}
                    active={statusFilter === 'checking'}
                />
                <StatCard
                    label="Tasdiqlangan"
                    value={applications.filter(a => ['assigned', 'delivered'].includes(a.status)).length}
                    icon={CheckCircle}
                    color="bg-green-100 text-green-600"
                    onClick={() => setStatusFilter('assigned')}
                    active={statusFilter === 'assigned'}
                />
                <StatCard
                    label="Rad etilgan"
                    value={applications.filter(a => a.status === 'rejected').length}
                    icon={XCircle}
                    color="bg-red-100 text-red-600"
                    onClick={() => setStatusFilter('rejected')}
                    active={statusFilter === 'rejected'}
                />
            </div>

            {/* Table */}
            <DataTable
                columns={columns}
                data={applications}
                loading={loading}
                emptyMessage="Arizalar topilmadi"
                page={page}
                totalPages={totalPages}
                totalCount={totalCount}
                onPageChange={setPage}
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Ariza raqami yoki ariza beruvchi bo'yicha qidirish..."
            />

            {/* Create Modal */}
            <CreateApplicationModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSuccess={() => {
                    setShowCreateModal(false);
                    fetchApplications();
                }}
            />
        </div>
    );
}

function StatCard({
    label,
    value,
    icon: Icon,
    color,
    onClick,
    active
}: {
    label: string;
    value: number;
    icon: any;
    color: string;
    onClick: () => void;
    active: boolean;
}) {
    return (
        <button
            onClick={onClick}
            className={clsx(
                'glass-card rounded-xl p-4 text-left transition-all',
                active ? 'ring-2 ring-primary-500 ring-offset-2' : 'hover:shadow-md'
            )}
        >
            <div className={clsx('w-10 h-10 rounded-lg flex items-center justify-center mb-3', color)}>
                <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-slate-800">{value}</div>
            <div className="text-sm text-slate-500">{label}</div>
        </button>
    );
}

// Create Application Modal
function CreateApplicationModal({
    isOpen,
    onClose,
    onSuccess
}: {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        applicant_name: '',
        applicant_phone: '',
        application_type: 'financial',
        description: '',
        is_urgent: false,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await applicationsApi.create(formData);
            onSuccess();
            setFormData({
                applicant_name: '',
                applicant_phone: '',
                application_type: 'financial',
                description: '',
                is_urgent: false,
            });
        } catch (error) {
            console.error('Create application error:', error);
            alert('Xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Yangi ariza yaratish" size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        Ariza beruvchi (F.I.O)
                    </label>
                    <input
                        type="text"
                        value={formData.applicant_name}
                        onChange={(e) => setFormData({ ...formData, applicant_name: e.target.value })}
                        className="input"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        Telefon raqami
                    </label>
                    <input
                        type="text"
                        value={formData.applicant_phone}
                        onChange={(e) => setFormData({ ...formData, applicant_phone: e.target.value })}
                        className="input"
                        placeholder="+998901234567"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        Ariza turi
                    </label>
                    <select
                        value={formData.application_type}
                        onChange={(e) => setFormData({ ...formData, application_type: e.target.value })}
                        className="input"
                    >
                        <option value="financial">Moliyaviy yordam</option>
                        <option value="food">Oziq-ovqat yordami</option>
                        <option value="medical">Tibbiy yordam</option>
                        <option value="housing">Uy-joy yordami</option>
                        <option value="education">Ta'lim yordami</option>
                        <option value="other">Boshqa</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        Izoh
                    </label>
                    <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="input min-h-[100px]"
                        placeholder="Ariza haqida qo'shimcha ma'lumot..."
                    />
                </div>

                <div>
                    <label className="flex items-center">
                        <input
                            type="checkbox"
                            checked={formData.is_urgent}
                            onChange={(e) => setFormData({ ...formData, is_urgent: e.target.checked })}
                            className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-slate-700">Shoshilinch ariza</span>
                    </label>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn border border-slate-200 text-slate-600 hover:bg-slate-50"
                        disabled={loading}
                    >
                        Bekor qilish
                    </button>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? 'Saqlanmoqda...' : 'Ariza yaratish'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

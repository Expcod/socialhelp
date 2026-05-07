'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { familiesApi } from '@/lib/api';
import { Family, PaginatedResponse } from '@/types';
import DataTable, { StatusBadge } from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import { Plus, Eye, Edit, MapPin, Users, Phone } from 'lucide-react';
import clsx from 'clsx';

export default function FamiliesPage() {
    const [families, setFamilies] = useState<Family[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [search, setSearch] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);

    const pageSize = 20;
    const totalPages = Math.ceil(totalCount / pageSize);

    const fetchFamilies = useCallback(async () => {
        setLoading(true);
        try {
            const response = await familiesApi.getAll({
                page,
                search,
                page_size: pageSize,
            });
            setFamilies(response.results || []);
            setTotalCount(response.count || 0);
        } catch (error) {
            console.error('Families fetch error:', error);
        } finally {
            setLoading(false);
        }
    }, [page, search]);

    useEffect(() => {
        fetchFamilies();
    }, [fetchFamilies]);

    useEffect(() => {
        setPage(1);
    }, [search]);

    const columns = [
        {
            key: 'head_full_name',
            header: 'Oila boshlig\'i',
            render: (family: Family) => (
                <div>
                    <div className="font-medium text-slate-800">{family.head_full_name}</div>
                    <div className="text-xs text-slate-500 flex items-center mt-1">
                        <Phone className="w-3 h-3 mr-1" />
                        {family.head_phone || 'Kiritilmagan'}
                    </div>
                </div>
            ),
        },
        {
            key: 'address',
            header: 'Manzil',
            render: (family: Family) => (
                <div className="text-sm">
                    <div className="flex items-center text-slate-600">
                        <MapPin className="w-3 h-3 mr-1" />
                        {family.mahalla_name}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                        {family.district_name}, {family.region_name}
                    </div>
                </div>
            ),
        },
        {
            key: 'members',
            header: 'A\'zolar',
            render: (family: Family) => (
                <div className="flex items-center">
                    <Users className="w-4 h-4 text-slate-400 mr-2" />
                    <span>{family.members_count}</span>
                </div>
            ),
        },
        {
            key: 'income_level',
            header: 'Daromad',
            render: (family: Family) => {
                const variants: Record<string, 'danger' | 'warning' | 'info' | 'success' | 'default'> = {
                    'none': 'danger',
                    'very_low': 'danger',
                    'low': 'warning',
                    'medium': 'info',
                    'above_medium': 'success',
                };
                return <StatusBadge status={family.income_level_display} variant={variants[family.income_level]} />;
            },
        },
        {
            key: 'is_verified',
            header: 'Holat',
            render: (family: Family) => (
                <StatusBadge
                    status={family.is_verified ? 'Tasdiqlangan' : 'Tekshirilmagan'}
                    variant={family.is_verified ? 'success' : 'warning'}
                />
            ),
        },
        {
            key: 'actions',
            header: 'Amallar',
            render: (family: Family) => (
                <div className="flex items-center gap-2">
                    <Link
                        href={`/dashboard/families/${family.id}`}
                        className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                        title="Ko'rish"
                    >
                        <Eye className="w-4 h-4" />
                    </Link>
                    <Link
                        href={`/dashboard/families/${family.id}/edit`}
                        className="p-2 rounded-lg hover:bg-yellow-50 text-yellow-600 transition-colors"
                        title="Tahrirlash"
                    >
                        <Edit className="w-4 h-4" />
                    </Link>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Oilalar</h1>
                    <p className="text-slate-500 mt-1">Ijtimoiy yordamga muhtoj oilalar reyestri</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="btn btn-primary"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Yangi oila
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="glass-card rounded-xl p-4">
                    <div className="text-2xl font-bold text-slate-800">{totalCount}</div>
                    <div className="text-sm text-slate-500">Jami oilalar</div>
                </div>
                <div className="glass-card rounded-xl p-4">
                    <div className="text-2xl font-bold text-green-600">
                        {families.filter(f => f.is_verified).length}
                    </div>
                    <div className="text-sm text-slate-500">Tasdiqlangan</div>
                </div>
                <div className="glass-card rounded-xl p-4">
                    <div className="text-2xl font-bold text-yellow-600">
                        {families.filter(f => !f.is_verified).length}
                    </div>
                    <div className="text-sm text-slate-500">Tekshirilmagan</div>
                </div>
                <div className="glass-card rounded-xl p-4">
                    <div className="text-2xl font-bold text-red-600">
                        {families.filter(f => f.income_level === 'none' || f.income_level === 'very_low').length}
                    </div>
                    <div className="text-sm text-slate-500">Kritik holat</div>
                </div>
            </div>

            {/* Table */}
            <DataTable
                columns={columns}
                data={families}
                loading={loading}
                emptyMessage="Oilalar topilmadi"
                page={page}
                totalPages={totalPages}
                totalCount={totalCount}
                onPageChange={setPage}
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Oila boshlig'i yoki manzil bo'yicha qidirish..."
            />

            {/* Create Modal */}
            <CreateFamilyModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSuccess={() => {
                    setShowCreateModal(false);
                    fetchFamilies();
                }}
            />
        </div>
    );
}

// Create Family Modal
function CreateFamilyModal({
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
        head_full_name: '',
        head_phone: '',
        head_pinfl: '',
        address: '',
        members_count: 1,
        children_count: 0,
        disabled_count: 0,
        income_level: 'low',
        housing_type: 'rented',
        is_single_parent: false,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await familiesApi.create(formData);
            onSuccess();
            // Reset form
            setFormData({
                head_full_name: '',
                head_phone: '',
                head_pinfl: '',
                address: '',
                members_count: 1,
                children_count: 0,
                disabled_count: 0,
                income_level: 'low',
                housing_type: 'rented',
                is_single_parent: false,
            });
        } catch (error) {
            console.error('Create family error:', error);
            alert('Xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Yangi oila qo'shish" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Oila boshlig'i (F.I.O)
                        </label>
                        <input
                            type="text"
                            value={formData.head_full_name}
                            onChange={(e) => setFormData({ ...formData, head_full_name: e.target.value })}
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
                            value={formData.head_phone}
                            onChange={(e) => setFormData({ ...formData, head_phone: e.target.value })}
                            className="input"
                            placeholder="+998901234567"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            PINFL (ixtiyoriy)
                        </label>
                        <input
                            type="text"
                            value={formData.head_pinfl}
                            onChange={(e) => setFormData({ ...formData, head_pinfl: e.target.value })}
                            className="input"
                            placeholder="14 raqamli PINFL"
                        />
                    </div>

                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Manzil
                        </label>
                        <input
                            type="text"
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            className="input"
                            placeholder="To'liq manzil"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            A'zolar soni
                        </label>
                        <input
                            type="number"
                            min="1"
                            value={formData.members_count}
                            onChange={(e) => setFormData({ ...formData, members_count: parseInt(e.target.value) })}
                            className="input"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Bolalar soni
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={formData.children_count}
                            onChange={(e) => setFormData({ ...formData, children_count: parseInt(e.target.value) })}
                            className="input"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Nogironlar soni
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={formData.disabled_count}
                            onChange={(e) => setFormData({ ...formData, disabled_count: parseInt(e.target.value) })}
                            className="input"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Daromad darajasi
                        </label>
                        <select
                            value={formData.income_level}
                            onChange={(e) => setFormData({ ...formData, income_level: e.target.value })}
                            className="input"
                        >
                            <option value="none">Daromad yo'q</option>
                            <option value="very_low">Juda past</option>
                            <option value="low">Past</option>
                            <option value="medium">O'rtacha</option>
                            <option value="above_medium">Yuqori</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Uy turi
                        </label>
                        <select
                            value={formData.housing_type}
                            onChange={(e) => setFormData({ ...formData, housing_type: e.target.value })}
                            className="input"
                        >
                            <option value="own">O'z uyi</option>
                            <option value="rented">Ijaraga olingan</option>
                            <option value="shared">Qarindoshlari bilan</option>
                            <option value="homeless">Uysiz</option>
                        </select>
                    </div>

                    <div className="col-span-2">
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={formData.is_single_parent}
                                onChange={(e) => setFormData({ ...formData, is_single_parent: e.target.checked })}
                                className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                            />
                            <span className="ml-2 text-sm text-slate-700">Yagona ota/ona</span>
                        </label>
                    </div>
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
                        {loading ? 'Saqlanmoqda...' : 'Saqlash'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

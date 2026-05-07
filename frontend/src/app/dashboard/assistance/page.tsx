'use client';

import { useEffect, useState, useCallback } from 'react';
import { assistanceApi, familiesApi } from '@/lib/api';
import DataTable, { StatusBadge } from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import { Gift, Plus, Package, DollarSign, CheckCircle } from 'lucide-react';
import clsx from 'clsx';

interface AssistanceType {
    id: number;
    name: string;
    category: string;
    category_display: string;
    is_active: boolean;
}

interface AssistanceRecord {
    id: number;
    family_name: string;
    assistance_type_name: string;
    status: string;
    status_display: string;
    amount?: number;
    created_at: string;
}

export default function AssistancePage() {
    const [records, setRecords] = useState<AssistanceRecord[]>([]);
    const [types, setTypes] = useState<AssistanceType[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [showCreateModal, setShowCreateModal] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [recordsData, typesData] = await Promise.all([
                assistanceApi.getRecords({ page, page_size: 20 }),
                assistanceApi.getTypes(),
            ]);
            setRecords(recordsData.results || []);
            setTotalCount(recordsData.count || 0);
            setTypes(typesData.results || typesData || []);
        } catch (error) {
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const columns = [
        { key: 'family_name', header: 'Oila', render: (r: AssistanceRecord) => <span className="font-medium">{r.family_name}</span> },
        { key: 'assistance_type_name', header: 'Turi', render: (r: AssistanceRecord) => <span>{r.assistance_type_name}</span> },
        { key: 'amount', header: 'Miqdor', render: (r: AssistanceRecord) => <span>{r.amount ? `${r.amount.toLocaleString()} so'm` : '-'}</span> },
        { key: 'status', header: 'Holat', render: (r: AssistanceRecord) => <StatusBadge status={r.status_display} variant={r.status === 'delivered' ? 'success' : 'warning'} /> },
        { key: 'created_at', header: 'Sana', render: (r: AssistanceRecord) => <span>{new Date(r.created_at).toLocaleDateString('uz-UZ')}</span> },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Yordam</h1>
                    <p className="text-slate-500">Yordam turlari va yetkazilgan yordamlar</p>
                </div>
                <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
                    <Plus className="w-4 h-4 mr-2" /> Yordam biriktirish
                </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="glass-card rounded-xl p-4">
                    <Package className="w-6 h-6 text-blue-600 mb-2" />
                    <div className="text-2xl font-bold">{totalCount}</div>
                    <div className="text-sm text-slate-500">Jami yordamlar</div>
                </div>
                <div className="glass-card rounded-xl p-4">
                    <CheckCircle className="w-6 h-6 text-green-600 mb-2" />
                    <div className="text-2xl font-bold">{records.filter(r => r.status === 'delivered').length}</div>
                    <div className="text-sm text-slate-500">Yetkazilgan</div>
                </div>
                <div className="glass-card rounded-xl p-4">
                    <DollarSign className="w-6 h-6 text-purple-600 mb-2" />
                    <div className="text-2xl font-bold">{(records.reduce((s, r) => s + (r.amount || 0), 0) / 1000000).toFixed(1)}M</div>
                    <div className="text-sm text-slate-500">Umumiy summa</div>
                </div>
                <div className="glass-card rounded-xl p-4">
                    <Gift className="w-6 h-6 text-yellow-600 mb-2" />
                    <div className="text-2xl font-bold">{types.length}</div>
                    <div className="text-sm text-slate-500">Yordam turlari</div>
                </div>
            </div>

            <DataTable columns={columns} data={records} loading={loading} emptyMessage="Yordamlar topilmadi" page={page} totalPages={Math.ceil(totalCount / 20)} totalCount={totalCount} onPageChange={setPage} />

            <CreateModal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} onSuccess={() => { setShowCreateModal(false); fetchData(); }} types={types} />
        </div>
    );
}

function CreateModal({ isOpen, onClose, onSuccess, types }: { isOpen: boolean; onClose: () => void; onSuccess: () => void; types: AssistanceType[] }) {
    const [loading, setLoading] = useState(false);
    const [families, setFamilies] = useState<any[]>([]);
    const [formData, setFormData] = useState({ family: 0, assistance_type: 0, amount: '' });

    useEffect(() => {
        if (isOpen) familiesApi.getAll({ page_size: 50 }).then(d => setFamilies(d.results || [])).catch(() => { });
    }, [isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.family || !formData.assistance_type) return;
        setLoading(true);
        try {
            await assistanceApi.createRecord({ ...formData, amount: formData.amount ? parseInt(formData.amount) : null });
            onSuccess();
        } catch { alert('Xatolik'); } finally { setLoading(false); }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Yordam biriktirish" size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Oila</label>
                    <select value={formData.family} onChange={e => setFormData({ ...formData, family: +e.target.value })} className="input" required>
                        <option value="">Tanlang</option>
                        {families.map(f => <option key={f.id} value={f.id}>{f.head_full_name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Turi</label>
                    <select value={formData.assistance_type} onChange={e => setFormData({ ...formData, assistance_type: +e.target.value })} className="input" required>
                        <option value="">Tanlang</option>
                        {types.filter(t => t.is_active).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Miqdor</label>
                    <input type="number" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} className="input" />
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <button type="button" onClick={onClose} className="btn border" disabled={loading}>Bekor</button>
                    <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? '...' : 'Saqlash'}</button>
                </div>
            </form>
        </Modal>
    );
}

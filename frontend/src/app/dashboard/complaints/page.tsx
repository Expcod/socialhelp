'use client';

import { useEffect, useState, useCallback } from 'react';
import { complaintsApi } from '@/lib/api';
import { useAuthStore } from '@/lib/auth';
import DataTable, { StatusBadge } from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import { MessageSquare, Plus, Send, Eye, AlertCircle, CheckCircle } from 'lucide-react';

interface Complaint {
    id: number;
    reference_number: string;
    complainant_name: string;
    category: string;
    category_display: string;
    subject: string;
    status: string;
    status_display: string;
    created_at: string;
}

const statusVariants: Record<string, 'warning' | 'info' | 'success' | 'danger' | 'default'> = {
    'new': 'warning',
    'in_review': 'info',
    'responded': 'info',
    'resolved': 'success',
    'rejected': 'danger',
};

export default function ComplaintsPage() {
    const { user } = useAuthStore();
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [search, setSearch] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
    const [responseMessage, setResponseMessage] = useState('');
    const [responding, setResponding] = useState(false);

    const fetchComplaints = useCallback(async () => {
        setLoading(true);
        try {
            const response = await complaintsApi.getAll({ page, page_size: 20, search });
            setComplaints(response.results || []);
            setTotalCount(response.count || 0);
        } catch (error) {
            console.error('Complaints fetch error:', error);
        } finally {
            setLoading(false);
        }
    }, [page, search]);

    useEffect(() => { fetchComplaints(); }, [fetchComplaints]);

    const handleRespond = async () => {
        if (!selectedComplaint || !responseMessage) return;
        setResponding(true);
        try {
            await complaintsApi.respond(selectedComplaint.id, responseMessage);
            setSelectedComplaint(null);
            setResponseMessage('');
            fetchComplaints();
        } catch (error) {
            alert('Xatolik yuz berdi');
        } finally {
            setResponding(false);
        }
    };

    const handleResolve = async (id: number) => {
        try {
            await complaintsApi.resolve(id);
            fetchComplaints();
        } catch { alert('Xatolik'); }
    };

    const columns = [
        { key: 'reference_number', header: '№', render: (c: Complaint) => <span className="font-medium">{c.reference_number}</span> },
        { key: 'complainant_name', header: 'Shikoyatchi', render: (c: Complaint) => <span>{c.complainant_name}</span> },
        { key: 'category', header: 'Kategoriya', render: (c: Complaint) => <span>{c.category_display}</span> },
        { key: 'subject', header: 'Mavzu', render: (c: Complaint) => <span className="max-w-xs truncate">{c.subject}</span> },
        { key: 'status', header: 'Holat', render: (c: Complaint) => <StatusBadge status={c.status_display} variant={statusVariants[c.status]} /> },
        { key: 'created_at', header: 'Sana', render: (c: Complaint) => <span>{new Date(c.created_at).toLocaleDateString('uz-UZ')}</span> },
        {
            key: 'actions', header: 'Amallar', render: (c: Complaint) => (
                <div className="flex gap-1">
                    <button onClick={() => setSelectedComplaint(c)} className="p-2 rounded hover:bg-blue-50 text-blue-600"><Eye className="w-4 h-4" /></button>
                    {c.status !== 'resolved' && c.status !== 'rejected' && user?.role !== 'citizen' && (
                        <button onClick={() => handleResolve(c.id)} className="p-2 rounded hover:bg-green-50 text-green-600"><CheckCircle className="w-4 h-4" /></button>
                    )}
                </div>
            )
        },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Shikoyatlar</h1>
                    <p className="text-slate-500">Fuqarolar shikoyatlari boshqaruvi</p>
                </div>
                <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
                    <Plus className="w-4 h-4 mr-2" /> Shikoyat yaratish
                </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="glass-card rounded-xl p-4">
                    <MessageSquare className="w-6 h-6 text-blue-600 mb-2" />
                    <div className="text-2xl font-bold">{totalCount}</div>
                    <div className="text-sm text-slate-500">Jami</div>
                </div>
                <div className="glass-card rounded-xl p-4">
                    <AlertCircle className="w-6 h-6 text-yellow-600 mb-2" />
                    <div className="text-2xl font-bold">{complaints.filter(c => c.status === 'new').length}</div>
                    <div className="text-sm text-slate-500">Yangi</div>
                </div>
                <div className="glass-card rounded-xl p-4">
                    <Send className="w-6 h-6 text-purple-600 mb-2" />
                    <div className="text-2xl font-bold">{complaints.filter(c => c.status === 'in_review').length}</div>
                    <div className="text-sm text-slate-500">Ko'rilmoqda</div>
                </div>
                <div className="glass-card rounded-xl p-4">
                    <CheckCircle className="w-6 h-6 text-green-600 mb-2" />
                    <div className="text-2xl font-bold">{complaints.filter(c => c.status === 'resolved').length}</div>
                    <div className="text-sm text-slate-500">Hal qilingan</div>
                </div>
            </div>

            <DataTable columns={columns} data={complaints} loading={loading} page={page} totalPages={Math.ceil(totalCount / 20)} totalCount={totalCount} onPageChange={setPage} searchValue={search} onSearchChange={setSearch} searchPlaceholder="Qidirish..." emptyMessage="Shikoyatlar topilmadi" />

            <CreateComplaintModal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} onSuccess={() => { setShowCreateModal(false); fetchComplaints(); }} />

            {/* Respond Modal */}
            <Modal isOpen={!!selectedComplaint} onClose={() => setSelectedComplaint(null)} title={`Shikoyat #${selectedComplaint?.reference_number}`} size="md">
                {selectedComplaint && (
                    <div className="space-y-4">
                        <div className="bg-slate-50 p-4 rounded-lg">
                            <p className="text-sm text-slate-500">Shikoyatchi: {selectedComplaint.complainant_name}</p>
                            <p className="text-sm text-slate-500">Kategoriya: {selectedComplaint.category_display}</p>
                            <p className="font-medium mt-2">{selectedComplaint.subject}</p>
                        </div>
                        {user?.role !== 'citizen' && selectedComplaint.status !== 'resolved' && (
                            <div>
                                <label className="block text-sm font-medium mb-1">Javob</label>
                                <textarea value={responseMessage} onChange={e => setResponseMessage(e.target.value)} className="input min-h-[100px]" placeholder="Javobingizni yozing..." />
                                <div className="flex justify-end gap-3 mt-4">
                                    <button onClick={() => setSelectedComplaint(null)} className="btn border">Yopish</button>
                                    <button onClick={handleRespond} className="btn btn-primary" disabled={responding || !responseMessage}>
                                        {responding ? '...' : 'Javob yuborish'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
}

function CreateComplaintModal({ isOpen, onClose, onSuccess }: { isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ complainant_name: '', category: 'service', subject: '', description: '' });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await complaintsApi.create(formData);
            onSuccess();
            setFormData({ complainant_name: '', category: 'service', subject: '', description: '' });
        } catch { alert('Xatolik'); } finally { setLoading(false); }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Shikoyat yaratish" size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Ismingiz</label>
                    <input type="text" value={formData.complainant_name} onChange={e => setFormData({ ...formData, complainant_name: e.target.value })} className="input" required />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Kategoriya</label>
                    <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="input">
                        <option value="service">Xizmat sifati</option>
                        <option value="delay">Kechikish</option>
                        <option value="corruption">Korruptsiya</option>
                        <option value="other">Boshqa</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Mavzu</label>
                    <input type="text" value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} className="input" required />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Batafsil</label>
                    <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="input min-h-[100px]" />
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <button type="button" onClick={onClose} className="btn border" disabled={loading}>Bekor</button>
                    <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? '...' : 'Yuborish'}</button>
                </div>
            </form>
        </Modal>
    );
}

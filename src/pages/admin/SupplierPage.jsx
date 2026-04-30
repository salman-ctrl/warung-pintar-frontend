import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    Truck, Search, Plus, MapPin, Star, ChevronRight,
    X, Edit2, Trash2, Phone, Briefcase, Award,
    Sparkles, Loader2, ExternalLink, ShieldCheck,
    MoreVertical, Filter, CheckCircle2
} from 'lucide-react';

/**
 * SupplierPage - WP-Enterprise Edition (National Competition Quality)
 * Optimasi: Proporsi layout yang seimbang, professional whitespace, dan clean glassmorphism.
 */
const SupplierPage = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        nama: '',
        kontak: '',
        kota: 'Padang',
        alamat: ''
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await api.get('/suppliers');
            setSuppliers(res.data.data || []);
        } catch (err) {
            console.error("Fetch Error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (editingId) {
                await api.patch(`/suppliers/${editingId}`, formData);
            } else {
                await api.post('/suppliers', formData);
            }
            setIsModalOpen(false);
            resetForm();
            fetchData();
        } catch (err) {
            console.error("Submit error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (vendor) => {
        setEditingId(vendor.id);
        setFormData({
            nama: vendor.nama,
            kontak: vendor.kontak || '',
            kota: vendor.kota || 'Padang',
            alamat: vendor.alamat || ''
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Hentikan kerjasama dengan vendor ini?")) return;
        try {
            await api.delete(`/suppliers/${id}`);
            fetchData();
        } catch (err) {
            console.error("Delete error");
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({ nama: '', kontak: '', kota: 'Padang', alamat: '' });
    };

    if (loading) return (
        <div className="h-full flex flex-col items-center justify-center py-40 gap-4">
            <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Memuat Basis Data Vendor...</p>
        </div>
    );

    return (
        <>
            <style>{`
                .glass-card {
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 1);
                }
                .anim-up { animation: slideUp 0.4s ease-out both; }
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(12px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>

            <div className="space-y-6 anim-up pb-10">

                {/* ── HEADER SECTION ── */}
                <div className="glass-card rounded-3xl p-8 shadow-sm">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
                                    <Truck size={16} className="text-white" />
                                </div>
                                <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Supply Chain Hub</span>
                            </div>
                            <h1 className="text-2xl font-bold text-slate-800 leading-tight">Manajemen Vendor</h1>
                            <p className="text-sm text-slate-400 mt-1 font-medium">Hubungkan warung dengan supplier terbaik di Indonesia.</p>
                        </div>

                        <div className="flex gap-3 w-full md:w-auto">
                            <div className="relative flex-1 md:w-64">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                <input
                                    type="text"
                                    placeholder="Cari vendor..."
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 pl-10 pr-4 text-sm focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                            <button
                                onClick={() => { resetForm(); setIsModalOpen(true); }}
                                className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl hover:bg-orange-500 transition-all flex items-center gap-3 active:scale-95"
                            >
                                <Plus size={18} strokeWidth={2.5} /> Onboard Vendor
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── QUICK STATS ── */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Vendor', val: suppliers.length, icon: Briefcase, color: 'text-blue-500', bg: 'bg-blue-50' },
                        { label: 'Rating Rata-rata', val: '4.8', icon: Star, color: 'text-orange-500', bg: 'bg-orange-50' },
                        { label: 'Cakupan Kota', val: '12', icon: MapPin, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                        { label: 'Sistem Aktif', val: '100%', icon: ShieldCheck, color: 'text-indigo-500', bg: 'bg-indigo-50' },
                    ].map((s, i) => (
                        <div key={i} className="glass-card rounded-2xl p-5 shadow-sm flex items-center gap-4">
                            <div className={`w-10 h-10 ${s.bg} ${s.color} rounded-xl flex items-center justify-center shrink-0`}>
                                <s.icon size={18} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
                                <p className="text-xl font-bold text-slate-800 leading-none mt-1">{s.val}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── SUPPLIER GRID ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {suppliers.filter(s => s.nama.toLowerCase().includes(search.toLowerCase())).map((vendor) => (
                        <div key={vendor.id} className="glass-card rounded-3xl p-6 shadow-sm hover:shadow-md transition-all group relative border-b-4 border-b-transparent hover:border-b-orange-500">
                            <div className="flex justify-between items-start mb-6">
                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-orange-500 font-black italic text-xl border border-slate-100 group-hover:bg-orange-500 group-hover:text-white transition-all shadow-inner">
                                    {vendor.nama[0]}
                                </div>
                                <div className="flex gap-1">
                                    <button onClick={() => handleEdit(vendor)} className="p-2 text-slate-300 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all"><Edit2 size={16} /></button>
                                    <button onClick={() => handleDelete(vendor.id)} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"><Trash2 size={16} /></button>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <h4 className="text-lg font-bold text-slate-800 truncate">{vendor.nama}</h4>
                                    <div className="flex items-center gap-1.5 mt-1">
                                        <MapPin size={12} className="text-orange-500" />
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{vendor.kota}</span>
                                    </div>
                                </div>

                                <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-3">
                                    <div className="flex items-center justify-between text-[11px] font-bold">
                                        <div className="flex items-center gap-2 text-slate-400">
                                            <Phone size={14} />
                                            <span>Kontak</span>
                                        </div>
                                        <span className="text-slate-700">{vendor.kontak || '-'}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-[11px] font-bold">
                                        <div className="flex items-center gap-2 text-slate-400">
                                            <Award size={14} />
                                            <span>Rating</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-orange-500">
                                            <Star size={12} className="fill-current" />
                                            <span>4.9</span>
                                        </div>
                                    </div>
                                </div>

                                <button className="w-full bg-slate-900 text-white py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-orange-600 transition-all shadow-lg active:scale-95 group-hover:translate-y-[-2px]">
                                    Digital Contract <ExternalLink size={14} />
                                </button>
                            </div>
                        </div>
                    ))}

                    {/* EMPTY STATE */}
                    {suppliers.length === 0 && (
                        <div className="col-span-full py-20 text-center">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                                <Truck size={32} className="text-slate-200" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">Belum ada vendor terdaftar</h3>
                            <p className="text-sm text-slate-400">Mulailah dengan menambahkan partner supplier baru.</p>
                        </div>
                    )}
                </div>

                {/* ── MODAL ONBOARDING ── */}
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
                        <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden anim-up">
                            <div className="p-6 bg-slate-900 text-white flex justify-between items-center border-b border-white/10">
                                <div>
                                    <h2 className="text-lg font-bold uppercase tracking-tight italic">
                                        {editingId ? 'Update Partner' : 'New Vendor Onboarding'}
                                    </h2>
                                    <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mt-0.5">Supply Chain Intelligence</p>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center hover:bg-white/20 transition-all"><X size={20} /></button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Vendor / Company Name</label>
                                    <input
                                        className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3.5 px-5 text-sm font-bold focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                                        placeholder="Contoh: PD. Berkah Unggas"
                                        value={formData.nama}
                                        onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone / WhatsApp</label>
                                        <input
                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3.5 px-5 text-sm font-bold focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                                            placeholder="0812..."
                                            value={formData.kontak}
                                            onChange={(e) => setFormData({ ...formData, kontak: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Location (City)</label>
                                        <input
                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3.5 px-5 text-sm font-bold focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                                            placeholder="Padang"
                                            value={formData.kota}
                                            onChange={(e) => setFormData({ ...formData, kota: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Office Address</label>
                                    <textarea
                                        className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3.5 px-5 text-sm font-bold focus:ring-2 focus:ring-orange-500/20 outline-none transition-all h-24 resize-none"
                                        placeholder="Alamat lengkap..."
                                        value={formData.alamat}
                                        onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                                    />
                                </div>

                                <button
                                    disabled={isSubmitting}
                                    type="submit"
                                    className="w-full bg-orange-500 text-white py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.3em] shadow-lg shadow-orange-500/30 hover:bg-orange-600 transition-all active:scale-95 mt-4 flex items-center justify-center gap-2"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : (editingId ? 'Confirm Changes' : 'Activate Supply Line')}
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default SupplierPage;
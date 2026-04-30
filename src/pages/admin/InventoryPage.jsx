import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    Package, Search, Plus, Edit2, Trash2, X,
    CheckCircle2, AlertCircle, Loader2, TrendingDown,
    TrendingUp, ArrowUpDown, ChevronDown, History,
    Filter, RefreshCw, ArrowUp, ArrowDown, Boxes
} from 'lucide-react';

/**
 * InventoryPage — Real-Time Inventory Intelligence + Log Mutasi
 * Glassmorphism style — konsisten dengan ProductPage.
 */

const TIPE_COLORS = {
    keluar_penjualan: { bg: 'bg-red-50', text: 'text-red-500', border: 'border-red-100', icon: ArrowDown, label: 'Keluar - POS' },
    masuk_restok: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', icon: ArrowUp, label: 'Masuk - Restok' },
    penyesuaian_plus: { bg: 'bg-blue-50', text: 'text-blue-500', border: 'border-blue-100', icon: TrendingUp, label: 'Penyesuaian (+)' },
    penyesuaian_minus: { bg: 'bg-orange-50', text: 'text-orange-500', border: 'border-orange-100', icon: TrendingDown, label: 'Penyesuaian (-)' },
};

const InventoryPage = () => {
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('semua');

    // Modal Tambah/Edit Bahan
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [toast, setToast] = useState(null);
    const [formData, setFormData] = useState({
        nama: '', stok_saat_ini: '', stok_minimum: '', satuan: ''
    });

    // Modal Log Mutasi
    const [isLogOpen, setIsLogOpen] = useState(false);
    const [logData, setLogData] = useState([]);
    const [logLoading, setLogLoading] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    // Modal Adjust Stok
    const [isAdjustOpen, setIsAdjustOpen] = useState(false);
    const [adjustData, setAdjustData] = useState({ jumlah: '', tipe: 'masuk_restok', keterangan: '' });
    const [adjustItem, setAdjustItem] = useState(null);

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const fetchInventory = async () => {
        setLoading(true);
        try {
            const res = await api.get('/inventory');
            setInventory(res.data.data || []);
        } catch {
            showToast('Gagal memuat inventori', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchInventory(); }, []);

    const handleOpenLog = async (item) => {
        setSelectedItem(item);
        setIsLogOpen(true);
        setLogLoading(true);
        try {
            const res = await api.get(`/inventory/logs/${item.id}`);
            setLogData(res.data.data || []);
        } catch {
            showToast('Gagal memuat log mutasi', 'error');
        } finally {
            setLogLoading(false);
        }
    };

    const handleAdjust = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/inventory/adjust', {
                bahan_baku_id: adjustItem.id,
                jumlah: adjustData.jumlah,
                tipe: adjustData.tipe,
                keterangan: adjustData.keterangan
            });
            showToast('Stok berhasil disesuaikan');
            setIsAdjustOpen(false);
            fetchInventory();
        } catch (err) {
            showToast(err.response?.data?.message || 'Gagal menyesuaikan stok', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({ nama: '', stok_saat_ini: '', stok_minimum: '', satuan: '' });
    };

    const filtered = inventory
        .filter(item => item.nama?.toLowerCase().includes(search.toLowerCase()))
        .filter(item => filterStatus === 'semua' || item.status === filterStatus);

    const statsAman = inventory.filter(i => i.status === 'AMAN').length;
    const statsKritis = inventory.filter(i => i.status === 'KRITIS').length;
    const statsTotal = inventory.length;

    if (loading) return (
        <div className="h-full flex flex-col items-center justify-center py-40 gap-4">
            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-slate-400">Memuat inventori...</p>
        </div>
    );

    return (
        <>
            <style>{`
                .glass-card {
                    background: rgba(255,255,255,0.75);
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    border: 1px solid rgba(255,255,255,0.9);
                }
                .glass-modal-overlay {
                    background: rgba(15,23,42,0.45);
                    backdrop-filter: blur(16px);
                    -webkit-backdrop-filter: blur(16px);
                }
                @keyframes slideUp {
                    from { opacity:0; transform:translateY(16px); }
                    to   { opacity:1; transform:translateY(0); }
                }
                .anim-up { animation: slideUp .35s ease both; }
                @keyframes toastIn {
                    from { opacity:0; transform:translateY(16px) scale(.96); }
                    to   { opacity:1; transform:translateY(0) scale(1); }
                }
                .toast-anim { animation: toastIn .3s ease both; }
                .stock-bar { transition: width 0.6s cubic-bezier(.4,0,.2,1); }
            `}</style>

            <div className="space-y-6 anim-up">

                {/* ── HEADER ── */}
                <div className="glass-card rounded-3xl p-8 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center shadow-md shadow-orange-500/30">
                                    <Boxes size={16} className="text-white" />
                                </div>
                                <span className="text-xs font-semibold text-orange-500 uppercase tracking-widest">Real-Time Intelligence</span>
                            </div>
                            <h1 className="text-2xl font-bold text-slate-800 leading-tight">Manajemen Inventori</h1>
                            <p className="text-sm text-slate-400 mt-0.5">{statsTotal} bahan baku — pantau stok & log mutasi secara real-time</p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={fetchInventory}
                                className="flex items-center gap-2 bg-white border border-slate-200 text-slate-500 hover:text-orange-500 hover:border-orange-200 px-4 py-3 rounded-2xl text-sm font-semibold shadow-sm transition-all active:scale-95"
                            >
                                <RefreshCw size={16} />
                                Refresh
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── STATS ── */}
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: 'Total Bahan', val: statsTotal, icon: Package, color: 'text-slate-600', bg: 'bg-slate-100' },
                        { label: 'Stok Aman', val: statsAman, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                        { label: 'Stok Kritis', val: statsKritis, icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50' },
                    ].map((s, i) => (
                        <div key={i} className="glass-card rounded-2xl p-5 shadow-sm flex items-center gap-4">
                            <div className={`w-11 h-11 ${s.bg} ${s.color} rounded-xl flex items-center justify-center shrink-0`}>
                                <s.icon size={22} />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400 font-medium">{s.label}</p>
                                <p className="text-2xl font-bold text-slate-800 leading-tight">{s.val}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── TABLE CARD ── */}
                <div className="glass-card rounded-3xl shadow-sm overflow-hidden">
                    {/* Toolbar */}
                    <div className="px-6 py-4 border-b border-slate-100/80 flex items-center gap-3 flex-wrap">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                            <input
                                type="text"
                                placeholder="Cari bahan baku..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-300 transition-all"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            {['semua', 'AMAN', 'KRITIS'].map(f => (
                                <button
                                    key={f}
                                    onClick={() => setFilterStatus(f)}
                                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filterStatus === f
                                        ? 'bg-orange-500 text-white shadow-sm'
                                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                        }`}
                                >
                                    {f === 'semua' ? 'Semua' : f === 'AMAN' ? '✓ Aman' : '⚠ Kritis'}
                                </button>
                            ))}
                        </div>
                        <span className="text-xs text-slate-400 font-medium ml-auto">{filtered.length} bahan</span>
                    </div>

                    {/* Table */}
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/60 border-b border-slate-100/80">
                                <th className="px-6 py-4">Nama Bahan</th>
                                <th className="px-4 py-4">Stok Saat Ini</th>
                                <th className="px-4 py-4 w-48">Level Stok</th>
                                <th className="px-4 py-4">Min. Stok</th>
                                <th className="px-4 py-4 text-center">Status</th>
                                <th className="px-6 py-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-16 text-slate-300">
                                        <Boxes size={40} className="mx-auto mb-3 opacity-40" />
                                        <p className="text-sm font-medium">Tidak ada data bahan baku</p>
                                    </td>
                                </tr>
                            ) : filtered.map((item) => {
                                const pct = Math.min(100, Math.max(0, (Number(item.stok_saat_ini) / Math.max(Number(item.stok_minimum) * 3, 1)) * 100));
                                const isKritis = item.status === 'KRITIS';
                                return (
                                    <tr key={item.id} className="hover:bg-orange-50/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-slate-800 text-sm">{item.nama}</p>
                                            <p className="text-xs text-slate-400 mt-0.5 font-mono">#{item.id?.substring(0, 8)}</p>
                                        </td>
                                        <td className="px-4 py-4">
                                            <p className={`font-bold text-sm ${isKritis ? 'text-red-500' : 'text-slate-800'}`}>
                                                {Number(item.stok_saat_ini).toLocaleString('id-ID')}
                                                <span className="text-xs font-medium text-slate-400 ml-1">{item.satuan}</span>
                                            </p>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                                <div
                                                    className={`h-2 rounded-full stock-bar ${isKritis ? 'bg-red-400' : pct > 60 ? 'bg-emerald-400' : 'bg-orange-400'}`}
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                            <p className="text-[10px] text-slate-400 mt-1 font-medium">{Math.round(pct)}% kapasitas</p>
                                        </td>
                                        <td className="px-4 py-4">
                                            <p className="text-sm text-slate-500 font-medium">
                                                {Number(item.stok_minimum).toLocaleString('id-ID')}
                                                <span className="text-xs ml-1">{item.satuan}</span>
                                            </p>
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${isKritis
                                                ? 'bg-red-50 text-red-500 border border-red-100'
                                                : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                                }`}>
                                                {isKritis ? 'Kritis' : 'Aman'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => { setAdjustItem(item); setAdjustData({ jumlah: '', tipe: 'masuk_restok', keterangan: '' }); setIsAdjustOpen(true); }}
                                                    className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-orange-500 hover:border-orange-200 rounded-xl shadow-sm transition-all"
                                                    title="Sesuaikan Stok"
                                                >
                                                    <ArrowUpDown size={15} />
                                                </button>
                                                <button
                                                    onClick={() => handleOpenLog(item)}
                                                    className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-blue-500 hover:border-blue-200 rounded-xl shadow-sm transition-all"
                                                    title="Log Mutasi"
                                                >
                                                    <History size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── MODAL ADJUST STOK ── */}
            {isAdjustOpen && adjustItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 glass-modal-overlay">
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
                        <div className="px-7 py-5 border-b border-slate-100 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">Penyesuaian Stok</h2>
                                <p className="text-xs text-slate-400 mt-0.5">{adjustItem.nama} — Stok saat ini: <strong>{adjustItem.stok_saat_ini} {adjustItem.satuan}</strong></p>
                            </div>
                            <button onClick={() => setIsAdjustOpen(false)} className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleAdjust} className="px-7 py-6 space-y-5">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tipe Mutasi</label>
                                <div className="grid grid-cols-2 gap-3">
                                    {[
                                        { val: 'masuk_restok', label: 'Masuk (Restok)', color: 'emerald' },
                                        { val: 'penyesuaian_minus', label: 'Keluar (Manual)', color: 'red' },
                                    ].map(t => (
                                        <button
                                            key={t.val}
                                            type="button"
                                            onClick={() => setAdjustData(a => ({ ...a, tipe: t.val }))}
                                            className={`py-3 px-4 rounded-xl text-sm font-semibold border-2 transition-all ${adjustData.tipe === t.val
                                                ? t.color === 'emerald'
                                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                                                    : 'bg-red-50 border-red-300 text-red-600'
                                                : 'bg-slate-50 border-slate-200 text-slate-400'
                                                }`}
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Jumlah ({adjustItem.satuan})</label>
                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-300 transition-all"
                                    placeholder="Masukkan jumlah..."
                                    value={adjustData.jumlah}
                                    onChange={e => setAdjustData(a => ({ ...a, jumlah: e.target.value }))}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Keterangan</label>
                                <input
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-300 transition-all"
                                    placeholder="Alasan penyesuaian stok..."
                                    value={adjustData.keterangan}
                                    onChange={e => setAdjustData(a => ({ ...a, keterangan: e.target.value }))}
                                />
                            </div>
                            <button
                                disabled={isSubmitting}
                                type="submit"
                                className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white py-3.5 rounded-2xl font-semibold text-sm shadow-lg shadow-orange-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? <><Loader2 className="animate-spin" size={18} />Menyimpan...</> : 'Simpan Penyesuaian'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* ── MODAL LOG MUTASI ── */}
            {isLogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 glass-modal-overlay">
                    <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
                        <div className="px-7 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">Log Mutasi Stok</h2>
                                <p className="text-xs text-slate-400 mt-0.5">{selectedItem?.nama} — 50 mutasi terakhir</p>
                            </div>
                            <button onClick={() => setIsLogOpen(false)} className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="overflow-y-auto flex-1 px-7 py-6">
                            {logLoading ? (
                                <div className="flex flex-col items-center justify-center py-16 gap-3">
                                    <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
                                    <p className="text-sm text-slate-400">Memuat riwayat...</p>
                                </div>
                            ) : logData.length === 0 ? (
                                <div className="text-center py-16 text-slate-300">
                                    <History size={36} className="mx-auto mb-3 opacity-40" />
                                    <p className="text-sm font-medium">Belum ada mutasi tercatat</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {logData.map((log) => {
                                        const cfg = TIPE_COLORS[log.tipe] || TIPE_COLORS['penyesuaian_plus'];
                                        const Icon = cfg.icon;
                                        const isPlus = log.tipe.includes('masuk') || log.tipe.includes('plus');
                                        return (
                                            <div key={log.id} className={`flex items-start gap-4 p-4 rounded-2xl border ${cfg.bg} ${cfg.border}`}>
                                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cfg.text} bg-white shadow-sm`}>
                                                    <Icon size={16} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className={`text-xs font-semibold ${cfg.text}`}>{cfg.label}</span>
                                                        <span className={`text-sm font-bold ${isPlus ? 'text-emerald-600' : 'text-red-500'}`}>
                                                            {isPlus ? '+' : '-'}{log.jumlah}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-slate-500 mt-0.5 truncate">{log.keterangan}</p>
                                                    <div className="flex items-center gap-3 mt-1.5">
                                                        <span className="text-[10px] text-slate-400">
                                                            {log.stok_sebelum} → {log.stok_sesudah}
                                                        </span>
                                                        <span className="text-[10px] text-slate-300">•</span>
                                                        <span className="text-[10px] text-slate-400">
                                                            {new Date(log.created_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ── TOAST ── */}
            {toast && (
                <div className={`fixed bottom-6 right-6 z-[60] toast-anim flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl text-sm font-semibold ${toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-slate-900 text-white'}`}>
                    {toast.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} className="text-emerald-400" />}
                    {toast.msg}
                </div>
            )}
        </>
    );
};

export default InventoryPage;
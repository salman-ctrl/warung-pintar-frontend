
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    History, Search, ChevronDown, AlertCircle,
    CheckCircle2, Loader2, Receipt, TrendingUp,
    ShoppingBag, CreditCard, Banknote, QrCode,
    Eye, X, Package, Calendar, Filter
} from 'lucide-react';

/**
 * TransaksiPage — Sales Journal (Riwayat Transaksi)
 * Glassmorphism style — konsisten dengan ProductPage.
 * Menggunakan endpoint /dashboard/recent & /dashboard/stats
 */

const STATUS_CONFIG = {
    selesai: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', label: 'Selesai' },
    pending: { bg: 'bg-orange-50', text: 'text-orange-500', border: 'border-orange-100', label: 'Pending' },
    batal: { bg: 'bg-red-50', text: 'text-red-500', border: 'border-red-100', label: 'Dibatalkan' },
};

const METODE_CONFIG = {
    tunai: { icon: Banknote, label: 'Tunai', color: 'text-emerald-600' },
    qris: { icon: QrCode, label: 'QRIS', color: 'text-blue-500' },
    transfer: { icon: CreditCard, label: 'Transfer', color: 'text-purple-500' },
};

const TransaksiPage = () => {
    const [transactions, setTransactions] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterMetode, setFilterMetode] = useState('semua');
    const [toast, setToast] = useState(null);

    // Modal Detail
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [selectedTx, setSelectedTx] = useState(null);

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const [recentRes, statsRes] = await Promise.all([
                api.get('/dashboard/recent'),
                api.get('/dashboard/stats'),
            ]);
            // /dashboard/recent returns last 5 — for full journal we use what's available
            setTransactions(recentRes.data.data || []);
            setStats(statsRes.data.data?.summary || null);
        } catch {
            showToast('Gagal memuat data transaksi', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const filtered = transactions
        .filter(tx =>
            tx.nomor_struk?.toLowerCase().includes(search.toLowerCase()) ||
            tx.user?.nama?.toLowerCase().includes(search.toLowerCase())
        )
        .filter(tx => filterMetode === 'semua' || tx.metode_bayar === filterMetode);

    const todayRevenue = transactions
        .filter(tx => {
            const today = new Date();
            const txDate = new Date(tx.created_at);
            return tx.status === 'selesai' &&
                txDate.getDate() === today.getDate() &&
                txDate.getMonth() === today.getMonth();
        })
        .reduce((sum, tx) => sum + Number(tx.total_harga || 0), 0);

    if (loading) return (
        <div className="h-full flex flex-col items-center justify-center py-40 gap-4">
            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-slate-400">Memuat jurnal penjualan...</p>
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
            `}</style>

            <div className="space-y-6 anim-up">

                {/* ── HEADER ── */}
                <div className="glass-card rounded-3xl p-8 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center shadow-md shadow-orange-500/30">
                                    <History size={16} className="text-white" />
                                </div>
                                <span className="text-xs font-semibold text-orange-500 uppercase tracking-widest">Sales Journal</span>
                            </div>
                            <h1 className="text-2xl font-bold text-slate-800 leading-tight">Riwayat Transaksi</h1>
                            <p className="text-sm text-slate-400 mt-0.5">
                                {stats ? `${stats.total_orders.toLocaleString('id-ID')} total transaksi — ` : ''}
                                Audit trail lengkap setiap penjualan POS
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Pendapatan Hari Ini</p>
                            <p className="text-2xl font-bold text-orange-500">
                                Rp {todayRevenue.toLocaleString('id-ID')}
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── STATS ── */}
                <div className="grid grid-cols-3 gap-4">
                    {[
                        {
                            label: 'Total Transaksi',
                            val: stats?.total_orders?.toLocaleString('id-ID') || transactions.length,
                            icon: ShoppingBag,
                            color: 'text-slate-600',
                            bg: 'bg-slate-100'
                        },
                        {
                            label: 'Total Pendapatan',
                            val: `Rp ${(stats?.total_revenue || 0).toLocaleString('id-ID')}`,
                            icon: TrendingUp,
                            color: 'text-emerald-600',
                            bg: 'bg-emerald-50',
                            small: true
                        },
                        {
                            label: 'Menu Aktif',
                            val: stats?.active_menu_count || '-',
                            icon: Package,
                            color: 'text-blue-500',
                            bg: 'bg-blue-50'
                        },
                    ].map((s, i) => (
                        <div key={i} className="glass-card rounded-2xl p-5 shadow-sm flex items-center gap-4">
                            <div className={`w-11 h-11 ${s.bg} ${s.color} rounded-xl flex items-center justify-center shrink-0`}>
                                <s.icon size={22} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs text-slate-400 font-medium">{s.label}</p>
                                <p className={`font-bold text-slate-800 leading-tight truncate ${s.small ? 'text-base' : 'text-2xl'}`}>{s.val}</p>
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
                                placeholder="Cari nomor struk atau kasir..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-300 transition-all"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            {['semua', 'tunai', 'qris'].map(f => (
                                <button
                                    key={f}
                                    onClick={() => setFilterMetode(f)}
                                    className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${filterMetode === f
                                        ? 'bg-orange-500 text-white shadow-sm'
                                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                        }`}
                                >
                                    {f === 'semua' ? 'Semua' : f.toUpperCase()}
                                </button>
                            ))}
                        </div>
                        <span className="text-xs text-slate-400 font-medium ml-auto">{filtered.length} transaksi</span>
                    </div>

                    {/* Table */}
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/60 border-b border-slate-100/80">
                                <th className="px-6 py-4">No. Struk</th>
                                <th className="px-4 py-4">Kasir</th>
                                <th className="px-4 py-4">Metode</th>
                                <th className="px-4 py-4">Total</th>
                                <th className="px-4 py-4 text-center">Status</th>
                                <th className="px-4 py-4">Waktu</th>
                                <th className="px-6 py-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-16 text-slate-300">
                                        <Receipt size={40} className="mx-auto mb-3 opacity-40" />
                                        <p className="text-sm font-medium">Belum ada transaksi tercatat</p>
                                        <p className="text-xs mt-1">Mulai transaksi melalui modul POS</p>
                                    </td>
                                </tr>
                            ) : filtered.map((tx) => {
                                const status = STATUS_CONFIG[tx.status] || STATUS_CONFIG['pending'];
                                const metodeCfg = METODE_CONFIG[tx.metode_bayar] || METODE_CONFIG['tunai'];
                                const MetodeIcon = metodeCfg.icon;
                                return (
                                    <tr key={tx.id} className="hover:bg-orange-50/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <p className="font-mono text-sm font-semibold text-slate-700">{tx.nomor_struk}</p>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-7 h-7 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600 font-black text-xs">
                                                    {tx.user?.nama?.[0] || '?'}
                                                </div>
                                                <span className="text-sm text-slate-700 font-medium">{tx.user?.nama || 'Sistem'}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className={`flex items-center gap-1.5 ${metodeCfg.color}`}>
                                                <MetodeIcon size={14} />
                                                <span className="text-xs font-semibold">{metodeCfg.label}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <p className="font-bold text-slate-800 text-sm">
                                                Rp {Number(tx.total_harga).toLocaleString('id-ID')}
                                            </p>
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold border ${status.bg} ${status.text} ${status.border}`}>
                                                {status.label}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <p className="text-xs text-slate-500 font-medium">
                                                {new Date(tx.created_at).toLocaleString('id-ID', {
                                                    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                                                })}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => { setSelectedTx(tx); setIsDetailOpen(true); }}
                                                    className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-orange-500 hover:border-orange-200 rounded-xl shadow-sm transition-all"
                                                    title="Lihat Detail"
                                                >
                                                    <Eye size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    {transactions.length > 0 && (
                        <div className="px-6 py-4 border-t border-slate-100/80 bg-slate-50/40">
                            <p className="text-xs text-slate-400 text-center">
                                Menampilkan {filtered.length} transaksi terbaru — untuk laporan lengkap, lihat menu <strong>BI Reports</strong>
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* ── MODAL DETAIL ── */}
            {isDetailOpen && selectedTx && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 glass-modal-overlay">
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
                        <div className="px-7 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">Detail Transaksi</h2>
                                <p className="text-xs font-mono text-slate-400 mt-0.5">{selectedTx.nomor_struk}</p>
                            </div>
                            <button onClick={() => setIsDetailOpen(false)} className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="overflow-y-auto flex-1 px-7 py-6 space-y-5">
                            {/* Meta */}
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { label: 'Kasir', val: selectedTx.user?.nama || 'Sistem' },
                                    { label: 'Metode', val: (METODE_CONFIG[selectedTx.metode_bayar] || METODE_CONFIG['tunai']).label },
                                    {
                                        label: 'Waktu', val: new Date(selectedTx.created_at).toLocaleString('id-ID', {
                                            day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                        })
                                    },
                                    {
                                        label: 'Status',
                                        val: (STATUS_CONFIG[selectedTx.status] || STATUS_CONFIG['pending']).label
                                    },
                                ].map((m, i) => (
                                    <div key={i} className={`bg-slate-50 rounded-2xl p-4 ${i === 2 ? 'col-span-2' : ''}`}>
                                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{m.label}</p>
                                        <p className="text-sm font-semibold text-slate-800 mt-0.5">{m.val}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Items */}
                            {selectedTx.transaksi_item?.length > 0 && (
                                <div>
                                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Item Pesanan</p>
                                    <div className="space-y-2">
                                        {selectedTx.transaksi_item.map((item, i) => (
                                            <div key={i} className="flex items-center justify-between py-3 px-4 bg-slate-50 rounded-2xl">
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800">{item.nama_menu}</p>
                                                    <p className="text-xs text-slate-400">{item.qty}x @ Rp {Number(item.harga_saat_ini).toLocaleString('id-ID')}</p>
                                                </div>
                                                <p className="text-sm font-bold text-slate-800">
                                                    Rp {Number(item.subtotal).toLocaleString('id-ID')}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Total */}
                            <div className="bg-orange-50 rounded-2xl p-5 border border-orange-100 flex items-center justify-between">
                                <span className="text-sm font-semibold text-orange-600">Total Pembayaran</span>
                                <span className="text-xl font-bold text-orange-600">
                                    Rp {Number(selectedTx.total_harga).toLocaleString('id-ID')}
                                </span>
                            </div>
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

export default TransaksiPage;
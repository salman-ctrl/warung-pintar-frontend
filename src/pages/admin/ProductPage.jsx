import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    Package, Search, Plus, Edit2, Trash2, X, Camera,
    CheckCircle2, AlertCircle, Upload, Loader2, FlaskConical,
    ChevronDown, Minus
} from 'lucide-react';

/**
 * ProductPage — Master Katalog & BoM Management
 * Glassmorphism style — clean, professional, Nutrisi.AI-inspired.
 * Bug Fix: BoM (Bill of Materials) sekarang real, bukan mock.
 */

const ProductPage = () => {
    const [products, setProducts] = useState([]);
    const [rawMaterials, setRawMaterials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [toast, setToast] = useState(null);

    const [formData, setFormData] = useState({
        nama: '',
        harga: '',
        kategori: '',
        image: null,
    });

    // BoM state: [{ bahan_baku_id, jumlah, satuan }]
    const [bom, setBom] = useState([{ bahan_baku_id: '', jumlah: '', satuan: '' }]);

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const [menuRes, invRes] = await Promise.all([
                api.get('/menu'),
                api.get('/inventory'),
            ]);
            setProducts(menuRes.data.data || []);
            setRawMaterials(invRes.data.data || []);
        } catch {
            showToast('Gagal memuat data', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(f => ({ ...f, image: file }));
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    // BoM helpers
    const addBomRow = () => setBom(b => [...b, { bahan_baku_id: '', jumlah: '', satuan: '' }]);
    const removeBomRow = (i) => setBom(b => b.filter((_, idx) => idx !== i));
    const updateBom = (i, field, val) => {
        setBom(b => b.map((row, idx) => idx === i ? { ...row, [field]: val } : row));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validBom = bom.filter(r => r.bahan_baku_id && r.jumlah);
        if (validBom.length === 0) {
            showToast('Tambahkan minimal 1 bahan baku ke resep', 'error');
            return;
        }

        setIsSubmitting(true);
        try {
            const data = new FormData();
            data.append('nama', formData.nama);
            data.append('harga', formData.harga);
            if (formData.kategori) data.append('kategori', formData.kategori);
            if (formData.image) data.append('image', formData.image);
            data.append('resep', JSON.stringify(validBom));

            if (editingId) {
                await api.patch(`/menu/${editingId}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
                showToast('Menu berhasil diperbarui');
            } else {
                await api.post('/menu', data, { headers: { 'Content-Type': 'multipart/form-data' } });
                showToast('Menu baru berhasil ditambahkan');
            }
            setIsModalOpen(false);
            resetForm();
            fetchData();
        } catch (err) {
            showToast(err.response?.data?.message || 'Terjadi kesalahan', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (item) => {
        setEditingId(item.id);
        setFormData({ nama: item.nama, harga: item.harga, kategori: item.kategori || '', image: null });
        setPreviewUrl(item.foto_url || null);
        // Populate BoM if exists
        const existingBom = item.resep?.length > 0
            ? item.resep.map(r => ({ bahan_baku_id: r.bahan_baku_id, jumlah: r.jumlah, satuan: r.satuan || '' }))
            : [{ bahan_baku_id: '', jumlah: '', satuan: '' }];
        setBom(existingBom);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Hapus menu ini dari katalog?')) return;
        try {
            await api.delete(`/menu/${id}`);
            showToast('Menu berhasil dihapus');
            fetchData();
        } catch {
            showToast('Gagal menghapus menu', 'error');
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setPreviewUrl(null);
        setFormData({ nama: '', harga: '', kategori: '', image: null });
        setBom([{ bahan_baku_id: '', jumlah: '', satuan: '' }]);
    };

    const filtered = products.filter(p => p.nama?.toLowerCase().includes(search.toLowerCase()));
    const statsAman = products.filter(p => p.status !== 'KRITIS').length;
    const statsKritis = products.filter(p => p.status === 'KRITIS').length;

    if (loading) return (
        <div className="h-full flex flex-col items-center justify-center py-40 gap-4">
            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-slate-400">Memuat katalog...</p>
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
                .bom-row { transition: all .2s; }
                .bom-row:hover { background: rgba(249,115,22,.04); }
            `}</style>

            <div className="space-y-6 anim-up">

                {/* ── HEADER ── */}
                <div className="glass-card rounded-3xl p-8 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center shadow-md shadow-orange-500/30">
                                    <Package size={16} className="text-white" />
                                </div>
                                <span className="text-xs font-semibold text-orange-500 uppercase tracking-widest">Master Katalog</span>
                            </div>
                            <h1 className="text-2xl font-bold text-slate-800 leading-tight">Produk & Menu</h1>
                            <p className="text-sm text-slate-400 mt-0.5">{products.length} produk terdaftar — kelola menu beserta resep bahan baku</p>
                        </div>
                        <button
                            onClick={() => { resetForm(); setIsModalOpen(true); }}
                            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-2xl text-sm font-semibold shadow-lg shadow-orange-500/25 transition-all active:scale-95"
                        >
                            <Plus size={18} strokeWidth={2.5} />
                            Tambah Menu
                        </button>
                    </div>
                </div>

                {/* ── STATS ── */}
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: 'Total Menu', val: products.length, icon: Package, color: 'text-slate-600', bg: 'bg-slate-100' },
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
                    {/* Search bar */}
                    <div className="px-6 py-4 border-b border-slate-100/80 flex items-center gap-3">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                            <input
                                type="text"
                                placeholder="Cari menu..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-300 transition-all"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                        <span className="text-xs text-slate-400 font-medium ml-auto">{filtered.length} hasil</span>
                    </div>

                    {/* Table */}
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/60 border-b border-slate-100/80">
                                <th className="px-6 py-4 w-20">Foto</th>
                                <th className="px-4 py-4">Nama Menu</th>
                                <th className="px-4 py-4">Harga</th>
                                <th className="px-4 py-4">Bahan Baku</th>
                                <th className="px-4 py-4 text-center">Status</th>
                                <th className="px-6 py-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-16 text-slate-300">
                                        <Package size={40} className="mx-auto mb-3 opacity-40" />
                                        <p className="text-sm font-medium">Belum ada menu terdaftar</p>
                                    </td>
                                </tr>
                            ) : filtered.map((item) => (
                                <tr key={item.id} className="hover:bg-orange-50/30 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="w-12 h-12 rounded-2xl overflow-hidden bg-slate-100 border border-slate-100 shadow-sm">
                                            <img
                                                src={item.foto_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200'}
                                                alt=""
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <p className="font-semibold text-slate-800 text-sm leading-tight">{item.nama}</p>
                                        <p className="text-xs text-slate-400 mt-0.5 font-mono">#{item.id?.substring(0, 8)}</p>
                                    </td>
                                    <td className="px-4 py-4">
                                        <p className="font-bold text-slate-800 text-sm">Rp {Number(item.harga).toLocaleString('id-ID')}</p>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="flex items-center gap-1.5">
                                            <FlaskConical size={14} className="text-slate-300" />
                                            <span className="text-xs text-slate-500 font-medium">
                                                {item.resep?.length > 0
                                                    ? `${item.resep.length} bahan`
                                                    : <span className="text-orange-400">Belum ada resep</span>
                                                }
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${item.status === 'KRITIS'
                                                ? 'bg-red-50 text-red-500 border border-red-100'
                                                : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                            }`}>
                                            {item.status === 'KRITIS' ? 'Kritis' : 'Aktif'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleEdit(item)}
                                                className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-orange-500 hover:border-orange-200 rounded-xl shadow-sm transition-all"
                                                title="Edit"
                                            >
                                                <Edit2 size={15} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item.id)}
                                                className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-200 rounded-xl shadow-sm transition-all"
                                                title="Hapus"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── MODAL ── */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 glass-modal-overlay">
                    <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
                        {/* Modal header */}
                        <div className="px-7 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    {editingId ? 'Edit Menu' : 'Tambah Menu Baru'}
                                </h2>
                                <p className="text-xs text-slate-400 mt-0.5">Isi detail menu beserta resep bahan baku</p>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal body — scrollable */}
                        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 px-7 py-6 space-y-5">

                            {/* Image upload */}
                            <div className="flex justify-center">
                                <label className="relative cursor-pointer group">
                                    <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                                    <div className="w-24 h-24 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300 group-hover:border-orange-400 group-hover:text-orange-400 transition-all overflow-hidden shadow-sm">
                                        {previewUrl
                                            ? <img src={previewUrl} alt="" className="w-full h-full object-cover" />
                                            : <><Camera size={24} /><span className="text-[10px] font-semibold mt-1">Upload</span></>
                                        }
                                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-2xl transition-opacity">
                                            <Upload size={18} className="text-white" />
                                        </div>
                                    </div>
                                </label>
                            </div>

                            {/* Nama & Harga */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2 space-y-1.5">
                                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Nama Menu</label>
                                    <input
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-300 transition-all"
                                        placeholder="Ayam Geprek Sambal Ijo"
                                        value={formData.nama}
                                        onChange={e => setFormData(f => ({ ...f, nama: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Harga (Rp)</label>
                                    <input
                                        type="number"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-300 transition-all"
                                        placeholder="25000"
                                        value={formData.harga}
                                        onChange={e => setFormData(f => ({ ...f, harga: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Kategori</label>
                                    <input
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-300 transition-all"
                                        placeholder="Makanan Utama"
                                        value={formData.kategori}
                                        onChange={e => setFormData(f => ({ ...f, kategori: e.target.value }))}
                                    />
                                </div>
                            </div>

                            {/* BoM Section */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <FlaskConical size={15} className="text-orange-500" />
                                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Resep Bahan Baku (BoM)</label>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={addBomRow}
                                        className="text-xs text-orange-500 hover:text-orange-600 font-semibold flex items-center gap-1 transition-colors"
                                    >
                                        <Plus size={14} />Tambah bahan
                                    </button>
                                </div>

                                <div className="bg-slate-50 rounded-2xl overflow-hidden border border-slate-100">
                                    {/* Header row */}
                                    <div className="grid grid-cols-12 gap-2 px-4 py-2.5 border-b border-slate-100">
                                        <span className="col-span-6 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Bahan Baku</span>
                                        <span className="col-span-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Jumlah</span>
                                        <span className="col-span-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Satuan</span>
                                        <span className="col-span-1" />
                                    </div>

                                    {bom.map((row, i) => (
                                        <div key={i} className="bom-row grid grid-cols-12 gap-2 px-4 py-2.5 items-center border-b border-slate-100 last:border-0">
                                            <div className="col-span-6">
                                                <select
                                                    className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-300 transition-all"
                                                    value={row.bahan_baku_id}
                                                    onChange={e => updateBom(i, 'bahan_baku_id', e.target.value)}
                                                >
                                                    <option value="">Pilih bahan...</option>
                                                    {rawMaterials.map(m => (
                                                        <option key={m.id} value={m.id}>{m.nama}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="col-span-3">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-300 transition-all"
                                                    placeholder="1"
                                                    value={row.jumlah}
                                                    onChange={e => updateBom(i, 'jumlah', e.target.value)}
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <input
                                                    className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-300 transition-all"
                                                    placeholder="kg"
                                                    value={row.satuan}
                                                    onChange={e => updateBom(i, 'satuan', e.target.value)}
                                                />
                                            </div>
                                            <div className="col-span-1 flex justify-center">
                                                {bom.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeBomRow(i)}
                                                        className="w-7 h-7 flex items-center justify-center text-slate-300 hover:text-red-400 hover:bg-red-50 rounded-lg transition-all"
                                                    >
                                                        <Minus size={13} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <p className="text-xs text-slate-400">
                                    Stok bahan baku akan otomatis berkurang setiap kali menu ini terjual melalui POS.
                                </p>
                            </div>

                            {/* Submit */}
                            <button
                                disabled={isSubmitting}
                                type="submit"
                                className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white py-3.5 rounded-2xl font-semibold text-sm shadow-lg shadow-orange-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                            >
                                {isSubmitting
                                    ? <><Loader2 className="animate-spin" size={18} /> Menyimpan...</>
                                    : editingId ? 'Simpan Perubahan' : 'Tambahkan Menu'
                                }
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* ── TOAST ── */}
            {toast && (
                <div className={`fixed bottom-6 right-6 z-[60] toast-anim flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl text-sm font-semibold ${toast.type === 'error'
                        ? 'bg-red-500 text-white'
                        : 'bg-slate-900 text-white'
                    }`}>
                    {toast.type === 'error'
                        ? <AlertCircle size={17} />
                        : <CheckCircle2 size={17} className="text-emerald-400" />
                    }
                    {toast.msg}
                </div>
            )}
        </>
    );
};

export default ProductPage;
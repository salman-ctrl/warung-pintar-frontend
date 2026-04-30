import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import api from '../../services/api';
import {
    Search, Grid, Utensils, Coffee, Cookie, IceCream,
    Trash2, Plus, Minus, ChevronRight, User, Loader2
} from 'lucide-react';

/**
 * 🚀 OPTIMASI 1: ProductCard di-memo agar tidak re-render
 * saat state Keranjang (cart) berubah.
 */
const ProductCard = memo(({ item, onAdd }) => {
    return (
        <div
            onClick={() => onAdd(item)}
            className="bg-white rounded-3xl overflow-hidden border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-all cursor-pointer group"
        >
            <div className="aspect-[4/3] bg-slate-50 overflow-hidden">
                <img
                    src={item.foto_url || 'https://via.placeholder.com/300?text=No+Image'}
                    alt={item.nama}
                    loading="lazy" // 🚀 OPTIMASI 2: Lazy loading gambar
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
            </div>
            <div className="p-4">
                <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.kategori}</span>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-black ${item.porsi_tersisa < 5 ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-500'}`}>
                        {item.porsi_tersisa} Porsi
                    </span>
                </div>
                <h3 className="font-bold text-slate-800 text-sm mt-0.5 line-clamp-1">{item.nama}</h3>
                <p className="text-orange-600 font-black mt-2">Rp {item.harga.toLocaleString('id-ID')}</p>
            </div>
        </div>
    );
});

const POSPage = () => {
    const [menus, setMenus] = useState([]);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState('Semua');
    const [processing, setProcessing] = useState(false);

    // 🚀 OPTIMASI 3: Virtual Pagination State
    // Kita hanya akan menampilkan 20 data dulu, sisanya load saat scroll
    const [visibleLimit, setVisibleLimit] = useState(20);

    useEffect(() => {
        const initPOS = async () => {
            try {
                const menuRes = await api.get('/menu');
                console.log('STATUS:', menuRes.status);
                console.log('DATA:', menuRes.data); // ← Tambah ini
                setMenus(menuRes.data.data);
            } catch (err) {
                console.error("Error detail:", err.response?.status, err.response?.data);
            } finally {
                setLoading(false);
            }
        };
        initPOS();
    }, []);

    useEffect(() => {
        const initPOS = async () => {
            try {
                const menuRes = await api.get('/menu');
                setMenus(menuRes.data.data);
            } catch (err) {
                console.error("Gagal inisialisasi POS:", err);
            } finally {
                setLoading(false);
            }
        };
        initPOS();
    }, []);

    /**
     * 🚀 OPTIMASI 4: useMemo untuk Filtering
     * Hanya memproses filter jika 'menus', 'search', atau 'activeCategory' berubah.
     */
    const filteredMenus = useMemo(() => {
        return menus.filter(m => {
            const matchSearch = m.nama.toLowerCase().includes(search.toLowerCase());
            const matchCat = activeCategory === 'Semua' || m.kategori === activeCategory;
            return matchSearch && matchCat;
        });
    }, [menus, search, activeCategory]);

    // Data yang benar-benar dirender (slice untuk performa DOM)
    const displayMenus = useMemo(() => {
        return filteredMenus.slice(0, visibleLimit);
    }, [filteredMenus, visibleLimit]);

    // 🚀 OPTIMASI 5: Infinite Scroll Handler
    const handleScroll = (e) => {
        const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
        if (scrollHeight - scrollTop <= clientHeight + 100) {
            if (visibleLimit < filteredMenus.length) {
                setVisibleLimit(prev => prev + 20);
            }
        }
    };

    const addToCart = useCallback((item) => {
        setCart(currentCart => {
            const existing = currentCart.find(i => i.id === item.id);
            if (existing) {
                return currentCart.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
            }
            return [...currentCart, { ...item, qty: 1 }];
        });
    }, []);

    const updateQty = (id, delta) => {
        setCart(cart.map(item => {
            if (item.id === id) {
                const newQty = item.qty + delta;
                return newQty > 0 ? { ...item, qty: newQty } : item;
            }
            return item;
        }));
    };

    const subtotal = cart.reduce((acc, item) => acc + (item.harga * item.qty), 0);
    const tax = subtotal * 0.11;
    const total = subtotal + tax;

    if (loading) return (
        <div className="h-screen flex items-center justify-center bg-white font-black text-slate-300 italic animate-pulse">
            LOADING PERFORMANCE ENGINE...
        </div>
    );


    return (
        <div className="flex h-screen bg-[#f8f9fa] overflow-hidden font-sans">
            <div className="flex-1 flex flex-col min-w-0">

                {/* HEADER */}
                <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-200">
                            <Utensils size={20} />
                        </div>
                        <div>
                            <h1 className="text-lg font-black text-slate-800 leading-none tracking-tighter">POS SYSTEM</h1>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Optimized Mode</p>
                        </div>
                    </div>

                    <div className="flex-1 max-w-xl px-10">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                            <input
                                type="text"
                                placeholder={`Cari dari ${filteredMenus.length} menu...`}
                                className="w-full bg-slate-100 border-none rounded-2xl py-2.5 pl-12 pr-4 text-sm outline-none focus:ring-2 focus:ring-orange-500/20 transition-all"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setVisibleLimit(20); // Reset limit saat cari
                                }}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                        <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-400 border border-slate-100">
                            <User size={16} />
                        </div>
                        <span className="text-xs font-black text-slate-700 pr-2">KASIR #01</span>
                    </div>
                </header>

                {/* CATEGORY BAR */}
                <div className="px-6 py-4 flex gap-3 overflow-x-auto no-scrollbar shrink-0">
                    {['Semua', 'Makanan', 'Minuman', 'Snack'].map((cat) => (
                        <button
                            key={cat}
                            onClick={() => {
                                setActiveCategory(cat);
                                setVisibleLimit(20); // Reset limit saat ganti kategori
                            }}
                            className={`px-8 py-2.5 rounded-2xl border transition-all text-sm font-black tracking-tight ${activeCategory === cat
                                ? 'bg-[#1a1a1a] text-white border-[#1a1a1a] shadow-xl shadow-slate-200'
                                : 'bg-white text-slate-400 border-slate-100 hover:border-slate-200'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* 🚀 OPTIMASI 6: Grid Area dengan Scroll Listener */}
                <div
                    onScroll={handleScroll}
                    className="flex-1 overflow-y-auto px-6 pb-6 scroll-smooth"
                >
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                        {displayMenus.map((item) => (
                            <ProductCard
                                key={item.id}
                                item={item}
                                onAdd={addToCart}
                            />
                        ))}
                    </div>

                    {/* Loading Indicator saat scroll ke bawah */}
                    {visibleLimit < filteredMenus.length && (
                        <div className="py-10 text-center text-slate-300 font-black italic animate-pulse">
                            MEMUAT LEBIH BANYAK...
                        </div>
                    )}
                </div>
            </div>

            {/* SIDEBAR KERANJANG */}
            <div className="w-[400px] bg-white border-l border-slate-100 flex flex-col shrink-0 shadow-2xl z-10">
                <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                    <h2 className="text-xl font-black text-slate-800 italic">Order List</h2>
                    <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-[10px] font-black">{cart.length} ITEM</span>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-10">
                            <Utensils size={80} />
                            <p className="font-black text-lg mt-4 uppercase">Keranjang Kosong</p>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div key={item.id} className="flex gap-4 items-center animate-in slide-in-from-right-4 duration-300">
                                <div className="w-14 h-14 rounded-2xl bg-slate-50 overflow-hidden shrink-0 border border-slate-100">
                                    <img src={item.foto_url} alt="" className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-black text-slate-800 truncate leading-none mb-1">{item.nama}</p>
                                    <p className="text-xs font-black text-orange-600">Rp {item.harga.toLocaleString()}</p>
                                </div>
                                <div className="flex items-center gap-3 bg-slate-50 p-1.5 rounded-xl border border-slate-100">
                                    <button onClick={() => updateQty(item.id, -1)} className="w-6 h-6 flex items-center justify-center text-slate-400 bg-white rounded-lg shadow-sm active:scale-90"><Minus size={12} /></button>
                                    <span className="text-xs font-black w-4 text-center">{item.qty}</span>
                                    <button onClick={() => updateQty(item.id, 1)} className="w-6 h-6 flex items-center justify-center text-slate-400 bg-white rounded-lg shadow-sm active:scale-90"><Plus size={12} /></button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-8 bg-slate-50 border-t border-slate-100">
                    <div className="space-y-3 mb-8">
                        <div className="flex justify-between text-slate-400 font-bold text-xs uppercase">
                            <span>Subtotal</span>
                            <span className="text-slate-800">Rp {subtotal.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-slate-400 font-bold text-xs uppercase">
                            <span>Tax (11%)</span>
                            <span className="text-slate-800">Rp {tax.toLocaleString()}</span>
                        </div>
                        <div className="pt-4 border-t border-slate-200 flex justify-between items-end">
                            <span className="text-xs font-black text-slate-400 uppercase">Grand Total</span>
                            <span className="text-3xl font-black text-slate-900 tracking-tighter leading-none">Rp {total.toLocaleString()}</span>
                        </div>
                    </div>

                    <button
                        disabled={cart.length === 0 || processing}
                        className="w-full bg-[#1a1a1a] text-white py-5 rounded-[2rem] font-black text-sm flex items-center justify-center gap-3 hover:bg-black transition-all active:scale-95 disabled:opacity-30 shadow-xl shadow-slate-200 uppercase tracking-widest"
                    >
                        {processing ? <Loader2 className="animate-spin" /> : <>Complete Order <ChevronRight size={20} /></>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default POSPage;
import React, { useState, useEffect } from 'react';
import {
    TrendingUp, AlertTriangle, ShoppingCart, MessageCircle,
    Info, Calendar, CloudRain, Zap, ShieldCheck,
    ChevronRight, ArrowRight, History, Target,
    Sparkles, BrainCircuit, Activity, BarChart3,
    Clock, Smartphone, ArrowUpRight, TrendingDown,
    ZapOff, MousePointer2, Layers, Cpu
} from 'lucide-react';

/**
 * AIInsightPage — Versi Kompetisi Nasional
 * Design System: WP-Enterprise (Glassmorphism, High-Contrast Orange, Clean Whitespace)
 */

const forecastData = [
    { day: 'Sen', prediction: 45, actual: 48, event: '' },
    { day: 'Sel', prediction: 42, actual: 40, event: '' },
    { day: 'Rab', prediction: 55, actual: null, event: 'Promo' },
    { day: 'Kam', prediction: 60, actual: null, event: '' },
    { day: 'Jum', prediction: 85, actual: null, event: 'Gajian' },
    { day: 'Sab', prediction: 95, actual: null, event: 'Libur' },
    { day: 'Min', prediction: 80, actual: null, event: '' },
];

const recommendations = [
    {
        id: 1,
        item: 'Minyak Goreng 2L',
        mode: 'HEMAT',
        supplier: 'Grosir Maju Jaya',
        price: 'Rp 28.500',
        score: 92,
        urgency: 'TINGGI',
        reasoning: 'Harga di Grosir Maju Jaya turun 5% dibanding rata-rata pasar. Prediksi permintaan naik 25% lusa karena faktor tanggal gajian. Membeli sekarang menghemat Rp 12.500.'
    },
    {
        id: 2,
        item: 'Beras Medium 5kg',
        mode: 'CEPAT',
        supplier: 'Agen Beras Kilat',
        price: 'Rp 65.000',
        score: 88,
        urgency: 'KRITIS',
        reasoning: 'Stok di warung sisa 2 unit. Prediksi habis dalam 4 jam ke depan. Agen Beras Kilat mendukung pengiriman instan < 30 menit.'
    }
];

const AIInsightPage = () => {
    const [activeTab, setActiveTab] = useState('forecast');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 1500);
        return () => clearTimeout(timer);
    }, []);

    if (loading) return (
        <div className="h-full flex flex-col items-center justify-center py-40 gap-6">
            <div className="relative">
                <div className="w-16 h-16 border-[6px] border-orange-100 border-t-orange-500 rounded-full animate-spin" />
                <Cpu className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-orange-500 animate-pulse" size={24} />
            </div>
            <div className="text-center">
                <p className="text-sm font-black text-slate-800 uppercase tracking-[0.3em]">Processing Azure AI</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">Computing 7-Day Sales Trajectory...</p>
            </div>
        </div>
    );

    return (
        <>
            <style>{`
                .glass-card {
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(24px);
                    -webkit-backdrop-filter: blur(24px);
                    border: 1px solid rgba(255, 255, 255, 1);
                    box-shadow: 0 4px 30px rgba(0, 0, 0, 0.03);
                }
                .orange-gradient {
                    background: linear-gradient(135deg, #f97316 0%, #fb923c 100%);
                }
                .orange-glow {
                    box-shadow: 0 10px 40px -10px rgba(249, 115, 22, 0.4);
                }
                @keyframes growBar {
                    from { transform: scaleY(0); }
                    to { transform: scaleY(1); }
                }
                .bar-active { 
                    animation: growBar 1s cubic-bezier(0.2, 1, 0.3, 1) forwards;
                    transform-origin: bottom;
                }
                .text-stroke {
                    -webkit-text-stroke: 1px rgba(249, 115, 22, 0.3);
                    color: transparent;
                }
            `}</style>

            <div className="space-y-8 anim-up">

                {/* ── HEADER EXECUTIVE ── */}
                <div className="glass-card rounded-[2.5rem] p-10 overflow-hidden relative">
                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-start gap-8">
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 orange-gradient rounded-2xl flex items-center justify-center orange-glow">
                                    <BrainCircuit size={20} className="text-white" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.4em] leading-none">Decision Intelligence</span>
                                    <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-1">v2.5 Enterprise</span>
                                </div>
                            </div>
                            <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">
                                AI Insight <span className="text-orange-500">Center</span>
                            </h1>
                            <p className="text-sm text-slate-400 mt-3 max-w-lg font-medium leading-relaxed">
                                Optimasi operasional warung berbasis data prediktif. Kami menganalisis tren pasar, cuaca, dan perilaku konsumen untuk profitabilitas maksimal.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4">
                            <div className="glass-card bg-white/40 border-slate-100 px-6 py-4 rounded-3xl flex flex-col items-end">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Forecast Accuracy</span>
                                <div className="flex items-center gap-2">
                                    <Target className="text-orange-500" size={14} />
                                    <span className="text-2xl font-black text-slate-800 tabular-nums">94.2%</span>
                                </div>
                            </div>
                            <div className="orange-gradient orange-glow px-6 py-4 rounded-3xl flex flex-col items-end text-white">
                                <span className="text-[10px] font-black opacity-70 uppercase tracking-widest mb-1">Potential Savings</span>
                                <div className="flex items-center gap-2">
                                    <TrendingUp size={14} />
                                    <span className="text-2xl font-black tabular-nums">Rp 245k</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="absolute -bottom-20 -right-10 text-[10rem] font-black text-slate-50 italic select-none -z-0">AI</div>
                </div>

                {/* ── NAVIGATION ── */}
                <div className="flex justify-center">
                    <div className="bg-white p-1.5 rounded-[1.5rem] shadow-sm border border-slate-100 flex gap-2">
                        {[
                            { id: 'forecast', label: 'Demand Forecast', icon: Activity },
                            { id: 'recommendation', label: 'Stock Strategy', icon: Zap }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-3 px-8 py-3.5 rounded-[1.2rem] text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab.id
                                    ? 'orange-gradient text-white shadow-lg orange-glow'
                                    : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
                                    }`}
                            >
                                <tab.icon size={16} strokeWidth={2.5} />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {activeTab === 'forecast' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* CHART BOX */}
                        <div className="lg:col-span-2 glass-card rounded-[3rem] p-10">
                            <div className="flex items-center justify-between mb-12">
                                <div>
                                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Trajectory Penjualan 7-Hari</h3>
                                    <p className="text-[11px] text-slate-400 mt-1 uppercase font-bold">Data Source: Transaksi Historis + BMKG API</p>
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2.5 h-2.5 orange-gradient rounded-full" />
                                        <span className="text-[10px] font-bold text-slate-500 uppercase">AI Prediction</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2.5 h-2.5 bg-slate-200 rounded-full" />
                                        <span className="text-[10px] font-bold text-slate-500 uppercase">Actual</span>
                                    </div>
                                </div>
                            </div>

                            <div className="h-72 flex items-end justify-between gap-6 px-4">
                                {forecastData.map((data, idx) => {
                                    const max = Math.max(...forecastData.map(d => d.prediction));
                                    const height = (data.prediction / max) * 100;
                                    return (
                                        <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                                            {/* Tooltip */}
                                            <div className="absolute -top-10 scale-0 group-hover:scale-100 transition-all duration-300 bg-slate-900 text-white text-[9px] font-black py-2 px-3 rounded-xl z-20 whitespace-nowrap shadow-xl">
                                                EST: {data.prediction} UNIT
                                            </div>

                                            {/* Bar */}
                                            <div
                                                className={`w-full rounded-t-2xl transition-all duration-500 bar-active relative group-hover:shadow-lg ${idx >= 2 ? 'orange-gradient opacity-90' : 'bg-slate-100'
                                                    }`}
                                                style={{ height: `${height}%`, transitionDelay: `${idx * 100}ms` }}
                                            >
                                                {idx >= 2 && <div className="absolute inset-0 bg-white/20 rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity" />}
                                            </div>

                                            <div className="mt-6 text-center">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{data.day}</p>
                                                {data.event && (
                                                    <span className="inline-block mt-2 px-2 py-0.5 bg-orange-50 text-orange-500 text-[8px] font-black uppercase rounded-md border border-orange-100">
                                                        {data.event}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* INSIGHT CARD */}
                        <div className="glass-card rounded-[3rem] p-10 flex flex-col justify-between border-t-4 border-t-orange-500 shadow-xl">
                            <div>
                                <div className="flex items-center gap-2 mb-8">
                                    <Sparkles size={18} className="text-orange-500" />
                                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Naratif Cerdas</h3>
                                </div>
                                <div className="space-y-6">
                                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 relative">
                                        <p className="text-sm text-slate-600 leading-relaxed font-medium italic">
                                            "Halo Admin! Berdasarkan pola cuaca **BMKG**, sore ini diprediksi hujan lebat. Permintaan produk **Mie Rebus** dan **Kopi** diperkirakan naik **24%**. Namun, stok gas elpiji Anda sisa 1 tabung. Segera restok sebelum jam 15:00."
                                        </p>
                                        <MessageCircle className="absolute -bottom-2 -right-2 text-orange-200" size={32} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-indigo-50 px-4 py-3 rounded-2xl border border-indigo-100">
                                            <div className="flex items-center gap-2 text-indigo-600 mb-1">
                                                <CloudRain size={12} />
                                                <span className="text-[9px] font-black uppercase tracking-widest">Weather</span>
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-700">Rainy Afternoon</p>
                                        </div>
                                        <div className="bg-orange-50 px-4 py-3 rounded-2xl border border-orange-100">
                                            <div className="flex items-center gap-2 text-orange-600 mb-1">
                                                <Calendar size={12} />
                                                <span className="text-[9px] font-black uppercase tracking-widest">Moment</span>
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-700">Payday Weekend</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-8 flex items-center justify-between border-t border-slate-50">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center text-[10px] text-white font-black italic">AI</div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-800 leading-none">WP-CORTEX</p>
                                        <p className="text-[8px] font-bold text-slate-400 mt-1 uppercase">Analysis Complete</p>
                                    </div>
                                </div>
                                <ShieldCheck className="text-emerald-500" size={18} />
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {recommendations.map((rec) => (
                            <div key={rec.id} className="glass-card rounded-[3rem] p-10 shadow-sm hover:translate-y-[-4px] transition-all duration-300 border-b-8 border-b-transparent hover:border-b-orange-500 group">
                                <div className="flex justify-between items-start mb-8">
                                    <div className="flex gap-5">
                                        <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-2xl transition-transform group-hover:scale-110 ${rec.mode === 'HEMAT' ? 'bg-emerald-500 text-white orange-glow' : 'orange-gradient text-white orange-glow'
                                            }`}>
                                            {rec.mode === 'HEMAT' ? <ShoppingCart size={28} /> : <Zap size={28} />}
                                        </div>
                                        <div>
                                            <h4 className="text-2xl font-black text-slate-800 tracking-tighter uppercase italic">{rec.item}</h4>
                                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">{rec.supplier}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-black text-orange-500 tabular-nums leading-none tracking-tighter">{rec.score}%</p>
                                        <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] mt-2">Match Score</p>
                                    </div>
                                </div>

                                <div className="bg-slate-50 rounded-3xl p-6 mb-8 border border-slate-100 group-hover:bg-white transition-colors">
                                    <div className="flex gap-2 mb-4">
                                        <span className={`text-[9px] font-black px-3 py-1.5 rounded-full tracking-widest ${rec.mode === 'HEMAT' ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'
                                            }`}>
                                            MODE {rec.mode}
                                        </span>
                                        <span className="text-[9px] font-black px-3 py-1.5 rounded-full bg-red-50 text-red-500 tracking-widest">
                                            {rec.urgency}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-600 leading-relaxed font-medium">
                                        <span className="text-orange-500 font-black italic">AI Reasoning:</span> {rec.reasoning}
                                    </p>
                                </div>

                                <div className="flex gap-4">
                                    <button className="flex-1 py-4 bg-slate-900 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl hover:bg-orange-500 transition-all flex items-center justify-center gap-3 active:scale-95">
                                        <ShoppingCart size={18} strokeWidth={2.5} />
                                        Eksekusi Pesanan
                                    </button>
                                    <button
                                        className="w-16 h-16 bg-white border border-slate-200 text-slate-800 rounded-2xl flex items-center justify-center hover:bg-orange-50 hover:text-orange-500 hover:border-orange-200 transition-all shadow-sm active:scale-95"
                                        onClick={() => window.open(`https://wa.me/628123456789`, '_blank')}
                                    >
                                        <Smartphone size={24} />
                                    </button>
                                </div>
                            </div>
                        ))}

                        {/* FINANCIAL SCENARIO ANALYSIS */}
                        <div className="lg:col-span-2 orange-gradient rounded-[4rem] p-12 text-white relative overflow-hidden orange-glow">
                            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                                <div>
                                    <div className="flex items-center gap-3 mb-6">
                                        <Activity size={24} className="text-white opacity-80" />
                                        <h4 className="text-2xl font-black italic tracking-tighter uppercase">Analisis Dampak Finansial</h4>
                                    </div>
                                    <p className="text-white/80 text-sm leading-relaxed mb-8 font-medium">
                                        Kami mensimulasikan data stok Anda terhadap potensi kerugian omzet jika permintaan tidak terpenuhi (stockout cost).
                                    </p>
                                    <div className="space-y-4">
                                        <div className="bg-white/20 backdrop-blur-md border border-white/30 p-5 rounded-3xl flex justify-between items-center group cursor-pointer hover:bg-white/30 transition-all">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-emerald-400 rounded-full flex items-center justify-center text-emerald-900 shadow-lg">
                                                    <TrendingUp size={18} />
                                                </div>
                                                <span className="text-xs font-black uppercase tracking-widest">Optimized Profit</span>
                                            </div>
                                            <span className="font-black text-xl tabular-nums">+Rp 120.000</span>
                                        </div>
                                        <div className="bg-black/10 border border-white/10 p-5 rounded-3xl flex justify-between items-center opacity-60">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-red-400 rounded-full flex items-center justify-center text-red-900">
                                                    <TrendingDown size={18} />
                                                </div>
                                                <span className="text-xs font-black uppercase tracking-widest">Ignored Strategy</span>
                                            </div>
                                            <span className="font-black text-xl tabular-nums">-Rp 350.000</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col items-center justify-center md:border-l md:border-white/20 md:pl-12">
                                    <div className="w-40 h-40 bg-white/10 backdrop-blur-md rounded-[3rem] flex items-center justify-center border border-white/20 shadow-2xl mb-6 relative overflow-hidden group cursor-help">
                                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-700" />
                                        <Sparkles size={64} className="text-white relative z-10" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/60 mb-2">Simulation Mode</p>
                                        <p className="text-lg font-black italic tracking-tight">Enterprise Recommendation</p>
                                    </div>
                                </div>
                            </div>
                            {/* Decorative circles */}
                            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl" />
                            <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full -ml-32 -mb-32 blur-3xl" />
                        </div>
                    </div>
                )}
            </div>

            {/* FLOATING SYSTEM STATUS */}
            <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-full max-w-lg px-6 z-40">
                <div className="glass-card rounded-[2rem] p-5 shadow-2xl flex items-center justify-between border border-white">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 orange-gradient rounded-2xl flex items-center justify-center text-white shadow-lg orange-glow animate-pulse">
                            <Activity size={24} />
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">System Telemetry</p>
                            <p className="text-[11px] font-black text-slate-800 tracking-tight mt-1.5 uppercase">Azure AutoML Engine: Synced</p>
                        </div>
                    </div>
                    <button className="bg-slate-900 text-white px-6 py-3.5 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-orange-500 transition-all active:scale-95">
                        Refresh Node
                    </button>
                </div>
            </div>
        </>
    );
};

export default AIInsightPage;
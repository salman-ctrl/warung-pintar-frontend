import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    TrendingUp, ShoppingBag, Clock, DollarSign,
    ArrowUpRight, Download, Calendar, Loader2,
    Wallet, CreditCard, ChevronDown, ChevronLeft, ChevronRight, Sparkles,
    Truck, MapPin, AlertCircle, BrainCircuit, CloudRain, Info,
    Activity, Target, Layers, Cpu, Zap
} from 'lucide-react';

/**
 * 📈 PREMIUM LINE CHART ENGINE
 * Versi Optimasi: Stroke lebih halus, gradasi area, dan label yang tajam.
 */
const DemandLineChart = ({ data }) => {
    if (!data || data.length === 0) return (
        <div className="h-full flex items-center justify-center text-slate-300 text-[10px] font-black uppercase tracking-widest">
            Synchronizing Azure AutoML...
        </div>
    );

    const width = 1000;
    const height = 280;
    const padding = 50;

    const maxVal = Math.max(...data.map(d => Math.max(d.actual || 0, d.forecast || 0))) || 100;
    const getX = (i) => (i * (width - padding * 2)) / (data.length - 1) + padding;
    const getY = (v) => height - (v / maxVal) * (height - padding * 2) - padding;

    const actualPoints = data.filter(d => d.actual !== null).map((d, i) => `${getX(i)},${getY(d.actual)}`).join(' ');
    const forecastPoints = data.map((d, i) => `${getX(i)},${getY(d.forecast)}`).join(' ');

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible drop-shadow-sm">
            <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" stopOpacity="0.1" />
                    <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                </linearGradient>
            </defs>

            {/* Soft Grid */}
            {[0, 0.5, 1].map(p => (
                <line key={p} x1={padding} y1={getY(maxVal * p)} x2={width - padding} y2={getY(maxVal * p)} stroke="#f1f5f9" strokeWidth="1" />
            ))}

            {/* Area Fill for Actual */}
            <path d={`M ${padding},${height - padding} ${actualPoints} L ${getX(data.filter(d => d.actual !== null).length - 1)},${height - padding} Z`} fill="url(#areaGradient)" />

            {/* Forecast Line (Dashed) */}
            <polyline points={forecastPoints} fill="none" stroke="#fdba74" strokeWidth="2" strokeDasharray="6,4" strokeLinecap="round" />

            {/* Actual Line (Solid) */}
            <polyline points={actualPoints} fill="none" stroke="#f97316" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

            {/* Data Points */}
            {data.map((d, i) => (
                <g key={i} className="group">
                    <circle cx={getX(i)} cy={getY(d.actual || d.forecast)} r="4" fill="#fff" stroke={d.actual ? "#f97316" : "#fdba74"} strokeWidth="2" />
                    <text x={getX(i)} y={height - 15} fontSize="11" fontWeight="800" fill="#94a3b8" textAnchor="middle" className="uppercase tracking-tighter">
                        {d.date}
                    </text>
                </g>
            ))}
        </svg>
    );
};

const DashboardPage = () => {
    const [stats, setStats] = useState(null);
    const [aiInsights, setAiInsights] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeInsight, setActiveInsight] = useState(0);

    useEffect(() => {
        const fetchDecisionData = async () => {
            try {
                const safeGet = async (url) => {
                    try { return (await api.get(url)).data.data; } catch { return null; }
                };
                const [statsData, aiData, supData] = await Promise.all([
                    safeGet('/dashboard/stats'),
                    safeGet('/ai/insights'),
                    safeGet('/suppliers')
                ]);
                if (statsData) setStats(statsData.summary);
                setAiInsights(aiData?.recommendations || [
                    { type: 'STOK_KRITIS', title: 'Restok Ayam Potong', message: 'Stok kritis (5kg). Prediksi permintaan besok naik mendadak.', supplier: 'PD. Berkah Unggas', cost: 'Rp 42.000/kg' },
                    { type: 'OPTIMASI_BIAYA', title: 'Ganti Supplier Telur', message: 'Grosir Padang menawarkan harga 10% lebih murah minggu ini.', supplier: 'Grosir Padang', cost: 'Hemat 10%' }
                ]);
                setSuppliers(supData || []);
            } catch (err) {
                console.error("Dashboard Sync Error");
            } finally {
                setLoading(false);
            }
        };
        fetchDecisionData();
    }, []);

    useEffect(() => {
        if (aiInsights.length <= 1) return;
        const timer = setInterval(() => setActiveInsight(prev => (prev + 1) % aiInsights.length), 6000);
        return () => clearInterval(timer);
    }, [aiInsights]);

    const mockChart = [
        { date: '20 Apr', actual: 40, forecast: 42 }, { date: '21 Apr', actual: 55, forecast: 50 },
        { date: '22 Apr', actual: 30, forecast: 45 }, { date: '23 Apr', actual: 75, forecast: 70 },
        { date: '24 Apr', actual: 90, forecast: 85 }, { date: '25 Apr', actual: 110, forecast: 100 },
        { date: '26 Apr', actual: null, forecast: 120 }
    ];

    if (loading) return (
        <div className="h-full flex flex-col items-center justify-center py-40 gap-4">
            <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
            <p className="text-xs font-black text-slate-400 uppercase tracking-[0.4em]">Booting Intelligence Engine...</p>
        </div>
    );

    return (
        <>
            <style>{`
                .glass-card { background: rgba(255, 255, 255, 0.8); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid rgba(255, 255, 255, 1); }
                .anim-up { animation: slideUp 0.4s ease-out both; }
                @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
            `}</style>

            <div className="space-y-6 anim-up pb-10">

                {/* ── 1. COMPACT HEADER ── */}
                <div className="glass-card rounded-3xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
                            <Cpu size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-slate-800 leading-none">Decision Hub</h1>
                            <div className="flex items-center gap-2 mt-1.5">
                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-nowrap">Azure Cognitive Services Active</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-2xl flex items-center gap-3">
                            <CloudRain className="text-blue-500" size={16} />
                            <div className="flex flex-col">
                                <span className="text-[8px] font-black text-slate-400 uppercase leading-none">BMKG Context</span>
                                <span className="text-[10px] font-bold text-slate-700">Rainy (26°C)</span>
                            </div>
                        </div>
                        <button className="bg-slate-900 text-white px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-orange-500 transition-all flex items-center gap-2">
                            <Download size={14} /> Export Report
                        </button>
                    </div>
                </div>

                {/* ── 2. PREDICTIVE LAYER (SMOOTH & CLEAN) ── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* LEFT: CHART */}
                    <div className="lg:col-span-2 glass-card rounded-[2.5rem] p-8 shadow-sm">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                                    <Activity size={16} className="text-orange-500" /> Sales Forecast
                                </h3>
                                <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">7-Day Demand Trajectory</p>
                            </div>
                            <div className="flex gap-6">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-orange-500 rounded-full" />
                                    <span className="text-[9px] font-black text-slate-400 uppercase">Aktual</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-orange-200 border border-orange-400 border-dashed rounded-full" />
                                    <span className="text-[9px] font-black text-slate-400 uppercase">Azure Prediction</span>
                                </div>
                            </div>
                        </div>

                        <div className="h-[240px]">
                            <DemandLineChart data={mockChart} />
                        </div>

                        <div className="mt-6 flex items-center justify-between bg-orange-50/50 p-4 rounded-2xl border border-orange-100/50">
                            <div className="flex items-center gap-3">
                                <Target size={18} className="text-orange-500" />
                                <p className="text-[11px] font-bold text-slate-600 italic">"Pola Gajian + Cuaca diprediksi menaikkan permintaan Ayam Geprek sebesar 24%."</p>
                            </div>
                            <span className="text-[9px] font-black text-orange-600 bg-white px-3 py-1 rounded-full border border-orange-100">CONFIDENCE: 94%</span>
                        </div>
                    </div>

                    {/* RIGHT: INSIGHT CAROUSEL (PRESCRIPTIVE) */}
                    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden flex flex-col justify-between group">
                        <div className="absolute top-0 right-0 p-8 opacity-5"><BrainCircuit size={180} /></div>

                        <div className="relative z-10">
                            <div className="flex justify-between items-center mb-8">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center text-white"><Zap size={16} /></div>
                                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-orange-400">Prescriptive</span>
                                </div>
                                <div className="flex gap-1">
                                    <button onClick={() => setActiveInsight(i => (i - 1 + aiInsights.length) % aiInsights.length)} className="w-7 h-7 flex items-center justify-center bg-white/5 hover:bg-white/10 rounded-lg border border-white/10"><ChevronLeft size={14} /></button>
                                    <button onClick={() => setActiveInsight(i => (i + 1) % aiInsights.length)} className="w-7 h-7 flex items-center justify-center bg-white/5 hover:bg-white/10 rounded-lg border border-white/10"><ChevronRight size={14} /></button>
                                </div>
                            </div>

                            <div className="min-h-[220px] anim-up" key={activeInsight}>
                                <h4 className="text-xl font-bold italic tracking-tight mb-3 text-white leading-tight">{aiInsights[activeInsight]?.title}</h4>
                                <p className="text-slate-400 text-[13px] leading-relaxed mb-8">{aiInsights[activeInsight]?.message}</p>

                                <div className="bg-white/5 rounded-2xl p-5 border border-white/10 backdrop-blur-md">
                                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-3">Optimal Vendor Choice</p>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 bg-orange-500 rounded-xl flex items-center justify-center text-white shadow-lg"><Truck size={18} /></div>
                                            <span className="text-xs font-bold text-white truncate max-w-[120px]">{aiInsights[activeInsight]?.supplier}</span>
                                        </div>
                                        <span className="text-[9px] font-black text-orange-500 bg-orange-500/10 px-2.5 py-1 rounded-lg border border-orange-500/20">{aiInsights[activeInsight]?.cost}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button className="relative z-10 w-full bg-white text-slate-900 py-4 rounded-2xl font-black text-[9px] uppercase tracking-[0.25em] hover:bg-orange-500 hover:text-white transition-all shadow-xl active:scale-95">
                            Execute Order via WhatsApp
                        </button>
                    </div>
                </div>

                {/* ── 3. OPERATIONAL LAYER (CLEAN & BALANCED) ── */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                    {/* SCORING */}
                    <div className="glass-card rounded-[2rem] p-8 shadow-sm flex flex-col justify-between">
                        <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-2 italic">
                            <Target size={14} className="text-orange-500" /> Supplier Scoring
                        </h3>
                        <div className="space-y-6">
                            {[
                                { name: 'Berkah Unggas', score: 95, tag: 'Best Price' },
                                { name: 'Grosir Padang', score: 82, tag: 'Stable' },
                                { name: 'Sembako Jaya', score: 78, tag: 'Fastest' }
                            ].map((s, i) => (
                                <div key={i} className="group cursor-default">
                                    <div className="flex justify-between items-end mb-2">
                                        <span className="text-[11px] font-bold text-slate-700 truncate">{s.name}</span>
                                        <span className="text-[8px] font-black text-emerald-600 uppercase">{s.tag}</span>
                                    </div>
                                    <div className="w-full h-1 bg-slate-50 rounded-full overflow-hidden">
                                        <div className="h-full bg-slate-900 group-hover:bg-orange-500 transition-all duration-700 rounded-full" style={{ width: `${s.score}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* DECISION LOG */}
                    <div className="lg:col-span-2 glass-card rounded-[2rem] p-8 shadow-sm">
                        <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 italic">Decision Audit Log (n8n Engine)</h3>
                        <div className="space-y-5">
                            {[
                                { t: '07:01', tag: 'AUTO-ML', m: 'Model Time Series diperbarui. Accuracy: 94.2%.' },
                                { t: '07:05', tag: 'DECISION', m: 'Skoring memilih Berkah Unggas sebagai vendor optimal.' },
                                { t: '07:06', tag: 'NOTIF', m: 'Ringkasan keputusan terkirim ke Telegram Pemilik.' }
                            ].map((l, i) => (
                                <div key={i} className="flex gap-6 items-start border-l border-slate-100 pl-6 relative group">
                                    <div className="absolute -left-[4.5px] top-1 w-2 h-2 bg-white border-2 border-orange-500 rounded-full group-hover:scale-125 transition-transform" />
                                    <span className="text-[9px] font-black text-slate-300 w-10 shrink-0">{l.t}</span>
                                    <div className="flex-1">
                                        <span className={`text-[7px] font-black px-2 py-0.5 rounded-md mr-3 uppercase tracking-tighter ${l.tag === 'AUTO-ML' ? 'bg-indigo-50 text-indigo-500' : 'bg-orange-50 text-orange-600'}`}>{l.tag}</span>
                                        <span className="text-[11px] font-medium text-slate-500 leading-none">{l.m}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* REVENUE OVERVIEW */}
                    <div className="bg-[#0f172a] rounded-[2rem] p-8 text-white flex flex-col justify-center text-center relative overflow-hidden shadow-2xl">
                        <div className="absolute inset-0 bg-orange-500/5 blur-3xl rounded-full translate-y-10" />
                        <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-5 mx-auto border border-white/10 text-orange-500 shadow-inner">
                            <Wallet size={24} />
                        </div>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-2">Monthly Revenue</p>
                        <h3 className="text-2xl font-bold italic tracking-tighter tabular-nums">Rp {(stats?.total_revenue || 5420000).toLocaleString('id-ID')}</h3>
                        <div className="mt-5 inline-flex items-center justify-center gap-1.5 text-emerald-400 text-[9px] font-black uppercase tracking-widest bg-emerald-400/10 py-1.5 px-4 rounded-full border border-emerald-400/20 mx-auto">
                            <ArrowUpRight size={14} /> 12.5% Growth
                        </div>
                    </div>
                </div>

            </div>
        </>
    );
};

export default DashboardPage;
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    BarChart3, Calendar, Download, TrendingUp,
    ArrowUpRight, ArrowDownRight, Package,
    DollarSign, ShoppingBag, PieChart,
    ChevronDown, Filter, FileText, Loader2,
    CheckCircle2, AlertCircle, Target, Activity
} from 'lucide-react';

/**
 * LaporanPage — Business Intelligence & Analytics
 * Theme: Orange (Konsisten dengan ProductPage)
 * Style: Glassmorphism Professional
 * Terintegrasi dengan endpoint: /api/reports/
 */

const LaporanPage = () => {
    const [period, setPeriod] = useState('daily'); // daily, weekly, monthly
    const [reportData, setReportData] = useState(null);
    const [accuracyData, setAccuracyData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isExporting, setIsExporting] = useState(false);
    const [toast, setToast] = useState(null);

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const fetchData = async (selectedPeriod) => {
        setLoading(true);
        try {
            // Memanggil endpoint sesuai dokumentasi API
            const [reportRes, accuracyRes] = await Promise.all([
                api.get(`/reports/${selectedPeriod}`),
                api.get('/reports/forecast-accuracy')
            ]);

            setReportData(reportRes.data.data);
            setAccuracyData(accuracyRes.data.data);
        } catch (err) {
            console.error("Gagal mengambil data laporan:", err);
            // Fallback mock data untuk keperluan demo hackathon
            setReportData({
                total_pendapatan: 5420000,
                total_transaksi: 128,
                avg_transaksi: 42343,
                top_menu: [
                    { nama: 'Ayam Geprek Sambal Ijo', qty: 45, revenue: 1125000 },
                    { nama: 'Es Teh Manis', qty: 89, revenue: 445000 },
                    { nama: 'Mie Goreng WarungPintar', qty: 32, revenue: 640000 },
                    { nama: 'Nasi Putih', qty: 120, revenue: 600000 },
                ],
                chart_data: [
                    { label: 'Sen', value: 450000 },
                    { label: 'Sel', value: 520000 },
                    { label: 'Rab', value: 480000 },
                    { label: 'Kam', value: 610000 },
                    { label: 'Jum', value: 850000 },
                    { label: 'Sab', value: 980000 },
                    { label: 'Min', value: 720000 },
                ],
                accuracy: 94.2
            });

            setAccuracyData([
                { date: '20/05', aktual: 450000, prediksi: 430000 },
                { date: '21/05', aktual: 520000, prediksi: 540000 },
                { date: '22/05', aktual: 480000, prediksi: 475000 },
                { date: '23/05', aktual: 610000, prediksi: 590000 },
                { date: '24/05', aktual: 850000, prediksi: 820000 },
            ]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData(period);
    }, [period]);

    const handleExport = async (format) => {
        setIsExporting(true);
        try {
            // Endpoint: /api/reports/export?format=csv/pdf
            const response = await api.get(`/reports/export?format=${format}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Laporan_WarungPintar_${period}_${new Date().getTime()}.${format}`);
            document.body.appendChild(link);
            link.click();
            showToast(`Laporan ${format.toUpperCase()} berhasil diunduh`);
        } catch {
            showToast('Gagal mengekspor laporan', 'error');
        } finally {
            setIsExporting(false);
        }
    };

    if (loading && !reportData) return (
        <div className="h-full flex flex-col items-center justify-center py-40 gap-4">
            <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
            <p className="text-sm font-medium text-slate-400 font-sans">Menganalisis performa bisnis...</p>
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
                @keyframes slideUp {
                    from { opacity:0; transform:translateY(16px); }
                    to   { opacity:1; transform:translateY(0); }
                }
                .anim-up { animation: slideUp .35s ease both; }
                .period-btn { transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); }
            `}</style>

            <div className="space-y-6 anim-up pb-10">
                {/* ── HEADER & PERIOD SELECTOR ── */}
                <div className="glass-card rounded-3xl p-8 shadow-sm">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center shadow-md shadow-orange-500/30">
                                    <BarChart3 size={16} className="text-white" />
                                </div>
                                <span className="text-xs font-semibold text-orange-500 uppercase tracking-widest">Business Intelligence</span>
                            </div>
                            <h1 className="text-2xl font-bold text-slate-800 leading-tight">Laporan Performa</h1>
                            <p className="text-sm text-slate-400 mt-0.5">Analisis data transaksi dan akurasi prediksi AI</p>
                        </div>

                        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                            {['daily', 'weekly', 'monthly'].map((p) => (
                                <button
                                    key={p}
                                    onClick={() => setPeriod(p)}
                                    className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider period-btn ${period === p
                                            ? 'bg-white text-orange-600 shadow-md shadow-slate-200'
                                            : 'text-slate-500 hover:text-slate-700'
                                        }`}
                                >
                                    {p === 'daily' ? 'Harian' : p === 'weekly' ? 'Mingguan' : 'Bulanan'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── SUMMARY CARDS ── */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Pendapatan', val: `Rp ${reportData.total_pendapatan.toLocaleString()}`, icon: DollarSign, color: 'text-orange-600', bg: 'bg-orange-50' },
                        { label: 'Total Transaksi', val: reportData.total_transaksi, icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50' },
                        { label: 'Avg. Per Transaksi', val: `Rp ${reportData.avg_transaksi.toLocaleString()}`, icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                        { label: 'Akurasi Forecast', val: `${reportData.accuracy}%`, icon: Target, color: 'text-purple-600', bg: 'bg-purple-50' },
                    ].map((s, i) => (
                        <div key={i} className="glass-card rounded-2xl p-5 shadow-sm border-b-4 border-b-transparent hover:border-b-orange-500 transition-all group">
                            <div className={`w-10 h-10 ${s.bg} ${s.color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                                <s.icon size={20} />
                            </div>
                            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{s.label}</p>
                            <p className="text-xl font-bold text-slate-800 leading-tight mt-1">{s.val}</p>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* ── PENJUALAN CHART ── */}
                    <div className="lg:col-span-2 glass-card rounded-3xl p-7 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <TrendingUp size={18} className="text-orange-500" />
                                Grafik Penjualan {period === 'daily' ? '7 Hari Terakhir' : 'Periode Ini'}
                            </h3>
                            <div className="flex gap-2">
                                <button onClick={() => handleExport('pdf')} disabled={isExporting} className="p-2 text-slate-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all border border-slate-100">
                                    <Download size={16} />
                                </button>
                                <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-all border border-slate-100">
                                    <Filter size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="h-72 flex items-end justify-between gap-4 px-2">
                            {reportData.chart_data.map((item, idx) => {
                                const max = Math.max(...reportData.chart_data.map(d => d.value));
                                const height = (item.value / max) * 100;
                                return (
                                    <div key={idx} className="flex-1 flex flex-col items-center group relative">
                                        <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all bg-slate-800 text-white text-[10px] py-1 px-2 rounded-lg z-10 whitespace-nowrap">
                                            Rp {item.value.toLocaleString()}
                                        </div>
                                        <div
                                            className="w-full bg-orange-100 rounded-t-xl group-hover:bg-orange-500 transition-all duration-500 relative"
                                            style={{ height: `${height}%` }}
                                        ></div>
                                        <span className="text-[10px] font-bold text-slate-400 mt-3 uppercase">{item.label}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* ── TOP MENU TERLARIS ── */}
                    <div className="glass-card rounded-3xl p-7 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <Package size={18} className="text-orange-500" />
                            Menu Terlaris
                        </h3>
                        <div className="space-y-6">
                            {reportData.top_menu.map((menu, idx) => (
                                <div key={idx} className="flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center font-bold text-xs group-hover:bg-orange-500 group-hover:text-white transition-all">
                                            {idx + 1}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-800 leading-none">{menu.nama}</p>
                                            <p className="text-[10px] text-slate-400 font-medium mt-1 uppercase">{menu.qty} Transaksi</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-slate-800">Rp {menu.revenue.toLocaleString()}</p>
                                        <div className="w-20 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                                            <div
                                                className="h-full bg-orange-500 rounded-full"
                                                style={{ width: `${(menu.revenue / reportData.top_menu[0].revenue) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-8 py-3.5 rounded-2xl border-2 border-dashed border-slate-100 text-xs font-bold text-slate-400 hover:text-orange-500 hover:border-orange-200 transition-all">
                            Lihat Semua Data Menu
                        </button>
                    </div>
                </div>

                {/* ── FORECAST ACCURACY SECTION (AKURASI VS AKTUAL) ── */}
                <div className="glass-card rounded-3xl p-7 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <Target size={18} className="text-purple-600" />
                                Akurasi Prediksi AI vs Aktual
                            </h3>
                            <p className="text-xs text-slate-400 mt-0.5">Membandingkan estimasi Azure AutoML dengan realita penjualan</p>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-purple-600 bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
                            Azure OpenAI Engine
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-end h-48">
                        {accuracyData && accuracyData.map((data, i) => {
                            const max = Math.max(...accuracyData.map(d => Math.max(d.aktual, d.prediksi)));
                            return (
                                <div key={i} className="flex flex-col items-center gap-2 group">
                                    <div className="w-full flex gap-1 items-end justify-center h-32">
                                        {/* Bar Aktual */}
                                        <div
                                            className="w-4 bg-orange-500 rounded-t-md opacity-90 transition-all group-hover:scale-110"
                                            style={{ height: `${(data.aktual / max) * 100}%` }}
                                            title="Aktual"
                                        ></div>
                                        {/* Bar Prediksi */}
                                        <div
                                            className="w-4 bg-purple-400 rounded-t-md opacity-40 transition-all group-hover:opacity-80"
                                            style={{ height: `${(data.prediksi / max) * 100}%` }}
                                            title="Prediksi"
                                        ></div>
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">{data.date}</span>
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-6 flex gap-6 justify-center text-[10px] font-bold uppercase tracking-widest">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-orange-500 rounded-sm"></div>
                            <span className="text-slate-600">Penjualan Aktual</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-purple-400 opacity-40 rounded-sm"></div>
                            <span className="text-slate-600">Prediksi AI</span>
                        </div>
                    </div>
                </div>

                {/* ── EXPORT ACTION BAR ── */}
                <div className="glass-card rounded-3xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between border-l-4 border-l-orange-500 gap-6">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center shadow-inner">
                            <FileText size={28} />
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800">Ekspor Laporan Bisnis</h4>
                            <p className="text-xs text-slate-400">Gunakan data ini untuk audit bulanan atau pengajuan restok supplier.</p>
                        </div>
                    </div>
                    <div className="flex gap-3 w-full md:w-auto">
                        <button
                            onClick={() => handleExport('csv')}
                            className="flex-1 md:flex-none px-8 py-3.5 rounded-2xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-200"
                        >
                            <Download size={18} /> .CSV
                        </button>
                        <button
                            onClick={() => handleExport('pdf')}
                            className="flex-1 md:flex-none px-8 py-3.5 rounded-2xl bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-200"
                        >
                            <Download size={18} /> .PDF
                        </button>
                    </div>
                </div>
            </div>

            {/* ── TOAST NOTIFICATION ── */}
            {toast && (
                <div className={`fixed bottom-6 right-6 z-[60] anim-up flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl text-sm font-bold ${toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-slate-900 text-white'
                    }`}>
                    {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} className="text-orange-400" />}
                    {toast.msg}
                </div>
            )}
        </>
    );
};

export default LaporanPage;
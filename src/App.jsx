import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import Login from './pages/auth/Login';

// ── Pages yang sudah aktif berdasarkan struktur folder ──────────────────────────
import POSPage from './pages/pos/POSPage';
import DashboardPage from './pages/admin/DashboardPage';
import ProductPage from './pages/admin/ProductPage';
import SupplierPage from './pages/admin/SupplierPage';
import InventoryPage from './pages/admin/InventoryPage';
import TransaksiPage from './pages/admin/TransaksiPage';
import AIInsightPage from './pages/admin/AIInsightPage';
import LaporanPage from './pages/admin/LaporanPage';

// ── Pages yang belum ada filenya (tetap menggunakan placeholder) ───────────────
// import MutasiPage from './pages/admin/MutasiPage';
// import TeamPage from './pages/admin/TeamPage';
// import SettingsPage from './pages/admin/SettingsPage';

import {
  LayoutDashboard, ShoppingCart, LogOut, Package,
  ChevronDown, ChevronRight, ChevronLeft,
  History, Users2, Settings, FileText, Truck,
  ShieldCheck, Layout, BrainCircuit, ClipboardList,
  BarChart3, Layers, Sparkles, Activity
} from 'lucide-react';

// ══════════════════════════════════════════════════════════════════════════════
//  PLACEHOLDER — untuk halaman yang belum dibuat
// ══════════════════════════════════════════════════════════════════════════════
const Placeholder = ({ id, label, icon: Icon, description }) => (
  <div className="h-full min-h-[60vh] flex flex-col items-center justify-center text-center select-none anim-up">
    <div className="w-24 h-24 bg-orange-50 rounded-[2.5rem] flex items-center justify-center mb-8 border border-orange-100 shadow-sm">
      <Icon size={40} strokeWidth={1.2} className="text-orange-300" />
    </div>
    <h2 className="text-2xl font-black italic uppercase tracking-tighter text-slate-800 mb-3">
      {label}
    </h2>
    <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.2em] mb-2">
      {description || 'Halaman sedang dalam pengembangan'}
    </p>
    <div className="mt-6 px-5 py-2 bg-orange-500 rounded-full shadow-lg shadow-orange-500/20">
      <span className="text-[10px] font-black text-white uppercase tracking-widest">
        Module ID: {id}
      </span>
    </div>
  </div>
);
const buildMenu = () => [
  {
    id: 'dashboard',
    label: 'Overview',
    icon: LayoutDashboard,
    desc: 'Decision Intelligence Hub'
  },
  {
    id: 'inventory',
    label: 'Inventory',
    icon: Package,
    isGroup: true,
    children: [
      {
        id: 'daftar-produk',
        label: 'Master Produk',
        desc: 'Kelola menu & harga resep'
      },
      {
        id: 'stok-bahan',
        label: 'Stok Bahan Baku',
        desc: 'Real-time inventory level'
      },
      {
        id: 'riwayat-stok',
        label: 'Log Mutasi',
        desc: 'Audit trail pergerakan stok'
      },
    ]
  },
  {
    id: 'suppliers',
    label: 'Supply Chain',
    icon: Truck,
    desc: 'Vendor & Supplier Management'
  },
  {
    id: 'ai-insight',
    label: 'AI Insight',
    icon: BrainCircuit,
    desc: 'Prescriptive Analytics Engine',
    badge: 'AI'
  },
  {
    id: 'transaksi',
    label: 'Sales Journal',
    icon: History,
    desc: 'Riwayat transaksi POS'
  },
  {
    id: 'laporan',
    label: 'BI Reports',
    icon: BarChart3,
    desc: 'Business Intelligence & Analytics'
  },
  {
    id: 'pengguna',
    label: 'Team Member',
    icon: Users2,
    desc: 'Manajemen staf & hak akses'
  },
  {
    id: 'pengaturan',
    label: 'Settings',
    icon: Settings,
    desc: 'Konfigurasi warung & integrasi'
  },
];

// ══════════════════════════════════════════════════════════════════════════════
//  RENDERER — Map view ID ke komponen nyata
// ══════════════════════════════════════════════════════════════════════════════
const renderPage = (view) => {
  switch (view) {
    case 'dashboard': return <DashboardPage />;
    case 'daftar-produk': return <ProductPage />;
    case 'suppliers': return <SupplierPage />;
    case 'stok-bahan': return <InventoryPage />;
    case 'ai-insight': return <AIInsightPage />;
    case 'transaksi': return <TransaksiPage />;
    case 'laporan': return <LaporanPage />;

    // Halaman yang belum dibuat
    case 'riwayat-stok':
      return <Placeholder id="riwayat-stok" label="Log Mutasi" icon={ClipboardList} description="Audit trail pergerakan stok harian" />;
    case 'pengguna':
      return <Placeholder id="pengguna" label="Team Member" icon={Users2} description="Manajemen staf & role akses" />;
    case 'pengaturan':
      return <Placeholder id="pengaturan" label="Settings" icon={Settings} description="Konfigurasi warung, integrasi Telegram & Azure" />;

    default:
      return <Placeholder id={view} label={view} icon={Layout} />;
  }
};

const SidebarItem = ({ item, view, setView, openGroup, setOpenGroup, collapsed }) => {
  const isActive = view === item.id || (item.isGroup && item.children?.some(c => c.id === view));
  const isOpen = openGroup === item.id;

  if (item.isGroup) {
    return (
      <div>
        <button
          onClick={() => setOpenGroup(isOpen ? null : item.id)}
          className={`w-full flex items-center justify-between px-6 py-[14px] rounded-[1.6rem] transition-all duration-300 group ${isActive
            ? 'bg-orange-500 text-white shadow-xl shadow-orange-500/25'
            : 'text-slate-400 hover:bg-slate-50 hover:text-slate-800'
            }`}
        >
          <div className="flex items-center gap-4">
            <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            {!collapsed && <span className="text-[11px] font-black uppercase tracking-widest">{item.label}</span>}
          </div>
          {!collapsed && (
            <ChevronDown size={14} className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''} ${isActive ? 'text-white/70' : 'text-slate-300'}`} />
          )}
        </button>

        {isOpen && !collapsed && (
          <div className="mt-2 ml-4 space-y-1">
            {item.children.map(child => (
              <button
                key={child.id}
                onClick={() => setView(child.id)}
                className={`w-full text-left flex items-center gap-3 px-5 py-[11px] rounded-2xl transition-all duration-150 group ${view === child.id
                  ? 'bg-orange-50 text-orange-600'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                  }`}
              >
                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 transition-all ${view === child.id ? 'bg-orange-500 scale-125' : 'bg-slate-200 group-hover:bg-slate-300'}`} />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider leading-none">{child.label}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => setView(item.id)}
      className={`w-full flex items-center justify-between px-6 py-[14px] rounded-[1.6rem] transition-all duration-300 group ${isActive
        ? 'bg-orange-500 text-white shadow-xl shadow-orange-500/25'
        : 'text-slate-400 hover:bg-slate-50 hover:text-slate-800'
        }`}
    >
      <div className="flex items-center gap-4">
        <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
        {!collapsed && <span className="text-[11px] font-black uppercase tracking-widest">{item.label}</span>}
      </div>
      {!collapsed && item.badge && (
        <span className={`text-[8px] font-black px-2 py-0.5 rounded-full tracking-widest ${isActive ? 'bg-white/20 text-white' : 'bg-orange-100 text-orange-500'}`}>
          {item.badge}
        </span>
      )}
    </button>
  );
};

const Topbar = ({ view, menu }) => {
  const findLabel = (items, id) => {
    for (const item of items) {
      if (item.id === id) return { parent: null, label: item.label };
      if (item.children) {
        const child = item.children.find(c => c.id === id);
        if (child) return { parent: item.label, label: child.label };
      }
    }
    return { parent: null, label: id };
  };

  const { parent, label } = findLabel(menu, view);

  return (
    <div className="h-16 bg-white/70 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-10 shrink-0 sticky top-0 z-20">
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em]">
        <span className="text-slate-300">Enterprise Portal</span>
        <ChevronRight size={12} className="text-slate-200" />
        {parent && (
          <>
            <span className="text-slate-300">{parent}</span>
            <ChevronRight size={12} className="text-slate-200" />
          </>
        )}
        <span className="text-orange-500">{label}</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100 shadow-sm shadow-emerald-500/5">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Azure Connected</span>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  const { user, logout, loading } = useAuth();
  const [view, setView] = useState('dashboard');
  const [openGroup, setOpenGroup] = useState('inventory');
  const [collapsed, setCollapsed] = useState(false);

  const menu = buildMenu();

  const handleSetView = (id) => {
    setView(id);
    for (const item of menu) {
      if (item.isGroup && item.children?.some(c => c.id === id)) {
        setOpenGroup(item.id);
        break;
      }
    }
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-6">
        <div className="w-14 h-14 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        <div className="text-center">
          <h2 className="text-sm font-black text-slate-800 uppercase tracking-[0.3em]">WarungPintar.AI</h2>
          <p className="text-[9px] text-slate-300 italic uppercase tracking-[0.4em] mt-2">Loading Intelligence...</p>
        </div>
      </div>
    </div>
  );

  if (!user) return <Login />;

  if (view === 'pos') {
    return (
      <div className="h-screen w-screen overflow-hidden relative bg-slate-950">
        <POSPage />
        <button
          onClick={() => setView('dashboard')}
          className="fixed bottom-8 left-8 bg-white/90 backdrop-blur-md text-slate-900 shadow-2xl px-7 py-4 rounded-3xl flex items-center gap-3 hover:bg-orange-500 hover:text-white transition-all z-50 group border border-slate-100"
        >
          <ChevronLeft size={20} />
          <span className="text-[10px] font-black uppercase tracking-[0.25em]">Dashboard</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans overflow-hidden">
      <style>{`
        .anim-up { animation: slideUp 0.4s ease-out both; }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .sidebar-scroll::-webkit-scrollbar { width: 4px; }
        .sidebar-scroll::-webkit-scrollbar-thumb { background: #f1f5f9; border-radius: 10px; }
      `}</style>

      <aside className={`bg-white border-r border-slate-100 flex flex-col z-30 shrink-0 shadow-sm transition-all duration-300 ${collapsed ? 'w-[100px]' : 'w-[290px]'}`}>
        <div className={`flex items-center border-b border-slate-50 h-20 shrink-0 ${collapsed ? 'justify-center' : 'px-8 gap-4'}`}>
          <div className="w-11 h-11 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-500/30 shrink-0">
            <ShieldCheck size={24} strokeWidth={2.5} />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <h1 className="text-xl font-black text-slate-900 leading-none tracking-tighter uppercase italic">
                Warung<span className="text-orange-500">.AI</span>
              </h1>
              <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.25em] mt-1.5">Management Suite</p>
            </div>
          )}
        </div>

        <nav className="flex-1 px-4 py-8 space-y-1.5 sidebar-scroll overflow-y-auto">
          {menu.map(item => (
            <SidebarItem
              key={item.id}
              item={item}
              view={view}
              setView={handleSetView}
              openGroup={openGroup}
              setOpenGroup={setOpenGroup}
              collapsed={collapsed}
            />
          ))}

          <div className="pt-6 mt-6 border-t border-slate-50">
            <button
              onClick={() => setView('pos')}
              className={`w-full flex items-center bg-slate-900 text-white rounded-[2rem] shadow-xl hover:bg-orange-600 transition-all duration-300 active:scale-95 ${collapsed ? 'justify-center p-4' : 'gap-4 px-6 py-4.5'}`}
            >
              <ShoppingCart size={20} className="shrink-0 text-orange-400" strokeWidth={2.5} />
              {!collapsed && <span className="text-[11px] font-black uppercase tracking-[0.2em]">Open POS System</span>}
            </button>
          </div>
        </nav>

        <div className={`p-4 shrink-0 border-t border-slate-50 ${collapsed ? 'flex flex-col items-center gap-4' : ''}`}>
          {collapsed ? (
            <button onClick={logout} className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-orange-600 font-black text-xs hover:bg-red-50 hover:text-red-500 transition-all">
              {user.nama?.[0] ?? 'A'}
            </button>
          ) : (
            <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-3xl border border-slate-100 shadow-inner">
              <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white font-black italic text-base shadow-md shrink-0">
                {user.nama?.[0] ?? 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-black text-slate-800 truncate leading-none">{user.nama}</p>
                <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mt-1.5">{user.role}</p>
              </div>
              <button onClick={logout} className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all shrink-0">
                <LogOut size={16} />
              </button>
            </div>
          )}

          {!collapsed && (
            <button onClick={() => setCollapsed(true)} className="w-full mt-4 flex items-center justify-center gap-2 text-[9px] font-black text-slate-300 uppercase tracking-[0.3em] hover:text-orange-400 transition-colors">
              <ChevronLeft size={14} /> Collapse Sidebar
            </button>
          )}
          {collapsed && (
            <button onClick={() => setCollapsed(false)} className="text-slate-300 hover:text-orange-500 transition-colors">
              <ChevronRight size={20} />
            </button>
          )}
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar view={view} menu={menu} />
        <main className="flex-1 overflow-y-auto bg-[#fcfdfe]">
          <div className="p-10 max-w-[1500px] mx-auto">
            {renderPage(view)}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
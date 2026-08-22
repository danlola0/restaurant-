import React from 'react';
import {
  UtensilsCrossed,
  CheckCircle2,
  AlertCircle,
  Tags,
  Eye,
  QrCode,
  TrendingUp,
  Plus,
  ArrowUpRight,
  Sparkles,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { DashboardStats, Restaurant, Product, Category } from '../../types';
import { formatPrice } from '../../utils/format';

interface AdminDashboardProps {
  stats: DashboardStats;
  restaurant: Restaurant;
  products: Product[];
  categories: Category[];
  onNavigateToTab: (tab: any) => void;
  onOpenAddProduct: () => void;
  onToggleAvailability: (productId: string) => void;
}

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#ec4899', '#8b5cf6', '#06b6d4', '#f97316'];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  stats,
  restaurant,
  products,
  categories,
  onNavigateToTab,
  onOpenAddProduct,
  onToggleAvailability,
}) => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Tableau de bord</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Vue d’ensemble des activités, du menu et des consultations QR Code en temps réel.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigateToTab('qr-codes')}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
          >
            <QrCode className="w-4 h-4 text-amber-400" />
            <span>Générer QR Codes</span>
          </button>
          <button
            onClick={onOpenAddProduct}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un plat</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Total Products */}
        <div className="bg-slate-900/90 border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Plats</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">{stats.total_products}</span>
            <span className="text-xs text-slate-400">sur la carte</span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="text-emerald-400 font-medium flex items-center gap-0.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {stats.available_products} dispo
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-rose-400 font-medium flex items-center gap-0.5">
              <AlertCircle className="w-3.5 h-3.5" />
              {stats.unavailable_products} indispo
            </span>
          </div>
        </div>

        {/* Categories */}
        <div className="bg-slate-900/90 border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Catégories</span>
            <div className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center">
              <Tags className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">{stats.total_categories}</span>
            <span className="text-xs text-slate-400">sections actives</span>
          </div>
          <div className="mt-3 text-xs text-slate-400">
            Structure personnalisée du menu
          </div>
        </div>

        {/* Total Consultations */}
        <div className="bg-slate-900/90 border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Consultations</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">{stats.total_views}</span>
            <span className="text-xs text-emerald-400 font-bold">+{stats.views_today} auj.</span>
          </div>
          <div className="mt-3 text-xs text-slate-400 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>Trafic dynamique en temps réel</span>
          </div>
        </div>

        {/* Total Scans QR */}
        <div className="bg-slate-900/90 border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Scans QR Tables</span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">{stats.total_scans}</span>
            <span className="text-xs text-purple-300 font-bold">+{stats.scans_today} auj.</span>
          </div>
          <div className="mt-3 text-xs text-slate-400">
            Depuis les QR codes physiques
          </div>
        </div>
      </div>

      {/* Traffic Chart & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Traffic Area Chart (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-white">Activité & Consultations de la Journée</h3>
              <p className="text-xs text-slate-400">Volume de consultations du menu et scans QR par créneau horaire</p>
            </div>
            <span className="text-xs bg-slate-800 text-amber-300 px-2.5 py-1 rounded-lg border border-slate-700 font-semibold">
              Aujourd’hui
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.hourly_traffic} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorScans" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="hour" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Area type="monotone" dataKey="views" name="Consultations" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorViews)" />
                <Area type="monotone" dataKey="scans" name="Scans QR" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorScans)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown (1 col) */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-white">Popularité par Catégorie</h3>
            <p className="text-xs text-slate-400 mb-4">Répartition des vues selon les rayons</p>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.views_by_category}
                    dataKey="count"
                    nameKey="category_name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {stats.views_by_category.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-1.5 mt-2">
            {stats.views_by_category.slice(0, 4).map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="text-slate-300 truncate max-w-[140px]">{cat.category_name}</span>
                </div>
                <span className="text-slate-400 font-semibold">{cat.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Popular Dishes with Quick Availability Toggles */}
      <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Articles les Plus Consultés</span>
            </h3>
            <p className="text-xs text-slate-400">Articles vedettes avec commutateur instantané de disponibilité</p>
          </div>
          <button
            onClick={() => onNavigateToTab('products')}
            className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
          >
            <span>Voir tous les articles</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {stats.popular_products.map((item) => (
            <div
              key={item.id}
              className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3 flex items-center justify-between gap-3 hover:border-slate-600 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-12 h-12 rounded-lg object-cover bg-slate-900 shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-[10px] text-amber-400 uppercase font-semibold block truncate">
                    {item.category_name}
                  </span>
                  <h4 className="font-bold text-xs text-white truncate">{item.name}</h4>
                  <span className="text-xs font-semibold text-slate-300">
                    {formatPrice(item.price, restaurant.currency)}
                  </span>
                </div>
              </div>

              {/* Instant 1-Click Availability Toggle */}
              <div className="flex flex-col items-end gap-1 shrink-0">
                <button
                  onClick={() => onToggleAvailability(item.id)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full transition flex items-center gap-1 ${
                    item.is_available
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60 hover:bg-emerald-900'
                      : 'bg-rose-950 text-rose-300 border border-rose-700/60 hover:bg-rose-900'
                  }`}
                  title="Cliquer pour basculer Disponible / Indisponible"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${item.is_available ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                  <span>{item.is_available ? 'Disponible' : 'Indisponible'}</span>
                </button>
                <span className="text-[10px] text-slate-400">{item.views} vues</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Tags,
  QrCode,
  BarChart3,
  Users,
  Settings,
  Eye,
  LogOut,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { User, Restaurant } from '../../types';

export type AdminTab =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'qr-codes'
  | 'statistics'
  | 'users'
  | 'settings';

interface AdminLayoutProps {
  currentTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  currentUser: User;
  currentRestaurant: Restaurant;
  onPreviewMenu: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentTab,
  onSelectTab,
  currentUser,
  currentRestaurant,
  onPreviewMenu,
  onLogout,
  children,
}) => {
  const isSuperAdmin = currentUser.role === 'super_admin';
  const isAdmin = currentUser.role === 'admin' || isSuperAdmin;
  const isEmployee = currentUser.role === 'employee';

  const navItems = [
    { id: 'dashboard' as AdminTab, label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'products' as AdminTab, label: 'Gestion des articles', icon: UtensilsCrossed },
    { id: 'categories' as AdminTab, label: 'Catégories', icon: Tags },
    { id: 'qr-codes' as AdminTab, label: 'Générateur QR Codes', icon: QrCode },
    { id: 'statistics' as AdminTab, label: 'Statistiques & Trafic', icon: BarChart3 },
    ...(isAdmin ? [{ id: 'users' as AdminTab, label: 'Utilisateurs & Rôles', icon: Users }] : []),
    ...(isAdmin ? [{ id: 'settings' as AdminTab, label: 'Paramètres Restaurant', icon: Settings }] : []),
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Mobile Top Navigation */}
      <div className="md:hidden bg-slate-900 border-b border-slate-800 p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 font-bold">
            <QrCode className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-sm text-white block leading-tight">{currentRestaurant.name}</span>
            <span className="text-[10px] text-amber-400 font-semibold capitalize">{currentUser.role.replace('_', ' ')}</span>
          </div>
        </div>
        <button
          onClick={onPreviewMenu}
          className="flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 px-3 py-1.5 rounded-lg border border-slate-700"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Voir le Menu</span>
        </button>
      </div>

      {/* Mobile Horizontal Tabs */}
      <div className="md:hidden bg-slate-900/90 border-b border-slate-800 overflow-x-auto flex gap-1 p-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                isActive
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800/90 p-4 shrink-0">
        {/* Restaurant Header Badge */}
        <div className="pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <img
              src={currentRestaurant.logo}
              alt={currentRestaurant.name}
              className="w-10 h-10 rounded-xl object-cover border border-amber-500/40"
            />
            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-sm text-white truncate leading-tight">
                {currentRestaurant.name}
              </h3>
              <p className="text-[11px] text-slate-400 truncate">Espace Administrateur</p>
            </div>
          </div>

          <button
            onClick={onPreviewMenu}
            className="mt-3 w-full py-2 px-3 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-semibold text-xs rounded-xl border border-amber-500/30 flex items-center justify-center gap-2 transition"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Consulter le Menu Public</span>
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 space-y-1">
          <p className="text-[10px] font-bold text-slate-300 uppercase tracking-wider px-3 mb-2">
            Gestion & Outils
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Card & Logout */}
        <div className="pt-4 border-t border-slate-800 mt-auto">
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-800/50 border border-slate-700/50">
            {currentUser.avatar_url ? (
              <img
                src={currentUser.avatar_url}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover border border-amber-400"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-xs">
                {currentUser.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{currentUser.name}</p>
              <span className="text-[10px] text-amber-400 capitalize block truncate">
                {currentUser.role.replace('_', ' ')}
              </span>
            </div>
            <button
              onClick={onLogout}
              className="text-slate-400 hover:text-rose-400 p-1 transition"
              title="Déconnexion"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto max-h-screen">
        <main className="p-4 sm:p-6 lg:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
};

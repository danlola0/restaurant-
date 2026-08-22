import React, { useState } from 'react';
import {
  QrCode,
  ShieldAlert,
  Smartphone,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { Restaurant, QRCodeTable, User } from '../../types';

interface NavbarProps {
  currentView: 'menu' | 'admin';
  onNavigate: (view: 'menu' | 'admin') => void;
  restaurants: Restaurant[];
  currentRestaurant: Restaurant;
  onSelectRestaurant: (restaurant: Restaurant) => void;
  tables: QRCodeTable[];
  selectedTable: QRCodeTable | null;
  onSelectTable: (table: QRCodeTable | null) => void;
  currentUser: User | null;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  restaurants,
  currentRestaurant,
  onSelectRestaurant,
  tables,
  selectedTable,
  onSelectTable,
  currentUser,
  onOpenLogin,
  onLogout,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
        {/* Brand & Identity */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-amber-500/20 shrink-0">
            <QrCode className="w-4 h-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="leading-tight text-white font-extrabold text-sm sm:text-base font-serif truncate">
              {currentRestaurant.name}
            </span>
            <span className="text-[9px] sm:text-[10px] text-amber-400 font-medium truncate">
              Menu Digital & QR
            </span>
          </div>
        </div>

        {/* View Mode Toggle: Menu vs Admin */}
        <div className="flex items-center bg-slate-800/90 p-0.5 rounded-xl border border-slate-700/60 shrink-0">
          <button
            onClick={() => onNavigate('menu')}
            className={`flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              currentView === 'menu'
                ? 'bg-amber-500 text-slate-950 shadow-sm font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
            title="Consulter le menu client"
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span>Menu</span>
          </button>
          <button
            onClick={() => onNavigate('admin')}
            className={`flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              currentView === 'admin'
                ? 'bg-amber-500 text-slate-950 shadow-sm font-bold'
                : 'text-slate-300 hover:text-white'
            }`}
            title="Espace administration"
          >
            <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
            <span>Admin</span>
          </button>
        </div>

        {/* Right Tools & Auth */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Table simulation on Menu view */}
          {currentView === 'menu' && tables.length > 0 && (
            <div className="relative">
              <select
                value={selectedTable?.id || 'none'}
                onChange={(e) => {
                  if (e.target.value === 'none') {
                    onSelectTable(null);
                  } else {
                    const t = tables.find((item) => item.id === e.target.value);
                    if (t) onSelectTable(t);
                  }
                }}
                className="bg-slate-800 text-amber-300 font-semibold px-2 py-1 rounded-lg border border-slate-700 text-[11px] focus:outline-none cursor-pointer max-w-[90px] sm:max-w-[140px] truncate"
                aria-label="Sélectionner une table"
              >
                <option value="none" className="bg-slate-900 text-slate-200">
                  Vue Directe
                </option>
                {tables.map((tbl) => (
                  <option key={tbl.id} value={tbl.id} className="bg-slate-900 text-slate-200">
                    Table {tbl.table_number}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Auth State */}
          {currentUser ? (
            <button
              onClick={onLogout}
              className="text-[11px] text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 p-1.5 sm:px-2.5 sm:py-1 rounded-lg border border-slate-700 transition flex items-center gap-1"
              title="Se déconnecter"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden md:inline">Quitter</span>
            </button>
          ) : (
            <button
              onClick={onOpenLogin}
              className="flex items-center gap-1 text-[11px] font-medium text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 px-2 py-1 rounded-lg border border-amber-500/30 transition"
              title="Connexion gérant"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Gérant</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

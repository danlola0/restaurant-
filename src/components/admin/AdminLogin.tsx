import React, { useState } from 'react';
import { QrCode, Lock, Mail, ShieldAlert, Sparkles, UserCheck, Shield } from 'lucide-react';
import { User, Restaurant } from '../../types';

interface AdminLoginProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User, restaurant: Restaurant) => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  const [email, setEmail] = useState('admin@umoja-restaurant.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Identifiants incorrects');
      }

      const data = await res.json();
      onLoginSuccess(data.user, data.restaurant);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la connexion');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (quickEmail: string) => {
    setEmail(quickEmail);
    setPassword('password123');
    setTimeout(() => {
      // Trigger login
      setIsLoading(true);
      fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: quickEmail, password: 'password123' }),
      })
        .then((r) => r.json())
        .then((data) => {
          onLoginSuccess(data.user, data.restaurant);
          onClose();
        })
        .finally(() => setIsLoading(false));
    }, 50);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700/90 rounded-3xl max-w-md w-full p-6 sm:p-8 text-slate-100 shadow-2xl relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 text-sm font-bold"
        >
          ✕
        </button>

        {/* Brand Icon */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 mx-auto flex items-center justify-center font-bold shadow-lg shadow-amber-500/20 mb-3">
            <QrCode className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white font-serif">Espace Gestion Umoja</h2>
          <p className="text-xs text-slate-400 mt-1">
            Connectez-vous pour piloter la carte, les prix et les disponibilités
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-rose-950/80 border border-rose-700 text-rose-200 text-xs p-3 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold uppercase mb-1">
              Email Professionnel
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@umoja-restaurant.com"
                className="w-full bg-slate-800 text-white text-sm pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold uppercase mb-1">
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-800 text-white text-sm pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2 mt-2"
          >
            {isLoading ? 'Connexion en cours...' : 'Se Connecter'}
          </button>
        </form>

        {/* 1-Click Demo Accounts Switcher */}
        <div className="mt-6 pt-5 border-t border-slate-800">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 text-center">
            Accès Rapide Démonstration
          </p>
          <div className="grid grid-cols-3 gap-2 text-[10px]">
            <button
              onClick={() => handleQuickLogin('admin@umoja-restaurant.com')}
              className="p-2 bg-slate-800/80 hover:bg-slate-800 text-amber-300 rounded-xl border border-slate-700 font-semibold flex flex-col items-center gap-1 transition text-center"
            >
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              <span>Super Admin</span>
            </button>
            <button
              onClick={() => handleQuickLogin('manager@umoja-restaurant.com')}
              className="p-2 bg-slate-800/80 hover:bg-slate-800 text-sky-300 rounded-xl border border-slate-700 font-semibold flex flex-col items-center gap-1 transition text-center"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-sky-400" />
              <span>Gérant</span>
            </button>
            <button
              onClick={() => handleQuickLogin('serveur@umoja-restaurant.com')}
              className="p-2 bg-slate-800/80 hover:bg-slate-800 text-emerald-300 rounded-xl border border-slate-700 font-semibold flex flex-col items-center gap-1 transition text-center"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Serveur</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

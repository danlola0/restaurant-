import React, { useState } from 'react';
import { Users, Plus, ShieldCheck, UserCheck, Trash2, KeyRound, Check, Shield } from 'lucide-react';
import { User, Role } from '../../types';
import { formatDate } from '../../utils/format';

interface UserManagementProps {
  users: User[];
  currentUser: User;
  onAddUser: (data: Partial<User>) => Promise<void>;
  onDeleteUser: (id: string) => Promise<void>;
}

export const UserManagement: React.FC<UserManagementProps> = ({
  users,
  currentUser,
  onAddUser,
  onDeleteUser,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('employee');

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    await onAddUser({
      name: name.trim(),
      email: email.trim(),
      role,
    });

    setName('');
    setEmail('');
    setRole('employee');
    setIsModalOpen(false);
  };

  const getRoleBadge = (r: Role) => {
    switch (r) {
      case 'super_admin':
        return (
          <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
            <Shield className="w-3 h-3 text-amber-400" />
            <span>Super Administrateur</span>
          </span>
        );
      case 'admin':
        return (
          <span className="bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-sky-400" />
            <span>Administrateur</span>
          </span>
        );
      case 'employee':
        return (
          <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
            <UserCheck className="w-3 h-3 text-emerald-400" />
            <span>Employé / Serveur</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Utilisateurs & Contrôle d’Accès (RBAC)</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Gérez les membres de l’équipe du restaurant et leurs niveaux d’autorisations.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un Collaborateur</span>
        </button>
      </div>

      {/* Permissions Guide Info Box */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-amber-400 font-bold">
            <Shield className="w-4 h-4" />
            <span>Super Administrateur</span>
          </div>
          <p className="text-slate-400">
            Accès total : gestion des utilisateurs, restaurants, paramètres, articles, catégories, QR codes et finances.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-sky-400 font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Administrateur / Manager</span>
          </div>
          <p className="text-slate-400">
            Gestion du menu, modification des prix, création de catégories et suivi des statistiques en temps réel.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <UserCheck className="w-4 h-4" />
            <span>Employé / Serveur</span>
          </div>
          <p className="text-slate-400">
            Commutation rapide des disponibilités (disponible / rupture de stock) et consultation du menu.
          </p>
        </div>
      </div>

      {/* Users List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="divide-y divide-slate-800">
          {users.map((user) => {
            const isSelf = user.id === currentUser.id;

            return (
              <div
                key={user.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/40 transition"
              >
                <div className="flex items-center gap-3.5">
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.name}
                      className="w-10 h-10 rounded-xl object-cover bg-slate-800 border border-slate-700"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-slate-800 text-amber-400 font-bold flex items-center justify-center border border-slate-700">
                      {user.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-white">{user.name}</h4>
                      {isSelf && (
                        <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700">
                          (Vous)
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">{user.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  {getRoleBadge(user.role)}

                  {!isSelf && (
                    <button
                      onClick={() => {
                        if (confirm(`Supprimer l'accès de "${user.name}" ?`)) {
                          onDeleteUser(user.id);
                        }
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition"
                      title="Supprimer l'utilisateur"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 text-slate-100 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-amber-400" />
              <span>Nouveau Collaborateur</span>
            </h2>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">
                  Nom complet *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex : Patrick Lubamba"
                  className="w-full bg-slate-800 text-white text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">
                  Adresse Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ex : patrick@resto.cd"
                  className="w-full bg-slate-800 text-white text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">
                  Rôle & Droits d'Accès *
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="w-full bg-slate-800 text-white text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500"
                >
                  <option value="employee">Employé / Serveur (Disponibilités & Consultation)</option>
                  <option value="admin">Administrateur (Gestion Plats, Prix, Catégories)</option>
                  <option value="super_admin">Super Administrateur (Accès Intégral)</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl border border-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-500/20"
                >
                  Ajouter l'utilisateur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

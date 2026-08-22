import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowUpDown,
  DollarSign,
  Check,
  X,
  Clock,
} from 'lucide-react';
import { Product, Category, Currency } from '../../types';
import { formatPrice } from '../../utils/format';

interface ProductManagementProps {
  products: Product[];
  categories: Category[];
  currency: Currency;
  onAddProduct: () => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onToggleAvailability: (id: string) => void;
  onQuickUpdatePrice: (id: string, price: number) => void;
}

export const ProductManagement: React.FC<ProductManagementProps> = ({
  products,
  categories,
  currency,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onToggleAvailability,
  onQuickUpdatePrice,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'unavailable'>('all');
  
  // Quick inline price editing state
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState<string>('');

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategoryId !== 'all' && p.category_id !== selectedCategoryId) {
        return false;
      }
      if (availabilityFilter === 'available' && !p.is_available) return false;
      if (availabilityFilter === 'unavailable' && p.is_available) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = p.name.toLowerCase().includes(q);
        const matchDesc = p.description.toLowerCase().includes(q);
        if (!matchName && !matchDesc) return false;
      }
      return true;
    });
  }, [products, selectedCategoryId, availabilityFilter, searchQuery]);

  const handleStartEditPrice = (product: Product) => {
    setEditingPriceId(product.id);
    setEditingPriceValue(String(product.price));
  };

  const handleSavePrice = (id: string) => {
    const num = Number(editingPriceValue);
    if (!isNaN(num) && num >= 0) {
      onQuickUpdatePrice(id, num);
    }
    setEditingPriceId(null);
  };

  const getCategoryName = (catId: string) => {
    return categories.find((c) => c.id === catId)?.name || 'Non classé';
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Gestion des Articles</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Ajoutez, modifiez les prix en temps réel et activez/désactivez la disponibilité en 1 clic.
          </p>
        </div>

        <button
          onClick={onAddProduct}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un Article</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un plat..."
            className="w-full bg-slate-800 text-slate-100 text-xs pl-9 pr-4 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Category Filter */}
          <select
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            className="bg-slate-800 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            <option value="all">Toutes les catégories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Availability Filter */}
          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value as any)}
            className="bg-slate-800 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            <option value="all">Tous les états</option>
            <option value="available">🟢 Disponibles uniquement</option>
            <option value="unavailable">🔴 Indisponibles uniquement</option>
          </select>

          <span className="text-xs text-slate-400 font-medium ml-auto md:ml-2">
            {filteredProducts.length} article{filteredProducts.length > 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Products Table (Desktop) & Cards (Mobile) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-700/80">
              <tr>
                <th className="py-3.5 px-4 font-bold">Article</th>
                <th className="py-3.5 px-4 font-bold">Catégorie</th>
                <th className="py-3.5 px-4 font-bold">Prix Public</th>
                <th className="py-3.5 px-4 font-bold text-center">Disponibilité (1-Clic)</th>
                <th className="py-3.5 px-4 font-bold text-center">Vues</th>
                <th className="py-3.5 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-slate-800/40 transition">
                  {/* Photo & Name */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-12 h-12 rounded-xl object-cover bg-slate-950 border border-slate-800 shrink-0"
                      />
                      <div className="min-w-0 max-w-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white text-sm truncate">{product.name}</span>
                          {product.is_featured && (
                            <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-1.5 py-0.5 rounded border border-amber-500/30 shrink-0">
                              Vedette
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">{product.description}</p>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="py-3.5 px-4">
                    <span className="bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700 font-medium text-[11px]">
                      {getCategoryName(product.category_id)}
                    </span>
                  </td>

                  {/* Price with Quick Inline Edit */}
                  <td className="py-3.5 px-4 font-semibold text-white">
                    {editingPriceId === product.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={editingPriceValue}
                          onChange={(e) => setEditingPriceValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSavePrice(product.id);
                            if (e.key === 'Escape') setEditingPriceId(null);
                          }}
                          autoFocus
                          className="w-24 bg-slate-800 text-amber-300 font-bold px-2 py-1 rounded-lg border border-amber-500 text-xs focus:outline-none"
                        />
                        <button
                          onClick={() => handleSavePrice(product.id)}
                          className="p-1 bg-amber-500 text-slate-950 rounded hover:bg-amber-400"
                          title="Valider le prix"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setEditingPriceId(null)}
                          className="p-1 bg-slate-800 text-slate-400 rounded hover:text-white"
                          title="Annuler"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => handleStartEditPrice(product)}
                        className="group flex items-center gap-1.5 cursor-pointer hover:text-amber-400 transition"
                        title="Cliquer pour modifier rapidement le prix"
                      >
                        <span className="text-sm font-black text-amber-400">
                          {formatPrice(product.price, currency)}
                        </span>
                        <Edit2 className="w-3 h-3 text-slate-500 opacity-0 group-hover:opacity-100 transition" />
                      </div>
                    )}
                  </td>

                  {/* Instant Availability Toggle Button */}
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => onToggleAvailability(product.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition shadow-sm ${
                        product.is_available
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 hover:bg-emerald-900'
                          : 'bg-rose-950/80 text-rose-300 border border-rose-700/60 hover:bg-rose-900'
                      }`}
                      title="Cliquer pour changer immédiatement la disponibilité sur le menu QR"
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          product.is_available ? 'bg-emerald-400' : 'bg-rose-500'
                        }`}
                      />
                      <span>{product.is_available ? 'Disponible' : 'Indisponible'}</span>
                    </button>
                  </td>

                  {/* Views */}
                  <td className="py-3.5 px-4 text-center text-slate-400 font-medium">
                    {product.views_count || 0}
                  </td>

                  {/* Action buttons */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onEditProduct(product)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 rounded-lg border border-slate-700 transition"
                        title="Modifier la fiche complète"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Supprimer l'article "${product.name}" ?`)) {
                            onDeleteProduct(product.id);
                          }
                        }}
                        className="p-1.5 bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 rounded-lg border border-slate-700 transition"
                        title="Supprimer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards View */}
        <div className="lg:hidden divide-y divide-slate-800">
          {filteredProducts.map((product) => (
            <div key={product.id} className="p-4 space-y-3">
              <div className="flex items-start gap-3">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-16 h-16 rounded-xl object-cover bg-slate-950 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-amber-400 uppercase font-semibold">
                      {getCategoryName(product.category_id)}
                    </span>
                    <button
                      onClick={() => onToggleAvailability(product.id)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                        product.is_available
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                          : 'bg-rose-950 text-rose-300 border border-rose-700/60'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${product.is_available ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                      <span>{product.is_available ? 'Dispo' : 'Indispo'}</span>
                    </button>
                  </div>
                  <h4 className="font-bold text-sm text-white truncate mt-0.5">{product.name}</h4>
                  <span className="text-sm font-black text-amber-400 block mt-1">
                    {formatPrice(product.price, currency)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                <span className="text-xs text-slate-400">
                  {product.views_count || 0} consultations
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onEditProduct(product)}
                    className="px-3 py-1.5 bg-slate-800 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 flex items-center gap-1"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Modifier</span>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Supprimer "${product.name}" ?`)) {
                        onDeleteProduct(product.id);
                      }
                    }}
                    className="p-1.5 bg-slate-800 text-rose-400 rounded-lg border border-slate-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="p-8 text-center text-slate-400 text-sm">
            Aucun article correspondant aux filtres.
          </div>
        )}
      </div>
    </div>
  );
};

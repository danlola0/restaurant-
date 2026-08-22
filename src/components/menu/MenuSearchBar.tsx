import React from 'react';
import { Search, X, SlidersHorizontal, Check } from 'lucide-react';

interface MenuSearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedFilter: string;
  onSelectFilter: (filter: string) => void;
}

const FILTER_TAGS = [
  { id: 'all', label: 'Tout' },
  { id: 'featured', label: '⭐ Recommandés' },
  { id: 'halal', label: 'Halal' },
  { id: 'vege', label: 'Végétarien' },
  { id: 'poisson', label: 'Poisson Frais' },
  { id: 'grill', label: 'Grillades' },
];

export const MenuSearchBar: React.FC<MenuSearchBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedFilter,
  onSelectFilter,
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 pt-4 pb-2 space-y-2.5">
      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Rechercher un plat, ingrédient (ex: poulet, capitaine, aloko, burger)..."
          className="w-full bg-slate-900/90 text-slate-100 placeholder-slate-400 text-sm pl-10 pr-10 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition shadow-inner"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
            aria-label="Effacer la recherche"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Quick Filter Badges */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5" style={{ scrollbarWidth: 'none' }}>
        {FILTER_TAGS.map((tag) => {
          const isActive = selectedFilter === tag.id;
          return (
            <button
              key={tag.id}
              onClick={() => onSelectFilter(tag.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all shrink-0 border ${
                isActive
                  ? 'bg-slate-800 text-amber-300 border-amber-500/50 font-semibold'
                  : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {tag.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

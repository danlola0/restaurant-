import React, { useRef } from 'react';
import {
  Utensils,
  Flame,
  Fish,
  Beef,
  Pizza,
  Salad,
  Cake,
  Wine,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Category, Product } from '../../types';

interface MenuCategoryBarProps {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  products: Product[];
}

const ICON_MAP: Record<string, React.ReactNode> = {
  Utensils: <Utensils className="w-4 h-4" />,
  Flame: <Flame className="w-4 h-4" />,
  Fish: <Fish className="w-4 h-4" />,
  Beef: <Beef className="w-4 h-4" />,
  Pizza: <Pizza className="w-4 h-4" />,
  Salad: <Salad className="w-4 h-4" />,
  Cake: <Cake className="w-4 h-4" />,
  Wine: <Wine className="w-4 h-4" />,
};

export const MenuCategoryBar: React.FC<MenuCategoryBarProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  products,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const offset = direction === 'left' ? -200 : 200;
      scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  const totalProducts = products.length;

  return (
    <div className="sticky top-14 sm:top-16 z-30 bg-slate-950/95 backdrop-blur-md border-b border-slate-800/80 py-2.5 shadow-sm">
      <div className="max-w-4xl mx-auto px-3 relative flex items-center">
        {/* Scroll Left Button */}
        <button
          onClick={() => scroll('left')}
          className="hidden sm:flex p-1.5 rounded-full bg-slate-800/90 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700 shadow shrink-0 mr-1.5 z-10"
          aria-label="Défiler vers la gauche"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Scrollable Categories Track */}
        <div
          ref={scrollContainerRef}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-1 flex-1 px-1"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {/* "Tous" Pill */}
          <button
            onClick={() => onSelectCategory(null)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 shadow-sm border ${
              selectedCategoryId === null
                ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-amber-500/20'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Tous les plats</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                selectedCategoryId === null
                  ? 'bg-slate-950/20 text-slate-950'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {totalProducts}
            </span>
          </button>

          {/* Individual Category Buttons */}
          {categories.map((cat) => {
            const count = products.filter((p) => p.category_id === cat.id).length;
            const isSelected = selectedCategoryId === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 border ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {cat.icon && ICON_MAP[cat.icon] ? (
                  <span className={isSelected ? 'text-slate-950' : 'text-amber-400'}>
                    {ICON_MAP[cat.icon]}
                  </span>
                ) : (
                  <Utensils className={`w-3.5 h-3.5 ${isSelected ? 'text-slate-950' : 'text-amber-400'}`} />
                )}
                <span>{cat.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    isSelected
                      ? 'bg-slate-950/20 text-slate-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scroll Right Button */}
        <button
          onClick={() => scroll('right')}
          className="hidden sm:flex p-1.5 rounded-full bg-slate-800/90 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700 shadow shrink-0 ml-1.5 z-10"
          aria-label="Défiler vers la droite"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

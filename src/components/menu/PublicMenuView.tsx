import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Utensils,
  SearchX,
  PhoneCall,
  LayoutGrid,
  List,
} from 'lucide-react';
import { Restaurant, Category, Product, QRCodeTable } from '../../types';
import { RestaurantHeader } from './RestaurantHeader';
import { MenuCategoryBar } from './MenuCategoryBar';
import { MenuSearchBar } from './MenuSearchBar';
import { ProductCard } from './ProductCard';
import { ProductDetailModal } from './ProductDetailModal';

interface PublicMenuViewProps {
  restaurant: Restaurant;
  categories: Category[];
  products: Product[];
  activeTable?: QRCodeTable | null;
  onProductViewed?: (productId: string) => void;
}

export const PublicMenuView: React.FC<PublicMenuViewProps> = ({
  restaurant,
  categories,
  products,
  activeTable,
  onProductViewed,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [viewMode, setViewMode] = useState<'compact' | 'visual'>('compact');

  // Filter products based on category, search, and tags
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Category filter
      if (selectedCategoryId && product.category_id !== selectedCategoryId) {
        return false;
      }

      // Search Query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesDesc = product.description.toLowerCase().includes(query);
        const matchesTags = product.tags?.some((t) => t.toLowerCase().includes(query));
        if (!matchesName && !matchesDesc && !matchesTags) {
          return false;
        }
      }

      // Tag filter
      if (selectedFilter === 'featured' && !product.is_featured) return false;
      if (selectedFilter === 'halal' && !product.tags?.some((t) => t.toLowerCase().includes('halal'))) return false;
      if (selectedFilter === 'vege' && !product.tags?.some((t) => t.toLowerCase().includes('végé') || t.toLowerCase().includes('vege'))) return false;
      if (selectedFilter === 'poisson' && !product.category_id.includes('poisson') && !product.tags?.some((t) => t.toLowerCase().includes('poisson'))) return false;
      if (selectedFilter === 'grill' && !product.tags?.some((t) => t.toLowerCase().includes('grill') || t.toLowerCase().includes('brais'))) return false;

      return true;
    });
  }, [products, selectedCategoryId, searchQuery, selectedFilter]);

  const handleOpenProduct = (product: Product) => {
    setSelectedProduct(product);
    if (onProductViewed) {
      onProductViewed(product.id);
    }
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name;
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col font-sans pb-20">
      {/* Restaurant Header & Welcome */}
      <RestaurantHeader restaurant={restaurant} table={activeTable} />

      {/* Sticky Category Bar */}
      <MenuCategoryBar
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={(id) => {
          setSelectedCategoryId(id);
        }}
        products={products}
      />

      {/* Search & Tag Filter Bar */}
      <MenuSearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedFilter={selectedFilter}
        onSelectFilter={setSelectedFilter}
      />

      {/* Product List Section */}
      <main className="max-w-4xl mx-auto w-full px-3 sm:px-4 pt-1 flex-1">
        {/* Results Bar & View Toggle */}
        <div className="flex items-center justify-between py-2 border-b border-slate-900 mb-3">
          <div className="flex items-center gap-1.5 min-w-0">
            {selectedCategoryId ? (
              <>
                <Utensils className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <h2 className="text-xs sm:text-sm font-bold text-white truncate">
                  {getCategoryName(selectedCategoryId)}
                </h2>
              </>
            ) : searchQuery ? (
              <h2 className="text-xs sm:text-sm font-bold text-white truncate">
                « {searchQuery} »
              </h2>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <h2 className="text-xs sm:text-sm font-bold text-white">
                  Toute la Carte
                </h2>
              </>
            )}
            <span className="text-[10px] text-slate-400 font-medium">
              ({filteredProducts.length})
            </span>
          </div>

          {/* Compact / Grid Display Switcher */}
          <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800 shrink-0">
            <button
              onClick={() => setViewMode('compact')}
              className={`p-1.5 rounded-md transition ${
                viewMode === 'compact'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Vue liste compacte (rapide sur mobile)"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('visual')}
              className={`p-1.5 rounded-md transition ${
                viewMode === 'visual'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Vue visuelle (grandes photos)"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Products List/Grid */}
        {filteredProducts.length > 0 ? (
          <div
            className={
              viewMode === 'compact'
                ? 'grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3'
                : 'grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4'
            }
          >
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={restaurant.currency}
                categoryName={getCategoryName(product.category_id)}
                onOpenDetails={handleOpenProduct}
                viewMode={viewMode}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="bg-slate-900/60 rounded-2xl p-6 text-center border border-slate-800 my-4">
            <div className="w-12 h-12 rounded-xl bg-slate-800 text-slate-400 mx-auto flex items-center justify-center mb-3">
              <SearchX className="w-6 h-6 text-amber-400" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">Aucun plat trouvé</h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto mb-4">
              Essayez un autre mot-clé ou réinitialisez vos filtres.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategoryId(null);
                setSelectedFilter('all');
              }}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition"
            >
              Voir tous les plats
            </button>
          </div>
        )}
      </main>

      {/* Customer Table Floating Action Bar */}
      {activeTable && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-md bg-slate-900/95 backdrop-blur-md border border-amber-500/40 rounded-2xl p-2.5 shadow-2xl flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-black text-xs shrink-0">
              {activeTable.table_number}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white text-xs truncate">Table {activeTable.table_number}</p>
              <p className="text-[10px] text-slate-400 truncate">{activeTable.location_area}</p>
            </div>
          </div>
          <a
            href={`tel:${restaurant.phone}`}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition flex items-center gap-1.5 shrink-0 shadow-md shadow-amber-500/20 text-xs"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Appeler Serveur</span>
          </a>
        </div>
      )}

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        currency={restaurant.currency}
        categoryName={selectedProduct ? getCategoryName(selectedProduct.category_id) : undefined}
        onClose={() => setSelectedProduct(null)}
      />

      {/* Footer */}
      <footer className="mt-8 pt-6 border-t border-slate-900 text-center text-xs text-slate-400 max-w-4xl mx-auto px-4 w-full">
        <p className="font-semibold text-slate-300">{restaurant.name}</p>
        <p className="mt-0.5 text-[11px] text-slate-400">{restaurant.address}</p>
        <p className="text-[11px] text-amber-400 font-semibold mt-0.5">{restaurant.phone}</p>
        <div className="mt-3 pt-3 border-t border-slate-900 flex items-center justify-center gap-1 text-[10px] text-slate-400">
          <span>danlola service contact +243 823263196</span>
        </div>
      </footer>
    </div>
  );
};

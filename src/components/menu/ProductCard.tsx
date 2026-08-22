import React from 'react';
import { Clock, AlertCircle, Sparkles, ChevronRight } from 'lucide-react';
import { Product, Currency } from '../../types';
import { formatPrice } from '../../utils/format';

interface ProductCardProps {
  product: Product;
  currency: Currency;
  categoryName?: string;
  onOpenDetails: (product: Product) => void;
  viewMode?: 'compact' | 'visual';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currency,
  categoryName,
  onOpenDetails,
  viewMode = 'compact',
}) => {
  const isAvailable = product.is_available;

  if (viewMode === 'compact') {
    return (
      <div
        onClick={() => onOpenDetails(product)}
        className={`group relative rounded-2xl overflow-hidden border p-3 transition-all duration-200 cursor-pointer flex items-center gap-3 w-full active:scale-[0.99] ${
          isAvailable
            ? 'bg-slate-900/90 border-slate-800/80 hover:border-amber-500/50 hover:bg-slate-900 shadow-sm'
            : 'bg-slate-900/40 border-slate-800/40 opacity-70'
        }`}
      >
        {/* Thumbnail Image */}
        <div className="relative w-22 h-22 sm:w-26 sm:h-26 shrink-0 rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
          <img
            src={product.image_url}
            alt={product.name}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              !isAvailable ? 'grayscale-[0.6] brightness-75' : ''
            }`}
            loading="lazy"
          />

          {/* Badges */}
          {!isAvailable ? (
            <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[1px] flex items-center justify-center p-1 text-center">
              <span className="text-[10px] font-bold text-rose-400 leading-tight">
                Épuisé
              </span>
            </div>
          ) : (
            product.is_featured && (
              <div className="absolute top-1 left-1 bg-amber-500 text-slate-950 font-extrabold text-[9px] px-1.5 py-0.5 rounded shadow">
                ★ Chef
              </div>
            )
          )}
        </div>

        {/* Content details */}
        <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch py-0.5">
          <div>
            <div className="flex items-start justify-between gap-1">
              <h3 className={`font-bold text-sm sm:text-base leading-snug line-clamp-1 ${isAvailable ? 'text-white' : 'text-slate-400'}`}>
                {product.name}
              </h3>
            </div>

            <p className="text-[11px] sm:text-xs text-slate-400 line-clamp-2 leading-relaxed font-light mt-0.5">
              {product.description}
            </p>
          </div>

          {/* Price & Meta row */}
          <div className="flex items-center justify-between gap-2 mt-2 pt-1.5 border-t border-slate-800/60">
            <span
              className={`text-sm sm:text-base font-black tracking-tight ${
                isAvailable ? 'text-amber-400' : 'text-slate-400 line-through'
              }`}
            >
              {formatPrice(product.price, currency)}
            </span>

            <div className="flex items-center gap-1.5">
              {product.preparation_time_min && (
                <span className="text-[10px] text-slate-400 hidden xs:flex items-center gap-0.5">
                  <Clock className="w-3 h-3 text-amber-400/80" />
                  <span>{product.preparation_time_min}m</span>
                </span>
              )}

              {isAvailable ? (
                <span className="text-[11px] font-semibold text-slate-300 group-hover:text-amber-300 flex items-center transition bg-slate-800/80 px-2 py-0.5 rounded-lg border border-slate-700">
                  <span>Voir</span>
                  <ChevronRight className="w-3 h-3 ml-0.5" />
                </span>
              ) : (
                <span className="text-[10px] font-medium text-rose-400">
                  Indisponible
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Visual Large Card Mode
  return (
    <div
      onClick={() => onOpenDetails(product)}
      className={`group relative rounded-2xl overflow-hidden border transition-all duration-200 cursor-pointer flex flex-col w-full active:scale-[0.99] ${
        isAvailable
          ? 'bg-slate-900/90 border-slate-800/90 hover:border-amber-500/50 shadow-md'
          : 'bg-slate-900/40 border-slate-800/40 opacity-75'
      }`}
    >
      {/* Product Image */}
      <div className="relative w-full h-40 sm:h-48 shrink-0 overflow-hidden bg-slate-950">
        <img
          src={product.image_url}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            !isAvailable ? 'grayscale-[0.6] brightness-75' : ''
          }`}
          loading="lazy"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

        {/* Badges */}
        {!isAvailable ? (
          <div className="absolute top-2.5 left-2.5 bg-rose-600 text-white font-bold text-[11px] px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span>Indisponible</span>
          </div>
        ) : (
          product.is_featured && (
            <div className="absolute top-2.5 left-2.5 bg-amber-500 text-slate-950 font-extrabold text-[11px] px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-slate-950 fill-slate-950" />
              <span>Coup de cœur</span>
            </div>
          )
        )}

        {product.preparation_time_min && (
          <div className="absolute bottom-2.5 right-2.5 bg-slate-900/85 backdrop-blur-md text-slate-300 text-[10px] font-medium px-2 py-0.5 rounded-md border border-slate-700 flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-400" />
            <span>{product.preparation_time_min} min</span>
          </div>
        )}
      </div>

      {/* Product Content Details */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          {categoryName && (
            <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wide block mb-0.5">
              {categoryName}
            </span>
          )}
          <h3 className={`font-bold text-sm sm:text-base leading-snug ${isAvailable ? 'text-white' : 'text-slate-400'}`}>
            {product.name}
          </h3>

          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed font-light mt-1 mb-2">
            {product.description}
          </p>

          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {product.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[9px] sm:text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700/60"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between mt-auto">
          <div className="flex flex-col">
            <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">
              Prix
            </span>
            <span
              className={`text-sm sm:text-base font-black tracking-tight ${
                isAvailable ? 'text-amber-400' : 'text-slate-400 line-through'
              }`}
            >
              {formatPrice(product.price, currency)}
            </span>
          </div>

          <div>
            {isAvailable ? (
              <span className="text-xs font-semibold text-slate-300 group-hover:text-amber-300 flex items-center gap-1 transition bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
                <span>Détails</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            ) : (
              <span className="text-xs font-semibold text-rose-400/90 flex items-center gap-1 bg-rose-950/40 px-2 py-0.5 rounded-lg border border-rose-900/50">
                <AlertCircle className="w-3 h-3" />
                <span>Rupture</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

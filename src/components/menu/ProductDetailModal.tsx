import React from 'react';
import {
  X,
  Clock,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Share2,
  Check,
} from 'lucide-react';
import { Product, Currency } from '../../types';
import { formatPrice } from '../../utils/format';

interface ProductDetailModalProps {
  product: Product | null;
  currency: Currency;
  categoryName?: string;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  currency,
  categoryName,
  onClose,
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!product) return null;

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/menu#${product.id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border-t sm:border border-slate-700/80 rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[92vh] sm:max-h-[88vh] overflow-y-auto shadow-2xl text-slate-100 relative flex flex-col no-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-700 text-white flex items-center justify-center hover:bg-slate-800 transition active:scale-95"
          aria-label="Fermer"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Hero Photo */}
        <div className="relative h-52 sm:h-64 w-full overflow-hidden bg-slate-950 shrink-0">
          <img
            src={product.image_url}
            alt={product.name}
            className={`w-full h-full object-cover ${!product.is_available ? 'grayscale-[0.5] brightness-75' : ''}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-black/20" />

          {/* Badges on Hero */}
          <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
            {!product.is_available ? (
              <span className="bg-rose-600 text-white font-bold text-xs px-2.5 py-1 rounded-full shadow flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Indisponible</span>
              </span>
            ) : (
              product.is_featured && (
                <span className="bg-amber-500 text-slate-950 font-extrabold text-xs px-2.5 py-1 rounded-full shadow flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
                  <span>Coup de cœur</span>
                </span>
              )
            )}
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 space-y-4">
          {/* Header */}
          <div>
            {categoryName && (
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block mb-0.5">
                {categoryName}
              </span>
            )}
            <h2 className="text-lg sm:text-2xl font-bold font-serif text-white leading-tight">
              {product.name}
            </h2>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800">
              <span className="text-xl sm:text-2xl font-black text-amber-400">
                {formatPrice(product.price, currency)}
              </span>

              {product.preparation_time_min && (
                <span className="text-xs text-slate-300 bg-slate-800 px-2.5 py-1 rounded-xl border border-slate-700 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>~{product.preparation_time_min} min</span>
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Description
            </h4>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-light">
              {product.description}
            </p>
          </div>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Caractéristiques
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {product.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-xs bg-slate-800 text-amber-300 px-2.5 py-0.5 rounded-lg border border-slate-700 font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Allergens if any */}
          {product.allergens && product.allergens.length > 0 && (
            <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/60">
              <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>Allergènes :</span>
              </h4>
              <p className="text-xs text-slate-400">
                {product.allergens.join(', ')}
              </p>
            </div>
          )}

          {/* Action Row */}
          <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
            <button
              onClick={handleShare}
              className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition active:scale-95 shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copié' : 'Partager'}</span>
            </button>

            <button
              onClick={onClose}
              className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs sm:text-sm transition text-center shadow-lg shadow-amber-500/20 active:scale-95"
            >
              Retour à la carte
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

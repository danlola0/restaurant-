import React, { useRef } from 'react';
import { X, Printer, Download, Sparkles, Smartphone, Utensils } from 'lucide-react';
import { Restaurant, QRCodeTable } from '../../types';

interface PrintableStandModalProps {
  restaurant: Restaurant;
  table?: QRCodeTable | null;
  qrDataUrl: string;
  onClose: () => void;
}

export const PrintableStandModal: React.FC<PrintableStandModalProps> = ({
  restaurant,
  table,
  qrDataUrl,
  onClose,
}) => {
  const printAreaRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-xl w-full max-h-[95vh] overflow-y-auto shadow-2xl text-slate-100 flex flex-col">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between print:hidden">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Gabarit Chevalet de Table / Chevalet QR</span>
            </h2>
            <p className="text-xs text-slate-400">
              Format haute définition prêt pour impression physique sur table.
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Stand Preview Card */}
        <div className="p-6 flex justify-center items-center bg-slate-950/60 overflow-hidden">
          <div
            ref={printAreaRef}
            id="printable-card"
            className="w-full max-w-sm bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-100 p-6 sm:p-8 rounded-3xl border-2 border-amber-500/80 shadow-2xl text-center relative flex flex-col items-center justify-between min-h-[480px]"
          >
            {/* Top Gold Corner Accents */}
            <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-amber-400" />
            <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-amber-400" />
            <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-amber-400" />
            <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-amber-400" />

            {/* Restaurant Branding Header */}
            <div>
              <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-amber-500/60 mx-auto p-1 shadow-md mb-2 overflow-hidden">
                <img src={restaurant.logo} alt={restaurant.name} className="w-full h-full object-cover rounded-xl" />
              </div>
              <h3 className="font-bold text-lg font-serif text-white tracking-tight leading-tight">
                {restaurant.name}
              </h3>
              <p className="text-[11px] text-amber-400/90 font-medium uppercase tracking-widest mt-0.5">
                Menu Numérique Sans Contact
              </p>
            </div>

            {/* Table Badge */}
            {table ? (
              <div className="my-3 bg-amber-500 text-slate-950 px-4 py-1 rounded-full font-black text-xs uppercase tracking-wider shadow-md">
                Table {table.table_number} • {table.location_area}
              </div>
            ) : (
              <div className="my-3 bg-slate-800 text-slate-300 px-4 py-1 rounded-full font-bold text-xs">
                Carte du Restaurant
              </div>
            )}

            {/* QR Code Container */}
            <div className="p-3 bg-white rounded-2xl shadow-xl border-4 border-amber-500/30 my-2">
              <img src={qrDataUrl} alt="QR Code Menu" className="w-48 h-48 object-contain" />
            </div>

            {/* Scanning Instructions */}
            <div className="space-y-1 mt-2">
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-400">
                <Smartphone className="w-3.5 h-3.5" />
                <span>Ouvrez l'appareil photo & scannez</span>
              </div>
              <p className="text-[10px] text-slate-400">
                Aucune application à installer • Prix & disponibilités en direct
              </p>
              {restaurant.wifi_name && (
                <div className="pt-2 mt-2 border-t border-slate-800 text-[10px] text-slate-400">
                  <span>WiFi : <strong className="text-slate-200">{restaurant.wifi_name}</strong></span>
                  {restaurant.wifi_password && <span> • MDP : <strong className="text-slate-200">{restaurant.wifi_password}</strong></span>}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between gap-3 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700"
          >
            Fermer
          </button>

          <button
            onClick={handlePrint}
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimer le Chevalet</span>
          </button>
        </div>
      </div>
    </div>
  );
};

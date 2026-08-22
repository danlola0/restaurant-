import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  Wifi,
  Sparkles,
  Info,
  Check,
  Copy,
  Utensils,
  QrCode,
} from 'lucide-react';
import { Restaurant, QRCodeTable } from '../../types';

interface RestaurantHeaderProps {
  restaurant: Restaurant;
  table?: QRCodeTable | null;
}

export const RestaurantHeader: React.FC<RestaurantHeaderProps> = ({ restaurant, table }) => {
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [wifiCopied, setWifiCopied] = useState(false);

  const handleCopyWifi = () => {
    if (restaurant.wifi_password) {
      navigator.clipboard.writeText(restaurant.wifi_password);
      setWifiCopied(true);
      setTimeout(() => setWifiCopied(false), 2000);
    }
  };

  return (
    <div className="relative w-full bg-slate-900 text-slate-100 overflow-hidden shadow-lg border-b border-slate-800">
      {/* Cover Image with Gradient Overlay */}
      <div className="relative h-32 xs:h-36 sm:h-48 w-full overflow-hidden">
        <img
          src={restaurant.cover_image}
          alt={restaurant.name}
          className="w-full h-full object-cover object-center filter brightness-[0.70]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

        {/* Table Banner if scanned via table QR */}
        {table && (
          <div className="absolute top-2.5 left-2.5 bg-amber-500 text-slate-950 px-2.5 py-1 rounded-full font-extrabold text-[11px] sm:text-xs flex items-center gap-1.5 shadow-lg border border-amber-400">
            <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse shrink-0" />
            <span>Table {table.table_number} • {table.location_area}</span>
          </div>
        )}

        {/* Info button */}
        <button
          onClick={() => setShowInfoModal(true)}
          className="absolute top-2.5 right-2.5 bg-slate-900/85 backdrop-blur-md text-white hover:bg-slate-800 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition active:scale-95"
        >
          <Info className="w-3.5 h-3.5 text-amber-400" />
          <span>Infos & Wi-Fi</span>
        </button>
      </div>

      {/* Restaurant Identity Content */}
      <div className="max-w-4xl mx-auto px-3 sm:px-4 -mt-8 sm:-mt-12 relative pb-3 sm:pb-4">
        <div className="flex items-end gap-3 sm:gap-4">
          {/* Logo Badge */}
          <div className="w-16 h-16 sm:w-22 sm:h-22 rounded-2xl bg-slate-950 border-2 border-amber-500/60 p-1 shadow-2xl shrink-0 overflow-hidden">
            <img
              src={restaurant.logo}
              alt={restaurant.name}
              className="w-full h-full object-cover rounded-xl"
            />
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0 pb-1">
            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white font-serif truncate">
                {restaurant.name}
              </h1>
              <span className="text-[10px] sm:text-xs font-semibold bg-amber-500/15 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1 shrink-0">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Saveurs d'Afrique</span>
              </span>
            </div>

            {/* Address & Phone */}
            <div className="flex flex-wrap items-center gap-y-1 gap-x-2 text-[11px] sm:text-xs text-slate-300 mt-1">
              <div className="flex items-center gap-1 truncate max-w-full">
                <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="truncate">{restaurant.address}</span>
              </div>
              <a
                href={`tel:${restaurant.phone}`}
                className="flex items-center gap-1 text-amber-400 hover:text-amber-300 font-semibold shrink-0"
              >
                <Phone className="w-3 h-3 shrink-0" />
                <span>{restaurant.phone}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Mot d'accueil / Welcome Banner */}
        <div className="mt-3 bg-gradient-to-br from-amber-500/10 via-slate-900/90 to-slate-900 border border-amber-500/30 rounded-2xl p-3 sm:p-4 shadow-md relative overflow-hidden">
          <div className="relative z-10 space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold shrink-0">
                <Utensils className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </div>
              <h2 className="text-xs sm:text-sm font-bold text-amber-300 font-serif">
                Bienvenue chez {restaurant.name}
              </h2>
            </div>

            <p className="text-[11px] sm:text-xs text-slate-200 leading-relaxed font-light">
              Au cœur de la Chine, là où les saveurs d’Afrique rencontrent l’authenticité locale.
            </p>

            <div className="pt-1.5 border-t border-slate-800/80 flex items-center justify-between gap-1 text-[10px] sm:text-xs text-slate-300">
              <p className="font-medium text-amber-200/90 flex items-center gap-1 truncate">
                <QrCode className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="truncate">Scannez, choisissez, savourez.</span>
              </p>
              <span className="font-bold text-amber-400 shrink-0 italic">
                Bon appétit ! 🍽️
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Info & Hours Modal */}
      {showInfoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-4 sm:p-6 text-slate-100 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <h3 className="font-bold text-base sm:text-lg text-white font-serif flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Informations du Restaurant
              </h3>
              <button
                onClick={() => setShowInfoModal(false)}
                className="text-slate-400 hover:text-white text-sm font-bold p-1 w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-start gap-2.5 bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block text-[10px] uppercase tracking-wider">Horaires de service</span>
                  <span className="text-slate-200 text-xs mt-0.5 block">{restaurant.opening_hours}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block text-[10px] uppercase tracking-wider">Adresse</span>
                  <span className="text-slate-200 text-xs mt-0.5 block">{restaurant.address}</span>
                </div>
              </div>

              {restaurant.wifi_name && (
                <div className="bg-gradient-to-br from-slate-800 to-slate-800/40 p-3 rounded-xl border border-slate-700/60 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Wifi className="w-4 h-4 text-sky-400 shrink-0" />
                    <div className="min-w-0">
                      <span className="font-semibold text-white text-xs block">WiFi Clients</span>
                      <span className="text-slate-400 text-[11px] truncate block">
                        SSID: <strong className="text-white">{restaurant.wifi_name}</strong>
                      </span>
                    </div>
                  </div>
                  {restaurant.wifi_password && (
                    <button
                      onClick={handleCopyWifi}
                      className="bg-slate-700 hover:bg-slate-600 text-amber-300 text-xs font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition shrink-0"
                    >
                      {wifiCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{wifiCopied ? 'Copié' : restaurant.wifi_password}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => setShowInfoModal(false)}
              className="mt-4 w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs sm:text-sm transition"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

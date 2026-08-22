import React, { useState, useEffect } from 'react';
import {
  QrCode,
  Download,
  Printer,
  Copy,
  Check,
  ExternalLink,
  Plus,
  Trash2,
  Sparkles,
  Smartphone,
  Eye,
  SmartphoneNfc,
} from 'lucide-react';
import { Restaurant, QRCodeTable } from '../../types';
import {
  generateQRCodeDataUrl,
  generateQRCodeSVG,
  downloadDataUrl,
  downloadFile,
} from '../../utils/qr';
import { PrintableStandModal } from './PrintableStandModal';

interface QRCodeGeneratorProps {
  restaurant: Restaurant;
  tables: QRCodeTable[];
  onAddTable: (data: Partial<QRCodeTable>) => Promise<void>;
  onDeleteTable: (id: string) => Promise<void>;
  onPreviewMenu: (table?: QRCodeTable) => void;
}

export const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({
  restaurant,
  tables,
  onAddTable,
  onDeleteTable,
  onPreviewMenu,
}) => {
  const [globalQRDataUrl, setGlobalQRDataUrl] = useState<string>('');
  const [tableQRs, setTableQRs] = useState<Record<string, string>>({});
  const [copiedLink, setCopiedLink] = useState(false);

  // Stand Print Modal
  const [selectedPrintTable, setSelectedPrintTable] = useState<QRCodeTable | null | undefined>(undefined);
  const [selectedPrintQRUrl, setSelectedPrintQRUrl] = useState<string>('');

  // Add table modal
  const [isAddTableOpen, setIsAddTableOpen] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableLabel, setNewTableLabel] = useState('');
  const [newTableArea, setNewTableArea] = useState('Salle Principale');

  // Compute Base URL for Public Menu
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://umoja-restaurant.com';
  const mainPublicUrl = `${baseUrl}/menu`;

  useEffect(() => {
    // Generate Main Global QR
    generateQRCodeDataUrl(mainPublicUrl, { width: 500 }).then(setGlobalQRDataUrl);

    // Generate table QRs
    const qrs: Record<string, string> = {};
    const promises = tables.map(async (tbl) => {
      const tableUrl = `${mainPublicUrl}?table=${encodeURIComponent(tbl.table_number)}`;
      const url = await generateQRCodeDataUrl(tableUrl, { width: 400 });
      qrs[tbl.id] = url;
    });

    Promise.all(promises).then(() => {
      setTableQRs(qrs);
    });
  }, [mainPublicUrl, tables]);

  const handleCopyMainUrl = () => {
    navigator.clipboard.writeText(mainPublicUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDownloadPNG = (dataUrl: string, name: string) => {
    downloadDataUrl(dataUrl, `qrcode_${restaurant.slug}_${name}.png`);
  };

  const handleDownloadSVG = async (url: string, name: string) => {
    const svgString = await generateQRCodeSVG(url);
    downloadFile(svgString, `qrcode_${restaurant.slug}_${name}.svg`, 'image/svg+xml');
  };

  const handleOpenPrintStand = (table: QRCodeTable | null, qrUrl: string) => {
    setSelectedPrintTable(table);
    setSelectedPrintQRUrl(qrUrl);
  };

  const handleAddTableSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableNumber.trim()) return;

    await onAddTable({
      table_number: newTableNumber.trim(),
      table_label: newTableLabel.trim() || `Table ${newTableNumber.trim()}`,
      location_area: newTableArea,
    });

    setNewTableNumber('');
    setNewTableLabel('');
    setIsAddTableOpen(false);
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto w-full px-1 sm:px-0">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <QrCode className="w-6 h-6 text-amber-400" />
            <span>Générateur de QR Codes</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Générez, téléchargez et imprimez les QR codes haute définition pour les tables de <strong>{restaurant.name}</strong>.
          </p>
        </div>

        <button
          onClick={() => setIsAddTableOpen(true)}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter une Table</span>
        </button>
      </div>

      {/* Main Restaurant Master QR Code Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-500/40 rounded-3xl p-4 sm:p-7 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-center gap-6 sm:gap-8 relative z-10">
          {/* QR Code Canvas Frame */}
          <div className="shrink-0 bg-white p-3 sm:p-5 rounded-2xl sm:rounded-3xl shadow-2xl border-4 border-amber-500/30 text-center flex flex-col items-center max-w-full">
            {globalQRDataUrl ? (
              <img
                src={globalQRDataUrl}
                alt={`QR Code Principal ${restaurant.name}`}
                className="w-44 h-44 sm:w-56 sm:h-56 object-contain"
              />
            ) : (
              <div className="w-44 h-44 sm:w-56 sm:h-56 flex items-center justify-center text-slate-400 text-xs">
                Génération en cours...
              </div>
            )}
            <span className="text-[10px] text-slate-700 font-bold uppercase tracking-widest mt-1.5 block">
              Menu {restaurant.name}
            </span>
          </div>

          {/* Details & Actions */}
          <div className="flex-1 space-y-3.5 text-center lg:text-left w-full min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>QR Code Universel (Sans Table Spécifique)</span>
            </div>

            <h2 className="text-lg sm:text-2xl font-bold font-serif text-white leading-tight">
              Lien Permanent & Menu Sans Contact
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
              Ce QR Code ouvre directement le menu responsive de <strong>{restaurant.name}</strong>. Toute modification de prix, plat ou disponibilité est répercutée instantanément chez les clients sans réimpression.
            </p>

            {/* URL Display and Copy */}
            <div className="flex items-center gap-2 bg-slate-950 p-2 sm:p-2.5 rounded-xl border border-slate-800 max-w-md mx-auto lg:mx-0 w-full">
              <input
                type="text"
                readOnly
                value={mainPublicUrl}
                className="bg-transparent text-[11px] sm:text-xs text-amber-300 font-mono flex-1 focus:outline-none truncate"
              />
              <button
                onClick={handleCopyMainUrl}
                className="px-2.5 sm:px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-1 transition shrink-0"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copié' : 'Copier'}</span>
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2 pt-1 justify-center lg:justify-start">
              <button
                onClick={() => handleDownloadPNG(globalQRDataUrl, 'menu_general')}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>Télécharger PNG</span>
              </button>

              <button
                onClick={() => handleDownloadSVG(mainPublicUrl, 'menu_general')}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                <span>Télécharger SVG</span>
              </button>

              <button
                onClick={() => handleOpenPrintStand(null, globalQRDataUrl)}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl shadow-md shadow-amber-500/20 flex items-center gap-1.5 transition"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Gabarit Chevalet</span>
              </button>

              <button
                onClick={() => onPreviewMenu()}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
              >
                <Eye className="w-3.5 h-3.5 text-amber-400" />
                <span>Aperçu Menu Mobile</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table-Specific QR Codes Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <SmartphoneNfc className="w-5 h-5 text-amber-400" />
              <span>QR Codes par Table / Emplacement</span>
            </h2>
            <p className="text-xs text-slate-400">
              Chaque table a son QR Code dédié. Le client voit automatiquement son numéro de table lorsqu'il scanne.
            </p>
          </div>
          <span className="text-xs text-amber-400 font-semibold">{tables.length} tables configurées</span>
        </div>

        {/* Table Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {tables.map((table) => {
            const tableQRUrl = tableQRs[table.id] || '';

            return (
              <div
                key={table.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 hover:border-amber-500/40 transition flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-amber-500 text-slate-950 text-xs font-black px-2.5 py-0.5 rounded-md">
                        {table.table_number}
                      </span>
                      <h3 className="font-bold text-sm text-white">{table.table_label}</h3>
                    </div>
                    <span className="text-[11px] text-slate-400 block mt-1">{table.location_area}</span>
                  </div>

                  <button
                    onClick={() => {
                      if (confirm(`Supprimer le QR code de la table ${table.table_number} ?`)) {
                        onDeleteTable(table.id);
                      }
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition"
                    title="Supprimer la table"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* QR Code Canvas */}
                <div className="my-3 sm:my-4 flex items-center justify-center p-2.5 bg-white rounded-xl mx-auto w-36 h-36 sm:w-40 sm:h-40">
                  {tableQRUrl ? (
                    <img src={tableQRUrl} alt={`QR Table ${table.table_number}`} className="w-full h-full object-contain" />
                  ) : (
                    <div className="text-slate-400 text-xs">Génération...</div>
                  )}
                </div>

                {/* Scans Counter & Table Action Buttons */}
                <div className="space-y-2.5 pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Scans enregistrés :</span>
                    <span className="font-bold text-amber-400">{table.scans_count} scans</span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                    <button
                      onClick={() => handleDownloadPNG(tableQRUrl, `table_${table.table_number}`)}
                      className="py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg flex items-center justify-center gap-1 border border-slate-700"
                      title="Télécharger PNG"
                    >
                      <Download className="w-3 h-3" />
                      <span>PNG</span>
                    </button>

                    <button
                      onClick={() => handleOpenPrintStand(table, tableQRUrl)}
                      className="py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold rounded-lg flex items-center justify-center gap-1 border border-amber-500/30"
                      title="Gabarit Chevalet Imprimable"
                    >
                      <Printer className="w-3 h-3" />
                      <span>Chevalet</span>
                    </button>

                    <button
                      onClick={() => onPreviewMenu(table)}
                      className="py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg flex items-center justify-center gap-1 border border-slate-700"
                      title="Tester la vue client de cette table"
                    >
                      <Eye className="w-3 h-3 text-amber-400" />
                      <span>Aperçu</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Table Modal */}
      {isAddTableOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-5 sm:p-6 text-slate-100 shadow-2xl">
            <h2 className="text-base sm:text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-amber-400" />
              <span>Ajouter une nouvelle table</span>
            </h2>

            <form onSubmit={handleAddTableSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">
                  Numéro ou identifiant de table *
                </label>
                <input
                  type="text"
                  required
                  value={newTableNumber}
                  onChange={(e) => setNewTableNumber(e.target.value)}
                  placeholder="Ex : 07, VIP-2, Terrasse-3"
                  className="w-full bg-slate-800 text-white text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">
                  Libellé affiché
                </label>
                <input
                  type="text"
                  value={newTableLabel}
                  onChange={(e) => setNewTableLabel(e.target.value)}
                  placeholder="Ex : Table 07 - Jardin"
                  className="w-full bg-slate-800 text-slate-200 text-xs px-3.5 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">
                  Zone / Emplacement
                </label>
                <select
                  value={newTableArea}
                  onChange={(e) => setNewTableArea(e.target.value)}
                  className="w-full bg-slate-800 text-slate-200 text-xs px-3.5 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500"
                >
                  <option value="Salle Principale">Salle Principale</option>
                  <option value="Terrasse Jardin">Terrasse Jardin</option>
                  <option value="Salon VIP">Salon VIP</option>
                  <option value="Bar & Lounge">Bar & Lounge</option>
                  <option value="Étage / Mezzanine">Étage / Mezzanine</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddTableOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl border border-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-500/20"
                >
                  Générer le QR Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Stand Modal */}
      {selectedPrintTable !== undefined && (
        <PrintableStandModal
          restaurant={restaurant}
          table={selectedPrintTable}
          qrDataUrl={selectedPrintQRUrl}
          onClose={() => setSelectedPrintTable(undefined)}
        />
      )}
    </div>
  );
};

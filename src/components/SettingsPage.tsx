import React, { useRef, useState } from 'react';
import {
  HardDriveDownload,
  Upload,
  RotateCcw,
  ShieldCheck,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import type { SchoolSettings, VigoDatabase } from '../types';
import { formatDateFR } from '../utils/numberToWords';

interface SettingsPageProps {
  db: VigoDatabase;
  onSaveSettings: (next: Partial<SchoolSettings>) => Promise<void>;
  onBackupNow: () => Promise<void>;
  onRestoreFromJson: (payload: VigoDatabase) => Promise<void>;
  onResetDemo: () => Promise<void>;
}

export function SettingsPage({
  db,
  onSaveSettings,
  onBackupNow,
  onRestoreFromJson,
  onResetDemo,
}: SettingsPageProps) {
  const [tab, setTab] = useState<'backup' | 'school' | 'license'>('backup');
  const [form, setForm] = useState<SchoolSettings>(db.settings);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    await onSaveSettings(form);
    setSavedMsg('Paramètres enregistrés.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as VigoDatabase;
      await onRestoreFromJson(parsed);
      setSavedMsg('Sauvegarde restaurée avec succès.');
      setTimeout(() => setSavedMsg(''), 3000);
    } catch {
      setErrorMsg('Le fichier sélectionné n’est pas une sauvegarde ViGo valide.');
    }
    e.target.value = '';
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-slate-900">Paramètres</h1>
          <p className="text-xs text-slate-500">
            Configuration de l&apos;auto-école, sauvegardes automatiques sur clé USB et licence
          </p>
        </div>
        {savedMsg && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{savedMsg}</span>
          </span>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <div className="flex items-center gap-2">
        {[
          ['backup', 'Sauvegardes & Restauration'],
          ['school', 'Auto-école & Tarifs'],
          ['license', 'Licence & Confidentialité'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as 'backup' | 'school' | 'license')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === id
                ? 'bg-[#1877F2] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'backup' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-bold text-slate-900">
                  Sauvegardes de la base de données
                </h2>
                <p className="text-xs text-slate-500">
                  Exportez ou restaurez toutes les données de votre auto-école
                </p>
              </div>
              <button
                type="button"
                onClick={onBackupNow}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
              >
                <HardDriveDownload className="w-4 h-4" />
                <span>Sauvegarder maintenant</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-start border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2 px-4 text-start">Fichier</th>
                    <th className="py-2 px-3 text-start">Type</th>
                    <th className="py-2 px-3 text-start">Taille</th>
                    <th className="py-2 px-4 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.backups.map((b) => (
                    <tr key={b.id}>
                      <td className="py-2.5 px-4 font-semibold text-slate-800 tabular-nums">
                        {b.filename}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {b.type === 'auto' ? 'Automatique' : 'Manuelle'}
                        {b.usbSynced ? ' · USB' : ''}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-slate-600">
                        {Math.round(b.sizeBytes / 1024)} Ko
                      </td>
                      <td className="py-2.5 px-4 text-end">
                        <button
                          type="button"
                          onClick={onBackupNow}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Télécharger</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <form
            onSubmit={handleSave}
            className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-4"
          >
            <h2 className="text-[15px] font-bold text-slate-900">Options</h2>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.autoBackup}
                onChange={(e) =>
                  setForm((p) => ({ ...p, autoBackup: e.target.checked }))
                }
                className="mt-0.5 rounded border-slate-300 text-[#1877F2]"
              />
              <div>
                <div className="text-xs font-bold text-slate-800">
                  Sauvegarde automatique quotidienne
                </div>
                <div className="text-[11px] text-slate-500">
                  Au démarrage puis toutes les 24 h
                </div>
              </div>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  Nombre de sauvegardes conservées
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={form.backupRetention}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      backupRetention: Number(e.target.value),
                    }))
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  Copier aussi vers (clé USB / disque externe)
                </label>
                <input
                  type="text"
                  value={form.usbPath}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, usbPath: e.target.value }))
                  }
                  placeholder="E:\Sauvegardes"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px]"
                />
                <div className="text-[11px] text-slate-400 mt-1">
                  Chemin d&apos;un dossier, ex. E:\Sauvegardes. Ignoré si la clé est absente.
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
              >
                Enregistrer
              </button>
            </div>
          </form>

          <div className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-3">
            <h2 className="text-[15px] font-bold text-slate-900">
              Restaurer depuis un fichier
            </h2>
            <p className="text-xs text-slate-500">
              Choisissez un fichier .json issu d&apos;une sauvegarde ViGo.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Choisir un fichier</span>
              </button>
              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Réinitialiser les données démo</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'school' && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="w-4 h-4 text-[#1877F2]" />
            <h2 className="text-[15px] font-bold text-slate-900">
              Informations de l&apos;établissement & Règles métier
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Nom de l&apos;auto-école (Français)
              </label>
              <input
                type="text"
                value={form.schoolNameFr}
                onChange={(e) =>
                  setForm((p) => ({ ...p, schoolNameFr: e.target.value }))
                }
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                اسم مدرسة السياقة (العربية)
              </label>
              <input
                type="text"
                dir="rtl"
                value={form.schoolNameAr}
                onChange={(e) =>
                  setForm((p) => ({ ...p, schoolNameAr: e.target.value }))
                }
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Téléphone
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                N° d&apos;agrément
              </label>
              <input
                type="text"
                value={form.agrement}
                onChange={(e) =>
                  setForm((p) => ({ ...p, agrement: e.target.value }))
                }
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Tarif Permis B (DA)
              </label>
              <input
                type="number"
                value={form.categoryFees.B}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    categoryFees: { ...p.categoryFees, B: Number(e.target.value) },
                  }))
                }
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Min. heures Code
              </label>
              <input
                type="number"
                value={form.minCodeHours}
                onChange={(e) =>
                  setForm((p) => ({ ...p, minCodeHours: Number(e.target.value) }))
                }
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Min. heures Conduite
              </label>
              <input
                type="number"
                value={form.minDrivingHours}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    minDrivingHours: Number(e.target.value),
                  }))
                }
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Délai d&apos;ajournement (j)
              </label>
              <input
                type="number"
                value={form.adjournmentDelayDays}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    adjournmentDelayDays: Number(e.target.value),
                  }))
                }
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
            >
              Enregistrer les paramètres
            </button>
          </div>
        </form>
      )}

      {tab === 'license' && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-slate-900">
                Licence ViGo — Essai gratuit 10 jours activé
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Vos données restent stockées localement sur votre poste en toute
                confidentialité. Aucune connexion Internet permanente n&apos;est
                requise pour gérer vos candidats, examens, plannings et paiements.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="text-slate-500">Statut</div>
              <div className="font-bold text-emerald-700 mt-0.5">Active (Essai 10 j)</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="text-slate-500">Date de référence</div>
              <div className="font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatDateFR(db.settings.referenceDate)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="text-slate-500">Mode réseau</div>
              <div className="font-bold text-slate-900 mt-0.5">Multi-postes local</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

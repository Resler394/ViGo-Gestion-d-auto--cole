import React, { useEffect, useState } from 'react';
import { Plus, Car, Pencil, Trash2, AlertTriangle, CheckCircle2, X } from 'lucide-react';
import type { Vehicle, VigoDatabase } from '../types';
import type { Lang } from '../i18n';
import { TRANSLATIONS } from '../i18n';
import { daysBetween } from '../utils/eligibility';
import { formatDateFR } from '../utils/numberToWords';

interface VehicleModalProps {
  open: boolean;
  initial?: Vehicle | null;
  db: VigoDatabase;
  onClose: () => void;
  onSave: (payload: Partial<Vehicle>, existingId?: string) => Promise<void>;
}

export function VehicleModal({
  open,
  initial,
  db,
  onClose,
  onSave,
}: VehicleModalProps) {
  const [plate, setPlate] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(2020);
  const [mileage, setMileage] = useState(50000);
  const [instructorId, setInstructorId] = useState('');
  const [insuranceExpiry, setInsuranceExpiry] = useState(db.settings.referenceDate);
  const [technicalControlExpiry, setTechnicalControlExpiry] = useState(db.settings.referenceDate);
  const [nextOilChangeDate, setNextOilChangeDate] = useState(db.settings.referenceDate);
  const [status, setStatus] = useState<Vehicle['status']>('En service');

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setPlate(initial.plate);
      setBrand(initial.brand);
      setModel(initial.model);
      setYear(initial.year);
      setMileage(initial.mileage);
      setInstructorId(initial.instructorId || '');
      setInsuranceExpiry(initial.insuranceExpiry);
      setTechnicalControlExpiry(initial.technicalControlExpiry);
      setNextOilChangeDate(initial.nextOilChangeDate);
      setStatus(initial.status);
    } else {
      setPlate('');
      setBrand('Dacia');
      setModel('Sandero');
      setYear(2022);
      setMileage(40000);
      setInstructorId('');
      setInsuranceExpiry('2027-06-01');
      setTechnicalControlExpiry('2027-06-01');
      setNextOilChangeDate('2027-02-01');
      setStatus('En service');
    }
  }, [open, initial, db.settings.referenceDate]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate.trim() || !brand.trim() || !model.trim()) return;
    await onSave(
      {
        plate: plate.trim(),
        brand: brand.trim(),
        model: model.trim(),
        year: Number(year),
        mileage: Number(mileage),
        instructorId: instructorId || undefined,
        insuranceExpiry,
        technicalControlExpiry,
        nextOilChangeDate,
        status,
      },
      initial?.id,
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="veh-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="veh-modal-title" className="text-[16px] font-bold text-slate-900">
            {initial ? `Modifier ${initial.plate}` : 'Nouveau véhicule'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Matricule *
              </label>
              <input
                type="text"
                required
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                placeholder="00789-115-16"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Statut
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Vehicle['status'])}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white"
              >
                <option value="En service">En service</option>
                <option value="En maintenance">En maintenance</option>
                <option value="Hors service">Hors service</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Marque *
              </label>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Modèle *
              </label>
              <input
                type="text"
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Année
              </label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Kilométrage
              </label>
              <input
                type="number"
                value={mileage}
                onChange={(e) => setMileage(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Moniteur affecté
              </label>
              <select
                value={instructorId}
                onChange={(e) => setInstructorId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white"
              >
                <option value="">-- Aucun --</option>
                {db.instructors.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Expiration Assurance
              </label>
              <input
                type="date"
                value={insuranceExpiry}
                onChange={(e) => setInsuranceExpiry(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Contrôle technique
              </label>
              <input
                type="date"
                value={technicalControlExpiry}
                onChange={(e) => setTechnicalControlExpiry(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Prochaine vidange
              </label>
              <input
                type="date"
                value={nextOilChangeDate}
                onChange={(e) => setNextOilChangeDate(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface VehiclesPageProps {
  db: VigoDatabase;
  lang: Lang;
  onOpenNew: () => void;
  onEdit: (v: Vehicle) => void;
  onDelete: (id: string) => void;
}

export function VehiclesPage({
  db,
  lang,
  onOpenNew,
  onEdit,
  onDelete,
}: VehiclesPageProps) {
  const t = TRANSLATIONS[lang];
  const refDate = db.settings.referenceDate;

  const renderDateBadge = (iso: string) => {
    const diff = daysBetween(refDate, iso);
    if (diff < 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[11px] font-bold tabular-nums">
          <AlertTriangle className="w-3 h-3" />
          Expiré ({formatDateFR(iso)})
        </span>
      );
    }
    if (diff <= 30) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-bold tabular-nums">
          <AlertTriangle className="w-3 h-3" />
          Dans {diff} j ({formatDateFR(iso)})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[11px] font-semibold tabular-nums">
        <CheckCircle2 className="w-3 h-3" />
        {formatDateFR(iso)}
      </span>
    );
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-slate-900">{t.vehicles}</h1>
          <p className="text-xs text-slate-500">
            Suivi du parc automobile, assurances, contrôles techniques et alertes vidanges
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#9C1458] hover:bg-[#7B0E44] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau véhicule</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {db.vehicles.map((v) => {
          const inst = db.instructors.find((i) => i.id === v.instructorId);
          return (
            <div
              key={v.id}
              className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#9C1458]/10 text-[#9C1458] flex items-center justify-center">
                    <Car className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[15px] font-extrabold text-slate-900 tabular-nums">
                      {v.plate}
                    </div>
                    <div className="text-xs text-slate-500">
                      {v.brand} {v.model} ({v.year})
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    v.status === 'En service'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {v.status}
                </span>
              </div>

              <div className="space-y-2 text-xs border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Moniteur affecté</span>
                  <span className="font-semibold text-slate-800">{inst?.name ?? '—'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Kilométrage</span>
                  <span className="font-semibold tabular-nums">
                    {v.mileage.toLocaleString('fr-FR')} km
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Assurance</span>
                  {renderDateBadge(v.insuranceExpiry)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Contrôle technique</span>
                  {renderDateBadge(v.technicalControlExpiry)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Prochaine vidange</span>
                  {renderDateBadge(v.nextOilChangeDate)}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(v)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Mettre à jour</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(v.id)}
                  aria-label={`Supprimer ${v.plate}`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

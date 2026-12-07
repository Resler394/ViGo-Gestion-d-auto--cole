import React, { useEffect, useState } from 'react';
import { Plus, Phone, Car, Pencil, Trash2, X } from 'lucide-react';
import type { Instructor, VigoDatabase } from '../types';
import type { Lang } from '../i18n';
import { TRANSLATIONS } from '../i18n';

interface InstructorModalProps {
  open: boolean;
  initial?: Instructor | null;
  db: VigoDatabase;
  onClose: () => void;
  onSave: (payload: Partial<Instructor>, existingId?: string) => Promise<void>;
}

export function InstructorModal({
  open,
  initial,
  db,
  onClose,
  onSave,
}: InstructorModalProps) {
  const [name, setName] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [phone, setPhone] = useState('');
  const [specialty, setSpecialty] = useState<'Tous' | 'Code' | 'Conduite'>('Tous');
  const [vehicleId, setVehicleId] = useState('');
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setName(initial.name);
      setNameAr(initial.nameAr);
      setPhone(initial.phone);
      setSpecialty(initial.specialty);
      setVehicleId(initial.vehicleId || '');
      setActive(initial.active);
    } else {
      setName('');
      setNameAr('');
      setPhone('');
      setSpecialty('Tous');
      setVehicleId('');
      setActive(true);
    }
  }, [open, initial]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    await onSave(
      {
        name: name.trim(),
        nameAr: nameAr.trim(),
        phone: phone.trim(),
        specialty,
        vehicleId: vehicleId || undefined,
        active,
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
      aria-labelledby="inst-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="inst-modal-title" className="text-[16px] font-bold text-slate-900">
            {initial ? 'Modifier le moniteur' : 'Nouveau moniteur'}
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
          <div>
            <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
              Nom et prénom *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="FERHAT Omar"
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
              الاسم بالعربية
            </label>
            <input
              type="text"
              dir="rtl"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              placeholder="فرحات عمر"
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Téléphone *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0551 12 34 56"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Spécialité
              </label>
              <select
                value={specialty}
                onChange={(e) =>
                  setSpecialty(e.target.value as 'Tous' | 'Code' | 'Conduite')
                }
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white"
              >
                <option value="Tous">Code & Conduite</option>
                <option value="Conduite">Conduite</option>
                <option value="Code">Code</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
              Véhicule assigné
            </label>
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white"
            >
              <option value="">-- Aucun --</option>
              {db.vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.plate} — {v.brand} {v.model}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="rounded border-slate-300 text-[#1877F2]"
            />
            <span>Moniteur actif</span>
          </label>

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

interface InstructorsPageProps {
  db: VigoDatabase;
  lang: Lang;
  onOpenNew: () => void;
  onEdit: (inst: Instructor) => void;
  onDelete: (id: string) => void;
}

export function InstructorsPage({
  db,
  lang,
  onOpenNew,
  onEdit,
  onDelete,
}: InstructorsPageProps) {
  const t = TRANSLATIONS[lang];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-slate-900">{t.instructors}</h1>
          <p className="text-xs text-slate-500">
            Gestion de l&apos;équipe pédagogique, véhicules affectés et charge horaire
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8B1E3F] hover:bg-[#6D1430] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau moniteur</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {db.instructors.map((inst) => {
          const veh = db.vehicles.find((v) => v.id === inst.vehicleId);
          const totalSessions = db.sessions.filter(
            (s) => s.instructorId === inst.id && s.status !== 'Annulée',
          ).length;
          const todaySessions = db.sessions.filter(
            (s) =>
              s.instructorId === inst.id &&
              s.date === db.settings.referenceDate &&
              s.status !== 'Annulée',
          ).length;

          return (
            <div
              key={inst.id}
              className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#8B1E3F] text-white text-sm font-bold flex items-center justify-center">
                      {inst.name.charAt(0)}
                    </div>
                    <div>
                      <h2 className="text-[15px] font-bold text-slate-900">
                        {inst.name}
                      </h2>
                      {inst.nameAr && (
                        <div className="text-xs text-slate-400">{inst.nameAr}</div>
                      )}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      inst.active
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {inst.active ? 'Actif' : 'Inactif'}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2 tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{inst.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums">
                    <Car className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {veh ? `${veh.plate} (${veh.brand} ${veh.model})` : 'Aucun véhicule'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 tabular-nums">
                    <span>Séances aujourd&apos;hui : <strong>{todaySessions}</strong></span>
                    <span>Total semaine : <strong>{totalSessions}</strong></span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500">
                  Spécialité : {inst.specialty}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(inst)}
                    aria-label={`Modifier ${inst.name}`}
                    className="p-1.5 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(inst.id)}
                    aria-label={`Supprimer ${inst.name}`}
                    className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

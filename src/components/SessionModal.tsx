import React, { useEffect, useMemo, useState } from 'react';
import { X, AlertCircle, Search } from 'lucide-react';
import type { SessionType, VigoDatabase } from '../types';
import { detectSessionConflict } from '../utils/scheduling';

interface SessionModalProps {
  open: boolean;
  defaultDate?: string;
  defaultCandidateId?: string;
  db: VigoDatabase;
  onClose: () => void;
  onSubmit: (payload: {
    type: SessionType;
    date: string;
    startTime: string;
    durationMinutes: number;
    instructorId: string;
    vehicleId?: string;
    candidateIds: string[];
    notes?: string;
  }) => Promise<void>;
}

export function SessionModal({
  open,
  defaultDate,
  defaultCandidateId,
  db,
  onClose,
  onSubmit,
}: SessionModalProps) {
  const [type, setType] = useState<SessionType>('Circulation');
  const [date, setDate] = useState(defaultDate || db.settings.referenceDate);
  const [startTime, setStartTime] = useState('11:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [instructorId, setInstructorId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [notes, setNotes] = useState('');
  const [candSearch, setCandSearch] = useState('');
  const [selectedCandIds, setSelectedCandIds] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setType('Circulation');
    setDate(defaultDate || db.settings.referenceDate);
    setStartTime('11:00');
    setDurationMinutes(60);
    const firstInst = db.instructors.find((i) => i.active) ?? db.instructors[0];
    setInstructorId(firstInst?.id || '');
    setVehicleId(firstInst?.vehicleId || db.vehicles[0]?.id || '');
    setNotes('');
    setCandSearch('');
    setSelectedCandIds(defaultCandidateId ? [defaultCandidateId] : []);
    setError('');
  }, [open, defaultDate, defaultCandidateId, db]);

  const conflict = useMemo(() => {
    if (!open || !date || !startTime || !instructorId) {
      return { hasConflict: false, message: null };
    }
    return detectSessionConflict(
      {
        date,
        startTime,
        durationMinutes,
        instructorId,
        vehicleId: type === 'Code' ? undefined : vehicleId || undefined,
        candidateIds: selectedCandIds,
      },
      db.sessions,
      db.instructors,
      db.vehicles,
      db.candidates,
    );
  }, [
    open,
    date,
    startTime,
    durationMinutes,
    instructorId,
    vehicleId,
    type,
    selectedCandIds,
    db,
  ]);

  const activeCandidates = useMemo(() => {
    const q = candSearch.trim().toLowerCase();
    return db.candidates
      .filter((c) => c.status === 'En formation')
      .filter(
        (c) =>
          !q ||
          c.lastName.toLowerCase().includes(q) ||
          c.firstName.toLowerCase().includes(q) ||
          c.dossierNumber.toLowerCase().includes(q),
      );
  }, [db.candidates, candSearch]);

  if (!open) return null;

  const toggleCandidate = (id: string) => {
    if (type === 'Code') {
      setSelectedCandIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
      );
    } else {
      setSelectedCandIds((prev) => (prev.includes(id) ? [] : [id]));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instructorId) {
      setError('Veuillez choisir un moniteur.');
      return;
    }
    if (selectedCandIds.length === 0) {
      setError('Veuillez sélectionner au moins un candidat.');
      return;
    }
    if (conflict.hasConflict) {
      setError(conflict.message || 'Conflit horaire détecté.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSubmit({
        type,
        date,
        startTime,
        durationMinutes,
        instructorId,
        vehicleId: type === 'Code' ? undefined : vehicleId || undefined,
        candidateIds: selectedCandIds,
        notes,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’enregistrement.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="session-modal-title" className="text-[16px] font-bold text-slate-900">
            Nouvelle séance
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

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Type de séance
              </label>
              <select
                value={type}
                onChange={(e) => {
                  const nextType = e.target.value as SessionType;
                  setType(nextType);
                  if (nextType !== 'Code' && selectedCandIds.length > 1) {
                    setSelectedCandIds(selectedCandIds.slice(0, 1));
                  }
                }}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-[13px] bg-white"
              >
                <option value="Circulation">Circulation</option>
                <option value="Créneau">Créneau</option>
                <option value="Code">Code</option>
              </select>
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Heure *
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-[13px] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Durée
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-[13px] bg-white"
              >
                <option value={60}>1h</option>
                <option value={90}>1h30</option>
                <option value={120}>2h</option>
              </select>
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Moniteur
              </label>
              <select
                value={instructorId}
                onChange={(e) => {
                  const id = e.target.value;
                  setInstructorId(id);
                  const inst = db.instructors.find((i) => i.id === id);
                  if (inst?.vehicleId) setVehicleId(inst.vehicleId);
                }}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-[13px] bg-white"
              >
                {db.instructors
                  .filter((i) => i.active)
                  .map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Véhicule
              </label>
              <select
                disabled={type === 'Code'}
                value={type === 'Code' ? '' : vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-[13px] bg-white disabled:bg-slate-100"
              >
                <option value="">-- Aucun --</option>
                {db.vehicles
                  .filter((v) => v.status === 'En service')
                  .map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.plate} ({v.model})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
              Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Thème de la séance..."
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px]"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-slate-600 mb-1.5">
              {type === 'Code' ? 'Candidats (sélection multiple)' : 'Candidat'}
            </label>
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={candSearch}
                onChange={(e) => setCandSearch(e.target.value)}
                placeholder="Filtrer par nom ou dossier..."
                className="w-full h-8 ps-8 pe-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#1877F2]"
              />
            </div>
            <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
              {activeCandidates.map((c) => {
                const checked = selectedCandIds.includes(c.id);
                return (
                  <label
                    key={c.id}
                    className={`flex items-center gap-2.5 px-3 py-2 text-xs cursor-pointer ${
                      checked ? 'bg-blue-50/70 font-semibold' : 'hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type={type === 'Code' ? 'checkbox' : 'radio'}
                      name="session-candidate"
                      checked={checked}
                      onChange={() => toggleCandidate(c.id)}
                      className="text-[#1877F2]"
                    />
                    <span className="text-slate-900">
                      {c.lastName} {c.firstName}
                    </span>
                    <span className="text-slate-400 tabular-nums">
                      — {c.dossierNumber} · {c.category} · {c.stage}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {(conflict.hasConflict || error) && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-[#DC2626] text-xs font-semibold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{conflict.message || error}</span>
            </div>
          )}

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
              disabled={saving || conflict.hasConflict}
              className="px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

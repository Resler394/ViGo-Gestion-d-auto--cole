import React, { useEffect, useState } from 'react';
import { Plus, Calendar, MapPin, Users, Trash2, X } from 'lucide-react';
import type { ExamSession, ExamType, VigoDatabase } from '../types';
import type { Lang } from '../i18n';
import { TRANSLATIONS } from '../i18n';
import { formatDateFR } from '../utils/numberToWords';

interface NewExamModalProps {
  open: boolean;
  defaultDate: string;
  onClose: () => void;
  onSubmit: (payload: Partial<ExamSession>) => Promise<ExamSession>;
}

export function NewExamModal({
  open,
  defaultDate,
  onClose,
  onSubmit,
}: NewExamModalProps) {
  const [examType, setExamType] = useState<ExamType>('Circulation');
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState('08:00');
  const [location, setLocation] = useState("Centre d'examen de Bab Ezzouar");
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setExamType('Circulation');
    setDate(defaultDate);
    setTime('08:00');
    setLocation("Centre d'examen de Bab Ezzouar");
    setNotes('');
  }, [open, defaultDate]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit({ examType, date, time, location, notes, entries: [] });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-exam-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="new-exam-title" className="text-[16px] font-bold text-slate-900">
            Nouvelle session d&apos;examen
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
              Épreuve
            </label>
            <select
              value={examType}
              onChange={(e) => setExamType(e.target.value as ExamType)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white"
            >
              <option value="Code">Code de la route</option>
              <option value="Créneau">Créneau (Manœuvre)</option>
              <option value="Circulation">Circulation (Conduite)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Heure
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
              Lieu / Centre d&apos;examen
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px]"
            />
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
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
            >
              {saving ? 'Création...' : 'Créer la session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ExamsPageProps {
  db: VigoDatabase;
  lang: Lang;
  onOpenExam: (id: string) => void;
  onOpenNewExam: () => void;
  onDeleteExam: (id: string) => void;
}

export function ExamsPage({
  db,
  lang,
  onOpenExam,
  onOpenNewExam,
  onDeleteExam,
}: ExamsPageProps) {
  const t = TRANSLATIONS[lang];
  const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all');

  const sorted = [...db.examSessions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((ex) => {
      const pending =
        ex.entries.length === 0 || ex.entries.some((e) => e.result === 'En attente');
      if (filter === 'pending') return pending;
      if (filter === 'done') return !pending;
      return true;
    });

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-slate-900">{t.exams}</h1>
          <p className="text-xs text-slate-500">
            Sessions d&apos;examens Code, Créneau et Circulation avec contrôle d&apos;éligibilité
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewExam}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.newExamSession}</span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {[
          ['all', `Toutes (${db.examSessions.length})`],
          ['pending', 'Résultats à saisir'],
          ['done', 'Terminées'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id as 'all' | 'pending' | 'done')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              filter === id
                ? 'bg-[#1877F2] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {sorted.map((ex) => {
          const admitted = ex.entries.filter((e) => e.result === 'Admis').length;
          const pending = ex.entries.filter((e) => e.result === 'En attente').length;
          return (
            <div
              key={ex.id}
              className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs hover:border-blue-300 transition-colors flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#1877F2] text-xs font-bold">
                    {ex.examType}
                  </span>
                  {pending > 0 || ex.entries.length === 0 ? (
                    <span className="px-2 py-0.5 rounded bg-rose-50 text-[#DC2626] text-[11px] font-bold">
                      {t.resultsPending}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                      {t.completed}
                    </span>
                  )}
                </div>

                <div className="text-[15px] font-bold text-slate-900 flex items-center gap-1.5 tabular-nums">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>
                    {formatDateFR(ex.date)} · {ex.time}
                  </span>
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{ex.location}</span>
                </div>
                <div className="text-xs text-slate-600 flex items-center gap-1.5 mt-2 tabular-nums">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {ex.entries.length} inscrit(s) · {admitted} admis
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenExam(ex.id)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
                >
                  Ouvrir la session
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteExam(ex.id)}
                  aria-label="Supprimer la session"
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

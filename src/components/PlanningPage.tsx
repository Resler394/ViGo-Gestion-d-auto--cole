import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Printer,
  Plus,
  Check,
  X,
} from 'lucide-react';
import type { VigoDatabase } from '../types';
import type { Lang } from '../i18n';
import { TRANSLATIONS } from '../i18n';
import { formatDateFR } from '../utils/numberToWords';
import { getEndTime } from '../utils/scheduling';

interface PlanningPageProps {
  db: VigoDatabase;
  lang: Lang;
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  onOpenNewSession: (date: string) => void;
  onToggleComplete: (id: string) => void;
  onCancelSession: (id: string) => void;
}

function getSaturdayWeekDays(anchorIso: string): string[] {
  const d = new Date(`${anchorIso}T00:00:00Z`);
  const offset = (d.getUTCDay() + 1) % 7;
  const sat = new Date(d);
  sat.setUTCDate(d.getUTCDate() - offset);
  const days: string[] = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(sat);
    cur.setUTCDate(sat.getUTCDate() + i);
    days.push(cur.toISOString().slice(0, 10));
  }
  return days;
}

export function PlanningPage({
  db,
  lang,
  selectedDate,
  onSelectDate,
  onOpenNewSession,
  onToggleComplete,
  onCancelSession,
}: PlanningPageProps) {
  const t = TRANSLATIONS[lang];
  const [instructorFilter, setInstructorFilter] = useState('all');

  const weekDays = useMemo(() => getSaturdayWeekDays(selectedDate), [selectedDate]);
  const dayNames = ['Sam.', 'Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.'];

  const shiftWeek = (deltaDays: number) => {
    const d = new Date(`${selectedDate}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + deltaDays);
    onSelectDate(d.toISOString().slice(0, 10));
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-4">
      <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectDate(db.settings.referenceDate)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {t.todayBtn}
          </button>
          <button
            type="button"
            onClick={() => shiftWeek(-7)}
            aria-label="Semaine précédente"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-[13px] font-bold text-slate-800 px-2 tabular-nums">
            Semaine du {formatDateFR(weekDays[0])} au {formatDateFR(weekDays[6])}
          </span>
          <button
            type="button"
            onClick={() => shiftWeek(7)}
            aria-label="Semaine suivante"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={instructorFilter}
            onChange={(e) => setInstructorFilter(e.target.value)}
            aria-label={t.allInstructors}
            className="h-9 px-3 rounded-lg border border-slate-200 text-xs font-medium bg-white"
          >
            <option value="all">{t.allInstructors}</option>
            {db.instructors.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.print}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenNewSession(selectedDate)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nouvelle séance</span>
          </button>
        </div>
      </div>

      <div id="vigo-print-area" className="grid grid-cols-1 md:grid-cols-7 gap-2.5">
        {weekDays.map((iso, idx) => {
          const isRefDay = iso === db.settings.referenceDate;
          const daySessions = db.sessions
            .filter(
              (s) =>
                s.date === iso &&
                s.status !== 'Annulée' &&
                (instructorFilter === 'all' || s.instructorId === instructorFilter),
            )
            .sort((a, b) => a.startTime.localeCompare(b.startTime));

          return (
            <div
              key={iso}
              className={`bg-white rounded-xl border min-h-[380px] flex flex-col overflow-hidden ${
                isRefDay ? 'border-[#1877F2] ring-1 ring-[#1877F2]/20' : 'border-slate-200/80'
              }`}
            >
              <div
                className={`px-3 py-2.5 border-b flex items-center justify-between ${
                  isRefDay
                    ? 'bg-blue-50 border-blue-100 text-[#1877F2]'
                    : 'bg-slate-50/70 border-slate-100 text-slate-700'
                }`}
              >
                <span className="text-xs font-bold">{dayNames[idx]}</span>
                <span className="text-xs font-semibold tabular-nums">
                  {formatDateFR(iso).slice(0, 5)}
                </span>
              </div>

              <div className="p-2 space-y-2 flex-1">
                {daySessions.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => onOpenNewSession(iso)}
                    className="w-full h-20 rounded-lg border border-dashed border-slate-200 text-[11px] text-slate-400 hover:border-blue-300 hover:text-[#1877F2] transition-colors cursor-pointer"
                  >
                    + Ajouter
                  </button>
                ) : (
                  daySessions.map((sess) => {
                    const inst = db.instructors.find((i) => i.id === sess.instructorId);
                    const veh = db.vehicles.find((v) => v.id === sess.vehicleId);
                    const firstCand = db.candidates.find(
                      (c) => c.id === sess.candidateIds[0],
                    );
                    const isCode = sess.type === 'Code';
                    const isDone = sess.status === 'Effectuée';
                    const title = isCode
                      ? 'Cours de code'
                      : firstCand
                        ? `${firstCand.lastName} ${firstCand.firstName}`
                        : 'Candidat';

                    return (
                      <div
                        key={sess.id}
                        className={`rounded-lg border p-2 text-[11px] leading-snug ${
                          isCode
                            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                            : sess.type === 'Créneau'
                              ? 'bg-amber-50/80 border-amber-200 text-amber-950'
                              : 'bg-blue-50/50 border-blue-100 text-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 font-bold tabular-nums">
                          <span>
                            {sess.startTime}–{getEndTime(sess.startTime, sess.durationMinutes)}{' '}
                            · {title}
                          </span>
                        </div>
                        <div className="text-[10.5px] opacity-80 mt-0.5">
                          {isCode
                            ? `${sess.candidateIds.length} candidats · ${inst?.name ?? ''}`
                            : `${sess.type} · ${inst?.name ?? ''}${
                                veh ? ` · ${veh.plate}` : ''
                              }`}
                        </div>
                        <div className="flex items-center justify-between mt-1.5 pt-1 border-t border-black/5 no-print">
                          <span
                            className={`text-[10px] font-semibold ${
                              isDone ? 'text-emerald-700' : 'text-slate-500'
                            }`}
                          >
                            {isDone ? 'Effectuée' : 'Planifiée'}
                          </span>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => onToggleComplete(sess.id)}
                              title={isDone ? 'Rétablir planifiée' : 'Marquer effectuée'}
                              aria-label="Valider la séance"
                              className={`p-1 rounded cursor-pointer ${
                                isDone
                                  ? 'bg-emerald-600 text-white'
                                  : 'text-slate-500 hover:bg-emerald-100 hover:text-emerald-700'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onCancelSession(sess.id)}
                              title="Annuler"
                              aria-label="Annuler la séance"
                              className="p-1 rounded text-slate-400 hover:bg-rose-100 hover:text-rose-600 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

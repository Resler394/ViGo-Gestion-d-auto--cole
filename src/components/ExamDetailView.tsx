import React, { useMemo, useState } from 'react';
import { ArrowLeft, Printer, UserPlus, Check, X } from 'lucide-react';
import type { ExamEntry, ExamResult, ExamSession, VigoDatabase } from '../types';
import { calculateAge, checkCandidateExamEligibility } from '../utils/eligibility';
import { formatDZD, formatDateFR } from '../utils/numberToWords';

interface ExamDetailViewProps {
  examSession: ExamSession;
  db: VigoDatabase;
  onBack: () => void;
  onSaveExam: (updated: ExamSession) => Promise<void>;
}

export function ExamDetailView({
  examSession,
  db,
  onBack,
  onSaveExam,
}: ExamDetailViewProps) {
  const [entries, setEntries] = useState<ExamEntry[]>(examSession.entries);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [forceOverride, setForceOverride] = useState(false);
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const paidMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of db.payments) {
      m.set(p.candidateId, (m.get(p.candidateId) ?? 0) + p.amount);
    }
    return m;
  }, [db.payments]);

  const candidatesForModal = useMemo(() => {
    const existingIds = new Set(entries.map((e) => e.candidateId));
    return db.candidates
      .filter(
        (c) =>
          c.status === 'En formation' &&
          c.stage === examSession.examType &&
          !existingIds.has(c.id),
      )
      .map((c) => {
        const elig = checkCandidateExamEligibility(
          c,
          examSession.examType,
          examSession.date,
          db.examSessions,
          db.sessions,
          db.settings,
          examSession.id,
        );
        const age = calculateAge(c.birthDate, examSession.date);
        const remaining = Math.max(0, c.totalFee - (paidMap.get(c.id) ?? 0));
        return { candidate: c, elig, age, remaining };
      })
      .sort((a, b) => Number(b.elig.eligible) - Number(a.elig.eligible));
  }, [db, entries, examSession, paidMap]);

  const admittedCount = entries.filter((e) => e.result === 'Admis').length;
  const failedOrAbsentCount = entries.filter(
    (e) => e.result === 'Ajourné' || e.result === 'Absent',
  ).length;

  const setResultFor = (candidateId: string, result: ExamResult) => {
    setEntries((prev) =>
      prev.map((e) => (e.candidateId === candidateId ? { ...e, result } : e)),
    );
  };

  const setObservationFor = (candidateId: string, observation: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.candidateId === candidateId ? { ...e, observation } : e)),
    );
  };

  const markAllAdmitted = () => {
    setEntries((prev) => prev.map((e) => ({ ...e, result: 'Admis' })));
  };

  const handlePersist = async (nextEntries = entries) => {
    setSaving(true);
    try {
      await onSaveExam({ ...examSession, entries: nextEntries });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleAddSelected = async () => {
    if (selectedToAdd.length === 0) return;
    const defaultInstructorId = db.instructors[0]?.id;
    const additions: ExamEntry[] = selectedToAdd.map((cid) => ({
      candidateId: cid,
      instructorId: defaultInstructorId,
      result: 'En attente',
      observation: '',
    }));
    const nextEntries = [...entries, ...additions];
    setEntries(nextEntries);
    setSelectedToAdd([]);
    setAddModalOpen(false);
    await handlePersist(nextEntries);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour</span>
          </button>
          <h1 className="text-[18px] font-bold text-slate-900">
            Session — {examSession.examType} · {formatDateFR(examSession.date)}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimer</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedToAdd([]);
              setForceOverride(false);
              setAddModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Ajouter des candidats</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div id="vigo-print-area" className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-slate-200/80 p-4">
            <div className="text-[11px] font-medium text-slate-500">Date & Lieu</div>
            <div className="text-[14px] font-bold text-slate-900 mt-1 tabular-nums">
              {formatDateFR(examSession.date)} · {examSession.time}
            </div>
            <div className="text-[11.5px] text-slate-500 truncate mt-0.5">
              {examSession.location}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-4">
            <div className="text-[11px] font-medium text-slate-500">Inscrits</div>
            <div className="text-[22px] font-extrabold text-slate-900 tabular-nums mt-1">
              {entries.length}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-4">
            <div className="text-[11px] font-medium text-slate-500">Admis</div>
            <div className="text-[22px] font-extrabold text-emerald-600 tabular-nums mt-1">
              {admittedCount}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-4">
            <div className="text-[11px] font-medium text-slate-500">
              Ajourné / Absent
            </div>
            <div className="text-[22px] font-extrabold text-rose-600 tabular-nums mt-1">
              {failedOrAbsentCount} / {entries.length}
            </div>
          </div>
        </div>

        {/* Candidates & 1-Click Result Entry Table */}
        <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[14px] font-bold text-slate-900">Candidats inscrits</h2>
            <div className="flex items-center gap-2 no-print">
              {savedNotice && (
                <span className="text-xs font-semibold text-emerald-600">
                  ✓ Résultats enregistrés
                </span>
              )}
              <button
                type="button"
                onClick={markAllAdmitted}
                disabled={entries.length === 0}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tous admis</span>
              </button>
              <button
                type="button"
                onClick={() => handlePersist()}
                disabled={saving}
                className="px-4 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Enregistrement...' : 'Enregistrer les résultats'}
              </button>
            </div>
          </div>

          {entries.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Aucun candidat inscrit à cette session. Cliquez sur « Ajouter des candidats ».
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                    <th className="py-2.5 px-5 text-start">Candidat</th>
                    <th className="py-2.5 px-3 text-start">Date de naissance</th>
                    <th className="py-2.5 px-3 text-start">Cat.</th>
                    <th className="py-2.5 px-3 text-start">Moniteur</th>
                    <th className="py-2.5 px-3 text-start">Résultat</th>
                    <th className="py-2.5 px-5 text-start">Observations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {entries.map((entry) => {
                    const cand = db.candidates.find((c) => c.id === entry.candidateId);
                    if (!cand) return null;
                    const inst = db.instructors.find(
                      (i) => i.id === entry.instructorId,
                    );
                    const results: ExamResult[] = [
                      'Admis',
                      'Ajourné',
                      'Absent',
                      'En attente',
                    ];
                    return (
                      <tr key={entry.candidateId} className="hover:bg-slate-50/60">
                        <td className="py-3 px-5">
                          <div className="font-bold text-slate-900">
                            {cand.lastName} {cand.firstName}
                          </div>
                          <div className="text-[11px] text-slate-400 tabular-nums">
                            {cand.dossierNumber} · {cand.phone}
                          </div>
                        </td>
                        <td className="py-3 px-3 tabular-nums text-slate-600">
                          {formatDateFR(cand.birthDate)}
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1877F2] font-bold">
                            {cand.category}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-700">
                          {inst?.name ?? 'FERHAT Omar'}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden bg-slate-50">
                            {results.map((resVal) => {
                              const active = entry.result === resVal;
                              let activeCls = 'bg-slate-700 text-white';
                              if (resVal === 'Admis') {
                                activeCls = 'bg-emerald-600 text-white';
                              } else if (resVal === 'Ajourné') {
                                activeCls = 'bg-rose-600 text-white';
                              } else if (resVal === 'Absent') {
                                activeCls = 'bg-amber-600 text-white';
                              }
                              return (
                                <button
                                  key={resVal}
                                  type="button"
                                  onClick={() => setResultFor(entry.candidateId, resVal)}
                                  className={`px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                    active
                                      ? activeCls
                                      : 'text-slate-600 hover:bg-slate-100'
                                  }`}
                                >
                                  {resVal}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td className="py-3 px-5">
                          <input
                            type="text"
                            value={entry.observation ?? ''}
                            onChange={(e) =>
                              setObservationFor(entry.candidateId, e.target.value)
                            }
                            placeholder="Note..."
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#1877F2]"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add Candidates Modal with Automatic Eligibility Check */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-cands-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 id="add-cands-title" className="text-[16px] font-bold text-slate-900">
                  Ajouter des candidats — {examSession.examType}{' '}
                  {formatDateFR(examSession.date)}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {candidatesForModal.filter((x) => x.elig.eligible).length}{' '}
                  candidat(s) éligible(s) sur {candidatesForModal.length} à cette étape
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1">
              <table className="w-full text-start border-collapse text-xs">
                <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <tr>
                    <th className="py-2.5 px-4 w-10"></th>
                    <th className="py-2.5 px-3 text-start">Nom et prénom</th>
                    <th className="py-2.5 px-2 text-start">Cat.</th>
                    <th className="py-2.5 px-2 text-start">Âge</th>
                    <th className="py-2.5 px-2 text-start">Échecs</th>
                    <th className="py-2.5 px-2 text-end">Reste</th>
                    <th className="py-2.5 px-4 text-start">Éligibilité</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {candidatesForModal.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        Aucun autre candidat à l&apos;étape {examSession.examType}.
                      </td>
                    </tr>
                  ) : (
                    candidatesForModal.map(({ candidate: c, elig, age, remaining }) => {
                      const canSelect = elig.eligible || forceOverride;
                      const checked = selectedToAdd.includes(c.id);
                      return (
                        <tr
                          key={c.id}
                          className={
                            elig.eligible
                              ? 'bg-emerald-50/25 hover:bg-emerald-50/50'
                              : 'bg-rose-50/20'
                          }
                        >
                          <td className="py-2.5 px-4">
                            <input
                              type="checkbox"
                              disabled={!canSelect}
                              checked={checked}
                              onChange={() =>
                                setSelectedToAdd((prev) =>
                                  prev.includes(c.id)
                                    ? prev.filter((x) => x !== c.id)
                                    : [...prev, c.id],
                                )
                              }
                              aria-label={`Sélectionner ${c.lastName} ${c.firstName}`}
                              className="rounded border-slate-300 text-[#1877F2]"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-slate-900">
                              {c.lastName} {c.firstName}
                            </div>
                            <div className="text-[11px] text-slate-400 tabular-nums">
                              {c.dossierNumber}
                            </div>
                          </td>
                          <td className="py-2.5 px-2">
                            <span className="px-1.5 py-0.5 rounded bg-blue-50 text-[#1877F2] font-bold">
                              {c.category}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 tabular-nums">{age}</td>
                          <td className="py-2.5 px-2 tabular-nums">
                            {c.failuresCount || ''}
                          </td>
                          <td className="py-2.5 px-2 text-end tabular-nums">
                            {remaining > 0 ? formatDZD(remaining) : ''}
                          </td>
                          <td className="py-2.5 px-4">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                                elig.eligible
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {elig.eligible ? 'Éligible' : 'Non éligible'}
                            </span>
                            {elig.reasons.map((r) => (
                              <div key={r} className="text-[11px] text-rose-600 mt-0.5">
                                • {r}
                              </div>
                            ))}
                            {elig.warnings.map((w) => (
                              <div key={w} className="text-[11px] text-amber-700 mt-0.5">
                                • {w}
                              </div>
                            ))}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={forceOverride}
                    onChange={(e) => setForceOverride(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Forcer (ignorer les règles)</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const eligibleIds = candidatesForModal
                      .filter((x) => x.elig.eligible || forceOverride)
                      .map((x) => x.candidate.id);
                    setSelectedToAdd(eligibleIds);
                  }}
                  className="text-[#1877F2] font-semibold hover:underline cursor-pointer"
                >
                  Tout sélectionner
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  disabled={selectedToAdd.length === 0}
                  onClick={handleAddSelected}
                  className="px-4 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  Ajouter la sélection ({selectedToAdd.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

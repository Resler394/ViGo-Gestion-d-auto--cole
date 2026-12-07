import React from 'react';
import {
  ArrowLeft,
  Printer,
  Pencil,
  CreditCard,
  Check,
  Plus,
  Phone,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import type { Candidate, Payment, VigoDatabase } from '../types';
import {
  calculateAge,
  checkCandidateExamEligibility,
  getCandidateHours,
} from '../utils/eligibility';
import { formatDZD, formatDateFR } from '../utils/numberToWords';

interface CandidateDetailViewProps {
  candidate: Candidate;
  db: VigoDatabase;
  onBack: () => void;
  onEdit: (c: Candidate) => void;
  onOpenPayment: (candidateId: string) => void;
  onOpenSchedule: (candidateId: string) => void;
  onPrintReceipt: (payment: Payment) => void;
  onPrintCandidateSheet: (c: Candidate) => void;
  onToggleDocument: (
    candidate: Candidate,
    docKey: keyof Candidate['documents'],
  ) => void;
}

export function CandidateDetailView({
  candidate,
  db,
  onBack,
  onEdit,
  onOpenPayment,
  onOpenSchedule,
  onPrintReceipt,
  onPrintCandidateSheet,
  onToggleDocument,
}: CandidateDetailViewProps) {
  const age = calculateAge(candidate.birthDate, db.settings.referenceDate);
  const initials = `${candidate.lastName.charAt(0)}${candidate.firstName.charAt(0)}`.toUpperCase();

  const candPayments = db.payments.filter((p) => p.candidateId === candidate.id);
  const totalPaid = candPayments.reduce((s, p) => s + p.amount, 0);
  const remaining = Math.max(0, candidate.totalFee - totalPaid);
  const payPct =
    candidate.totalFee > 0
      ? Math.min(100, Math.round((totalPaid / candidate.totalFee) * 100))
      : 100;

  const hours = getCandidateHours(candidate, db.sessions);
  const candSessions = db.sessions
    .filter((s) => s.candidateIds.includes(candidate.id))
    .sort((a, b) => b.date.localeCompare(a.date));

  const candExamHistory = db.examSessions
    .filter((ex) => ex.entries.some((e) => e.candidateId === candidate.id))
    .map((ex) => {
      const entry = ex.entries.find((e) => e.candidateId === candidate.id)!;
      return {
        id: ex.id,
        date: ex.date,
        examType: ex.examType,
        location: ex.location,
        result: entry.result,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const candTests = db.codeTests.filter((ct) => ct.candidateId === candidate.id);

  const steps = [
    { label: 'Inscription', date: candidate.registrationDate, done: true },
    { label: 'Dossier déposé', date: candidate.fileDepositDate, done: true },
    {
      label: 'Code',
      date: candidate.codePassedDate,
      done: Boolean(candidate.codePassedDate) || candidate.stage !== 'Code',
    },
    {
      label: 'Créneau',
      date: candidate.creneauPassedDate,
      done:
        Boolean(candidate.creneauPassedDate) ||
        candidate.stage === 'Circulation' ||
        candidate.stage === 'Permis obtenu',
    },
    {
      label: 'Circulation',
      date: candidate.circulationPassedDate,
      done:
        Boolean(candidate.circulationPassedDate) ||
        candidate.stage === 'Permis obtenu',
    },
    {
      label: 'Permis',
      date: candidate.permitDate,
      done: candidate.stage === 'Permis obtenu',
    },
  ];

  const examTypes: Array<'Code' | 'Créneau' | 'Circulation'> = [
    'Code',
    'Créneau',
    'Circulation',
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-4">
      {/* Sub-header toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPrintCandidateSheet(candidate)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimer</span>
          </button>
          <button
            type="button"
            onClick={() => onEdit(candidate)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Modifier</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenPayment(candidate.id)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Encaisser</span>
          </button>
        </div>
      </div>

      {/* Header + Stepper Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#1877F2] text-white text-base font-extrabold flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[20px] font-bold text-slate-900">
                {candidate.lastName} {candidate.firstName}
              </h1>
              {candidate.lastNameAr && (
                <span className="text-[16px] text-slate-400 font-medium">
                  — {candidate.lastNameAr} {candidate.firstNameAr}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
              <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1877F2] font-semibold">
                Permis {candidate.category}
              </span>
              <span
                className={`px-2 py-0.5 rounded font-semibold ${
                  candidate.stage === 'Permis obtenu'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {candidate.stage}
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                {candidate.status}
              </span>
              <span className="text-slate-500 tabular-nums">
                {candidate.dossierNumber} · {age} ans ·{' '}
                <Phone className="w-3 h-3 inline me-0.5" />
                {candidate.phone}
              </span>
            </div>
          </div>
        </div>

        {/* 6-step Progress Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-2">
          {steps.map((step, idx) => (
            <div key={step.label} className="relative flex flex-col items-center text-center">
              {idx < steps.length - 1 && (
                <div
                  className={`hidden sm:block absolute top-3.5 start-1/2 w-full h-0.5 ${
                    steps[idx + 1].done ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                />
              )}
              <div
                className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  step.done
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 border border-slate-300 text-slate-400'
                }`}
              >
                {step.done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <div className="text-[11.5px] font-bold text-slate-800 mt-1.5">
                {step.label}
              </div>
              <div className="text-[10.5px] text-slate-400 tabular-nums">
                {step.date ? formatDateFR(step.date) : 'En attente'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2-Column Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <section className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <h2 className="text-[14px] font-bold text-slate-900 mb-3">Informations</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Date de naissance</span>
                <span className="font-semibold tabular-nums">
                  {formatDateFR(candidate.birthDate)} — {candidate.birthPlace}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Adresse</span>
                <span className="font-semibold text-end">{candidate.address || '—'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Sexe</span>
                <span className="font-semibold">{candidate.gender}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Téléphone</span>
                <span className="font-semibold tabular-nums">{candidate.phone}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">NIN</span>
                <span className="font-semibold tabular-nums">{candidate.nin || '—'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Date de dépôt</span>
                <span className="font-semibold tabular-nums">
                  {formatDateFR(candidate.fileDepositDate)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Heures effectuées</span>
                <span className="font-semibold tabular-nums">
                  Code {hours.codeHours} h / {db.settings.minCodeHours} h · Conduite{' '}
                  {hours.drivingHours} h / {db.settings.minDrivingHours} h
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Tests de code</span>
                <span className="font-semibold">
                  {candTests.length === 0
                    ? 'Aucun test'
                    : `${candTests.length} test(s) (dernier ${candTests[0].score}/${candTests[0].totalQuestions})`}
                </span>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-2xs">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h2 className="text-[14px] font-bold text-slate-900">
                Historique des examens
              </h2>
            </div>
            {candExamHistory.length === 0 ? (
              <div className="p-5 text-xs text-slate-500">Aucun examen enregistré.</div>
            ) : (
              <table className="w-full text-start border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                    <th className="py-2 px-5 text-start">Date</th>
                    <th className="py-2 px-3 text-start">Épreuve</th>
                    <th className="py-2 px-3 text-start">Lieu</th>
                    <th className="py-2 px-5 text-end">Résultat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {candExamHistory.map((ex) => (
                    <tr key={ex.id}>
                      <td className="py-2.5 px-5 tabular-nums font-medium">
                        {formatDateFR(ex.date)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold">{ex.examType}</td>
                      <td className="py-2.5 px-3 text-slate-600">{ex.location}</td>
                      <td className="py-2.5 px-5 text-end">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                            ex.result === 'Admis'
                              ? 'bg-emerald-100 text-emerald-700'
                              : ex.result === 'Ajourné'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {ex.result}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-2xs">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[14px] font-bold text-slate-900">
                Séances de formation
              </h2>
              <button
                type="button"
                onClick={() => onOpenSchedule(candidate.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-[11.5px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nouvelle séance</span>
              </button>
            </div>
            {candSessions.length === 0 ? (
              <div className="p-5 text-xs text-slate-500">Aucune séance programmée.</div>
            ) : (
              <table className="w-full text-start border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                    <th className="py-2 px-5 text-start">Date</th>
                    <th className="py-2 px-3 text-start">Type</th>
                    <th className="py-2 px-3 text-start">Durée</th>
                    <th className="py-2 px-3 text-start">Moniteur</th>
                    <th className="py-2 px-5 text-end">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {candSessions.map((s) => {
                    const inst = db.instructors.find((i) => i.id === s.instructorId);
                    return (
                      <tr key={s.id}>
                        <td className="py-2.5 px-5 tabular-nums font-medium">
                          {formatDateFR(s.date)} {s.startTime}
                        </td>
                        <td className="py-2.5 px-3 font-semibold">{s.type}</td>
                        <td className="py-2.5 px-3 tabular-nums">{s.durationMinutes} min</td>
                        <td className="py-2.5 px-3 text-slate-600">{inst?.name ?? '—'}</td>
                        <td className="py-2.5 px-5 text-end">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                              s.status === 'Effectuée'
                                ? 'bg-emerald-100 text-emerald-700'
                                : s.status === 'Annulée'
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-blue-50 text-[#1877F2]'
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        </div>

        {/* Right Column (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <section className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-3">
            <h2 className="text-[14px] font-bold text-slate-900">Situation financière</h2>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-[11px] text-slate-500">Reste à payer</div>
                <div
                  className={`text-[24px] font-extrabold tabular-nums leading-tight ${
                    remaining > 0 ? 'text-[#DC2626]' : 'text-emerald-600'
                  }`}
                >
                  {formatDZD(remaining)}
                </div>
              </div>
              <div className="text-end text-xs tabular-nums">
                <div className="text-slate-500">
                  Net à payer :{' '}
                  <span className="font-bold text-slate-800">
                    {formatDZD(candidate.totalFee)}
                  </span>
                </div>
                <div className="text-emerald-700">
                  Versé : <span className="font-bold">{formatDZD(totalPaid)}</span>
                </div>
              </div>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all"
                style={{ width: `${payPct}%` }}
              />
            </div>

            {candPayments.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                {candPayments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50 last:border-0"
                  >
                    <div>
                      <div className="font-semibold text-slate-800">{p.object}</div>
                      <div className="text-[11px] text-slate-400 tabular-nums">
                        {formatDateFR(p.date)} · {p.receiptNumber} · {p.method}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-emerald-700 tabular-nums">
                        {formatDZD(p.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onPrintReceipt(p)}
                        aria-label={`Imprimer le reçu ${p.receiptNumber}`}
                        className="p-1.5 rounded text-slate-400 hover:text-[#1877F2] hover:bg-blue-50 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-2.5">
            <h2 className="text-[14px] font-bold text-slate-900">
              Éligibilité aux examens
            </h2>
            {examTypes.map((et) => {
              const passedDate =
                et === 'Code'
                  ? candidate.codePassedDate
                  : et === 'Créneau'
                    ? candidate.creneauPassedDate
                    : candidate.circulationPassedDate;
              const check = checkCandidateExamEligibility(
                candidate,
                et,
                db.settings.referenceDate,
                db.examSessions,
                db.sessions,
                db.settings,
              );
              return (
                <div
                  key={et}
                  className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0 text-xs"
                >
                  <span className="font-semibold text-slate-700">{et}</span>
                  {passedDate || candidate.stage === 'Permis obtenu' ? (
                    <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold tabular-nums">
                      Admis {passedDate ? formatDateFR(passedDate) : ''}
                    </span>
                  ) : check.eligible ? (
                    <span className="px-2.5 py-0.5 rounded bg-blue-50 text-[#1877F2] font-bold">
                      Éligible
                    </span>
                  ) : (
                    <span className="text-rose-600 font-medium text-end max-w-[200px]">
                      {check.reasons[0] ?? 'Non éligible'}
                    </span>
                  )}
                </div>
              );
            })}
          </section>

          <section className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <h2 className="text-[14px] font-bold text-slate-900 mb-3">
              Pièces du dossier
            </h2>
            <div className="space-y-2">
              {[
                ['birthCert', 'Extrait de naissance (S12)'],
                ['medicalCert', 'Certificat médical'],
                ['photos', 'Photos d’identité (x4)'],
                ['idCopy', 'Photocopie CNI'],
                ['residence', 'Certificat de résidence'],
              ].map(([key, label]) => {
                const checked =
                  candidate.documents[key as keyof Candidate['documents']];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      onToggleDocument(
                        candidate,
                        key as keyof Candidate['documents'],
                      )
                    }
                    className="w-full flex items-center justify-between py-1.5 px-2.5 rounded-lg hover:bg-slate-50 text-xs transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 text-slate-700 font-medium">
                      {checked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-500" />
                      )}
                      <span>{label}</span>
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        checked ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    >
                      {checked ? 'Fournie' : 'Manquante'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

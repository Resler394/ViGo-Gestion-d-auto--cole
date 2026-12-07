import React, { useState, useEffect } from 'react';
import { X, Printer } from 'lucide-react';
import type { Candidate, Payment, VigoDatabase } from '../types';
import { formatDZD, formatDateFR } from '../utils/numberToWords';
import { VigoLogoMark } from './VigoIcons';

interface PrintCenterModalProps {
  open: boolean;
  defaultCandidate?: Candidate | null;
  db: VigoDatabase;
  onClose: () => void;
  onOpenReceipt: (p: Payment) => void;
}

export function PrintCenterModal({
  open,
  defaultCandidate,
  db,
  onClose,
  onOpenReceipt,
}: PrintCenterModalProps) {
  const [docType, setDocType] = useState<'fiche' | 'attestation' | 'convocation'>('attestation');
  const [candidateId, setCandidateId] = useState('');

  useEffect(() => {
    if (!open) return;
    setCandidateId(defaultCandidate?.id || db.candidates[0]?.id || '');
    setDocType(defaultCandidate ? 'fiche' : 'attestation');
  }, [open, defaultCandidate, db.candidates]);

  if (!open) return null;

  const candidate = db.candidates.find((c) => c.id === candidateId);
  const candPayments = candidate
    ? db.payments.filter((p) => p.candidateId === candidate.id)
    : [];
  const totalPaid = candPayments.reduce((s, p) => s + p.amount, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-center-title"
    >
      <div className="bg-slate-100 rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 no-print">
          <h2 id="print-center-title" className="text-[15px] font-bold text-slate-900">
            Imprimer un document
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={docType}
              onChange={(e) =>
                setDocType(e.target.value as 'fiche' | 'attestation' | 'convocation')
              }
              className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white"
            >
              <option value="attestation">Attestation d&apos;inscription</option>
              <option value="fiche">Fiche individuelle candidat</option>
              <option value="convocation">Convocation examen</option>
            </select>

            <select
              value={candidateId}
              onChange={(e) => setCandidateId(e.target.value)}
              className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white max-w-[200px]"
            >
              {db.candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.lastName} {c.firstName} ({c.dossierNumber})
                </option>
              ))}
            </select>

            {candPayments[0] && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenReceipt(candPayments[0]);
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Dernier reçu
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimer</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div id="vigo-print-area" className="overflow-y-auto p-6">
          {candidate && (
            <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6 text-slate-900">
              <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                <div className="flex items-start gap-3">
                  <VigoLogoMark className="w-9 h-9" />
                  <div>
                    <div className="text-[15px] font-extrabold">
                      {db.settings.schoolNameFr}
                    </div>
                    <div className="text-[11px] text-slate-500 whitespace-pre-line">
                      {db.settings.address}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Tél : {db.settings.phone} · Agrément {db.settings.agrement}
                    </div>
                  </div>
                </div>
                <div className="text-end font-bold text-[#1877F2]" dir="rtl">
                  {db.settings.schoolNameAr}
                </div>
              </div>

              <div className="text-center">
                <h3 className="text-[18px] font-extrabold uppercase tracking-wide">
                  {docType === 'attestation'
                    ? "ATTESTATION D'INSCRIPTION"
                    : docType === 'fiche'
                      ? 'FICHE INDIVIDUELLE DE CANDIDAT'
                      : "CONVOCATION À L'EXAMEN DU PERMIS DE CONDUIRE"}
                </h3>
                <div className="text-xs text-slate-500 mt-1 tabular-nums">
                  Dossier N° {candidate.dossierNumber} · Fait le{' '}
                  {formatDateFR(db.settings.referenceDate)}
                </div>
              </div>

              <div className="text-xs leading-relaxed space-y-2.5 bg-slate-50 p-5 rounded-xl border border-slate-200/70">
                <div>
                  <span className="text-slate-500 inline-block w-44">Nom & Prénom :</span>
                  <strong className="text-slate-900">
                    {candidate.lastName} {candidate.firstName}
                  </strong>
                  {candidate.lastNameAr && (
                    <span className="ms-2 text-slate-600">
                      ({candidate.lastNameAr} {candidate.firstNameAr})
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-slate-500 inline-block w-44">
                    Date & lieu de naissance :
                  </span>
                  <strong className="tabular-nums">
                    {formatDateFR(candidate.birthDate)} à {candidate.birthPlace}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 inline-block w-44">Adresse :</span>
                  <span>{candidate.address}</span>
                </div>
                <div>
                  <span className="text-slate-500 inline-block w-44">Téléphone :</span>
                  <span className="tabular-nums">{candidate.phone}</span>
                </div>
                <div>
                  <span className="text-slate-500 inline-block w-44">
                    Catégorie demandée :
                  </span>
                  <strong>Permis catégorie {candidate.category}</strong>
                </div>
                <div>
                  <span className="text-slate-500 inline-block w-44">
                    Situation actuelle :
                  </span>
                  <strong>
                    {candidate.stage} ({candidate.status})
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 inline-block w-44">
                    Situation financière :
                  </span>
                  <span className="tabular-nums">
                    Versé {formatDZD(totalPaid)} sur {formatDZD(candidate.totalFee)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between pt-8 text-xs">
                <div>
                  <div className="font-bold">Signature du candidat</div>
                </div>
                <div className="text-end">
                  <div className="font-bold">Le Directeur de l&apos;auto-école</div>
                  <div className="text-[11px] text-slate-400 mt-8">Cachet et signature</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

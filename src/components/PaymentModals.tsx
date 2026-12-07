import React, { useState, useEffect } from 'react';
import { X, Printer, Scissors, AlertCircle } from 'lucide-react';
import type {
  ExpenseCategory,
  Payment,
  PaymentMethod,
  VigoDatabase,
} from '../types';
import { formatDZD, formatDateFR, numberToFrenchWords } from '../utils/numberToWords';
import { VigoLogoMark } from './VigoIcons';

interface PaymentModalProps {
  open: boolean;
  defaultCandidateId?: string;
  db: VigoDatabase;
  onClose: () => void;
  onSubmit: (
    payload: Partial<Payment>,
    printAfter: boolean,
  ) => Promise<void>;
}

export function PaymentModal({
  open,
  defaultCandidateId,
  db,
  onClose,
  onSubmit,
}: PaymentModalProps) {
  const [candidateId, setCandidateId] = useState('');
  const [date, setDate] = useState(db.settings.referenceDate);
  const [amount, setAmount] = useState('15000');
  const [method, setMethod] = useState<PaymentMethod>('Espèces');
  const [object, setObject] = useState("Frais d'inscription");
  const [notes, setNotes] = useState('');
  const [printAfter, setPrintAfter] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const getRemaining = (cid: string) => {
    const c = db.candidates.find((x) => x.id === cid);
    if (!c) return 0;
    const paid = db.payments
      .filter((p) => p.candidateId === cid)
      .reduce((s, p) => s + p.amount, 0);
    return Math.max(0, c.totalFee - paid);
  };

  useEffect(() => {
    if (!open) return;
    const initialCid =
      defaultCandidateId ||
      db.candidates.find((c) => c.status === 'En formation')?.id ||
      db.candidates[0]?.id ||
      '';
    setCandidateId(initialCid);
    setDate(db.settings.referenceDate);
    const rem = getRemaining(initialCid);
    setAmount(rem > 0 ? String(Math.min(15000, rem)) : '15000');
    setMethod('Espèces');
    setObject("Frais d'inscription");
    setNotes('');
    setPrintAfter(true);
    setError('');
  }, [open, defaultCandidateId, db]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!candidateId || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setError('Veuillez sélectionner un candidat et saisir un montant valide.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSubmit(
        {
          candidateId,
          date,
          amount: numericAmount,
          method,
          object,
          notes,
        },
        printAfter,
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du paiement.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="payment-modal-title" className="text-[16px] font-bold text-slate-900">
            Encaisser un paiement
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
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
              Candidat *
            </label>
            <select
              value={candidateId}
              onChange={(e) => {
                setCandidateId(e.target.value);
                const rem = getRemaining(e.target.value);
                if (rem > 0) setAmount(String(Math.min(15000, rem)));
              }}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white focus:outline-none focus:border-[#1877F2]"
            >
              {db.candidates.map((c) => {
                const rem = getRemaining(c.id);
                return (
                  <option key={c.id} value={c.id}>
                    {c.lastName} {c.firstName} — {c.dossierNumber} — Reste {formatDZD(rem)}
                  </option>
                );
              })}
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
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:border-[#1877F2]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Montant (DA) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] font-bold tabular-nums focus:outline-none focus:border-[#1877F2]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Mode
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white focus:outline-none focus:border-[#1877F2]"
              >
                <option value="Espèces">Espèces</option>
                <option value="Chèque">Chèque</option>
                <option value="Virement">Virement</option>
                <option value="CCP">CCP</option>
              </select>
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Objet
              </label>
              <select
                value={object}
                onChange={(e) => setObject(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white focus:outline-none focus:border-[#1877F2]"
              >
                <option value="Frais d'inscription">Frais d&apos;inscription</option>
                <option value="Tranche formation">Tranche formation</option>
                <option value="Solde formation">Solde formation</option>
                <option value="Frais d'examen">Frais d&apos;examen</option>
                <option value="Heures supplémentaires">Heures supplémentaires</option>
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
              placeholder="Observation éventuelle..."
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:border-[#1877F2]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={printAfter}
              onChange={(e) => setPrintAfter(e.target.checked)}
              className="rounded border-slate-300 text-[#1877F2]"
            />
            <span>Imprimer le reçu après enregistrement</span>
          </label>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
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
              {saving ? 'Enregistrement...' : 'Encaisser'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ExpenseModalProps {
  open: boolean;
  defaultDate: string;
  onClose: () => void;
  onSubmit: (payload: {
    date: string;
    category: ExpenseCategory;
    description: string;
    amount: number;
    method: PaymentMethod;
  }) => Promise<void>;
}

export function ExpenseModal({
  open,
  defaultDate,
  onClose,
  onSubmit,
}: ExpenseModalProps) {
  const [date, setDate] = useState(defaultDate);
  const [category, setCategory] = useState<ExpenseCategory>('Carburant');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('Espèces');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setDate(defaultDate);
    setCategory('Carburant');
    setDescription('');
    setAmount('');
    setMethod('Espèces');
    setError('');
  }, [open, defaultDate]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!description.trim() || Number.isNaN(num) || num <= 0) {
      setError('Veuillez saisir un libellé et un montant valide.');
      return;
    }
    await onSubmit({ date, category, description: description.trim(), amount: num, method });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="expense-modal-title" className="text-[16px] font-bold text-slate-900">
            Ajouter une dépense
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
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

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
                Catégorie
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white"
              >
                <option value="Carburant">Carburant</option>
                <option value="Entretien">Entretien</option>
                <option value="Assurance">Assurance</option>
                <option value="Loyer">Loyer</option>
                <option value="Salaire">Salaire</option>
                <option value="Fournitures">Fournitures</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
              Libellé / Description *
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex : Vidange Dacia Sandero"
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Montant (DA) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="4500"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                Mode
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white"
              >
                <option value="Espèces">Espèces</option>
                <option value="Chèque">Chèque</option>
                <option value="Virement">Virement</option>
                <option value="CCP">CCP</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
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

interface ReceiptModalProps {
  payment: Payment | null;
  db: VigoDatabase;
  onClose: () => void;
}

export function ReceiptModal({ payment, db, onClose }: ReceiptModalProps) {
  if (!payment) return null;
  const candidate = db.candidates.find((c) => c.id === payment.candidateId);
  if (!candidate) return null;

  const totalPaid = db.payments
    .filter((p) => p.candidateId === candidate.id)
    .reduce((s, p) => s + p.amount, 0);
  const remaining = Math.max(0, candidate.totalFee - totalPaid);
  const amountWords = numberToFrenchWords(payment.amount);

  const renderCopy = (copyLabel: 'Original' | 'Copie') => (
    <div className="bg-white border border-slate-200 rounded-xl p-5 text-slate-900 text-[11.5px] leading-relaxed">
      <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200">
        <div className="flex items-start gap-2.5">
          <VigoLogoMark className="w-8 h-8" />
          <div>
            <div className="text-[13px] font-extrabold text-slate-900">
              {db.settings.schoolNameFr}
            </div>
            <div className="text-[10px] text-slate-500 whitespace-pre-line">
              {db.settings.address}
            </div>
            <div className="text-[10px] text-slate-500">
              Tél : {db.settings.phone} · Agrément {db.settings.agrement}
            </div>
          </div>
        </div>
        <div className="text-end text-[13px] font-bold text-[#1877F2]" dir="rtl">
          {db.settings.schoolNameAr}
        </div>
      </div>

      <div className="text-center my-3">
        <div className="text-[15px] font-extrabold tracking-wide text-slate-900">
          REÇU DE PAIEMENT
        </div>
        <div className="text-[11px] text-slate-500 tabular-nums">
          N° {payment.receiptNumber} — {formatDateFR(payment.date)} — {copyLabel}
        </div>
      </div>

      <div className="space-y-1.5 my-3">
        <div className="flex items-center gap-4">
          <span className="w-36 text-slate-500 shrink-0">Reçu de</span>
          <span className="font-bold text-slate-900">
            {candidate.gender === 'Femme' ? 'Mme/Mlle' : 'M.'} {candidate.lastName}{' '}
            {candidate.firstName}
            {candidate.lastNameAr
              ? ` — ${candidate.lastNameAr} ${candidate.firstNameAr}`
              : ''}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="w-36 text-slate-500 shrink-0">N° de dossier</span>
          <span className="font-semibold tabular-nums">
            {candidate.dossierNumber} — Permis catégorie {candidate.category}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="w-36 text-slate-500 shrink-0">Objet</span>
          <span className="font-medium">{payment.object}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="w-36 text-slate-500 shrink-0">Mode de paiement</span>
          <span className="font-medium">{payment.method}</span>
        </div>
        <div className="flex items-center gap-4 py-1">
          <span className="w-36 text-slate-500 shrink-0">Montant</span>
          <span className="inline-block px-3.5 py-1 rounded-md border-2 border-slate-800 text-[17px] font-extrabold tabular-nums">
            {formatDZD(payment.amount)}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="w-36 text-slate-500 shrink-0">Arrêté à la somme de</span>
          <span className="font-bold italic text-slate-800">{amountWords}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 border border-slate-200 rounded-lg overflow-hidden my-3 text-center">
        <div className="p-2 border-e border-slate-200 bg-slate-50">
          <div className="text-[10px] text-slate-500">Montant de la formation</div>
          <div className="font-bold tabular-nums mt-0.5">
            {formatDZD(candidate.totalFee)}
          </div>
        </div>
        <div className="p-2 border-e border-slate-200 bg-slate-50">
          <div className="text-[10px] text-slate-500">Total versé</div>
          <div className="font-bold tabular-nums mt-0.5 text-emerald-700">
            {formatDZD(totalPaid)}
          </div>
        </div>
        <div className="p-2 bg-slate-50">
          <div className="text-[10px] text-slate-500">Reste à payer</div>
          <div className="font-bold tabular-nums mt-0.5 text-slate-900">
            {formatDZD(remaining)}
          </div>
        </div>
      </div>

      <div className="text-[9.5px] text-slate-400 mb-4">
        Les sommes versées ne sont pas remboursables en cas d&apos;abandon.
      </div>

      <div className="grid grid-cols-3 gap-4 text-center text-[10.5px] pt-2 border-t border-slate-100">
        <div>
          <div className="font-semibold text-slate-700">Le client</div>
          <div className="text-[9.5px] text-slate-400">Signature</div>
        </div>
        <div>
          <div className="font-semibold text-slate-700">Le caissier</div>
          <div className="text-[9.5px] text-slate-400">{db.settings.cashierName}</div>
        </div>
        <div>
          <div className="font-semibold text-slate-700">Cachet de l&apos;auto-école</div>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="bg-slate-100 rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3 bg-white border-b border-slate-200 flex items-center justify-between no-print">
          <h2 id="receipt-modal-title" className="text-[15px] font-bold text-slate-900">
            Reçu de paiement — N° {payment.receiptNumber}
          </h2>
          <div className="flex items-center gap-2">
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

        <div id="vigo-print-area" className="overflow-y-auto p-5 space-y-3">
          {renderCopy('Original')}
          <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 py-0.5">
            <div className="flex-1 border-t border-dashed border-slate-300" />
            <Scissors className="w-3 h-3" />
            <span>Découper ici</span>
            <div className="flex-1 border-t border-dashed border-slate-300" />
          </div>
          {renderCopy('Copie')}
        </div>
      </div>
    </div>
  );
}

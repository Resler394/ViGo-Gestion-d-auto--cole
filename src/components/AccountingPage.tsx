import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  Receipt,
  Printer,
  Trash2,
  Download,
} from 'lucide-react';
import type { Payment, VigoDatabase } from '../types';
import type { Lang } from '../i18n';
import { TRANSLATIONS } from '../i18n';
import { formatDZD, formatDateFR } from '../utils/numberToWords';

interface AccountingPageProps {
  db: VigoDatabase;
  lang: Lang;
  onOpenPayment: (candidateId?: string) => void;
  onOpenExpense: () => void;
  onPrintReceipt: (payment: Payment) => void;
  onDeletePayment: (id: string) => void;
  onDeleteExpense: (id: string) => void;
}

export function AccountingPage({
  db,
  lang,
  onOpenPayment,
  onOpenExpense,
  onPrintReceipt,
  onDeletePayment,
  onDeleteExpense,
}: AccountingPageProps) {
  const t = TRANSLATIONS[lang];
  const [tab, setTab] = useState<'payments' | 'expenses' | 'unpaid'>('payments');

  const totalRevenue = useMemo(
    () => db.payments.reduce((s, p) => s + p.amount, 0),
    [db.payments],
  );
  const totalExpenses = useMemo(
    () => db.expenses.reduce((s, e) => s + e.amount, 0),
    [db.expenses],
  );
  const netBalance = totalRevenue - totalExpenses;

  const unpaidList = useMemo(() => {
    const paidMap = new Map<string, number>();
    for (const p of db.payments) {
      paidMap.set(p.candidateId, (paidMap.get(p.candidateId) ?? 0) + p.amount);
    }
    return db.candidates
      .filter((c) => c.status === 'En formation')
      .map((c) => {
        const paid = paidMap.get(c.id) ?? 0;
        const remaining = Math.max(0, c.totalFee - paid);
        return { candidate: c, paid, remaining };
      })
      .filter((row) => row.remaining > 0)
      .sort((a, b) => b.remaining - a.remaining);
  }, [db.candidates, db.payments]);

  const totalRemaining = unpaidList.reduce((s, r) => s + r.remaining, 0);

  const exportCsv = () => {
    const rows = [
      ['Type', 'Date', 'Référence', 'Libellé', 'Mode', 'Montant (DA)'],
      ...db.payments.map((p) => {
        const cand = db.candidates.find((c) => c.id === p.candidateId);
        return [
          'Recette',
          p.date,
          p.receiptNumber,
          `${cand ? `${cand.lastName} ${cand.firstName} - ` : ''}${p.object}`,
          p.method,
          String(p.amount),
        ];
      }),
      ...db.expenses.map((e) => [
        'Dépense',
        e.date,
        e.category,
        e.description,
        e.method,
        String(-e.amount),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vigo-comptabilite-${db.settings.referenceDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-slate-900">{t.accounting}</h1>
          <p className="text-xs text-slate-500">
            Suivi des encaissements, reçus officiels, dépenses et créances candidats
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exporter CSV</span>
          </button>
          <button
            type="button"
            onClick={onOpenExpense}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>{t.addExpense}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenPayment()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>{t.collectPayment}</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200/80 p-4">
          <div className="text-[11px] font-medium text-slate-500">Total encaissé</div>
          <div className="text-[20px] font-extrabold text-emerald-600 tabular-nums mt-1">
            {formatDZD(totalRevenue)}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-4">
          <div className="text-[11px] font-medium text-slate-500">Total dépenses</div>
          <div className="text-[20px] font-extrabold text-rose-600 tabular-nums mt-1">
            {formatDZD(totalExpenses)}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-4">
          <div className="text-[11px] font-medium text-slate-500">Solde net</div>
          <div className="text-[20px] font-extrabold text-slate-900 tabular-nums mt-1">
            {formatDZD(netBalance)}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-4">
          <div className="text-[11px] font-medium text-slate-500">{t.kpiRemaining}</div>
          <div className="text-[20px] font-extrabold text-[#DC2626] tabular-nums mt-1">
            {formatDZD(totalRemaining)}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {[
          ['payments', `Recettes (${db.payments.length})`],
          ['expenses', `Dépenses (${db.expenses.length})`],
          ['unpaid', `Impayés candidats (${unpaidList.length})`],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as 'payments' | 'expenses' | 'unpaid')}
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

      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-2xs">
        {tab === 'payments' && (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                  <th className="py-2.5 px-4 text-start">N° Reçu</th>
                  <th className="py-2.5 px-3 text-start">Date</th>
                  <th className="py-2.5 px-3 text-start">Candidat</th>
                  <th className="py-2.5 px-3 text-start">Objet</th>
                  <th className="py-2.5 px-3 text-start">Mode</th>
                  <th className="py-2.5 px-3 text-end">Montant</th>
                  <th className="py-2.5 px-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.payments.map((p) => {
                  const cand = db.candidates.find((c) => c.id === p.candidateId);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4 font-bold tabular-nums text-slate-700">
                        {p.receiptNumber}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-slate-600">
                        {formatDateFR(p.date)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {cand ? `${cand.lastName} ${cand.firstName}` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{p.object}</td>
                      <td className="py-2.5 px-3 text-slate-600">{p.method}</td>
                      <td className="py-2.5 px-3 text-end font-bold text-emerald-700 tabular-nums">
                        {formatDZD(p.amount)}
                      </td>
                      <td className="py-2.5 px-4 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onPrintReceipt(p)}
                          aria-label={`Imprimer reçu ${p.receiptNumber}`}
                          className="p-1.5 rounded text-slate-500 hover:text-[#1877F2] hover:bg-blue-50 cursor-pointer me-1"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePayment(p.id)}
                          aria-label={`Supprimer reçu ${p.receiptNumber}`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'expenses' && (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                  <th className="py-2.5 px-4 text-start">Date</th>
                  <th className="py-2.5 px-3 text-start">Catégorie</th>
                  <th className="py-2.5 px-3 text-start">Description</th>
                  <th className="py-2.5 px-3 text-start">Mode</th>
                  <th className="py-2.5 px-3 text-end">Montant</th>
                  <th className="py-2.5 px-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.expenses.map((ex) => (
                  <tr key={ex.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 tabular-nums text-slate-600">
                      {formatDateFR(ex.date)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                        {ex.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      {ex.description}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{ex.method}</td>
                    <td className="py-2.5 px-3 text-end font-bold text-rose-600 tabular-nums">
                      -{formatDZD(ex.amount)}
                    </td>
                    <td className="py-2.5 px-4 text-end">
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(ex.id)}
                        aria-label={`Supprimer ${ex.description}`}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'unpaid' && (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                  <th className="py-2.5 px-4 text-start">Dossier</th>
                  <th className="py-2.5 px-3 text-start">Candidat</th>
                  <th className="py-2.5 px-3 text-start">Téléphone</th>
                  <th className="py-2.5 px-3 text-end">Formation</th>
                  <th className="py-2.5 px-3 text-end">Versé</th>
                  <th className="py-2.5 px-3 text-end">Reste à payer</th>
                  <th className="py-2.5 px-4 text-end">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {unpaidList.map(({ candidate: c, paid, remaining }) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 tabular-nums font-semibold text-slate-700">
                      {c.dossierNumber}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      {c.lastName} {c.firstName}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-slate-600">{c.phone}</td>
                    <td className="py-2.5 px-3 text-end tabular-nums">
                      {formatDZD(c.totalFee)}
                    </td>
                    <td className="py-2.5 px-3 text-end tabular-nums text-emerald-700 font-semibold">
                      {formatDZD(paid)}
                    </td>
                    <td className="py-2.5 px-3 text-end tabular-nums font-bold text-[#DC2626]">
                      {formatDZD(remaining)}
                    </td>
                    <td className="py-2.5 px-4 text-end">
                      <button
                        type="button"
                        onClick={() => onOpenPayment(c.id)}
                        className="px-3 py-1 rounded-md bg-[#1877F2] hover:bg-[#1464CE] text-white font-semibold cursor-pointer"
                      >
                        Encaisser
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  Search,
  UserPlus,
  Eye,
  CreditCard,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { Candidate, VigoDatabase } from '../types';
import type { Lang } from '../i18n';
import { TRANSLATIONS } from '../i18n';
import { calculateAge } from '../utils/eligibility';
import { formatDZD } from '../utils/numberToWords';

interface CandidatesPageProps {
  db: VigoDatabase;
  lang: Lang;
  onNewCandidate: () => void;
  onSelectCandidate: (c: Candidate) => void;
  onQuickView: (c: Candidate) => void;
  onEditCandidate: (c: Candidate) => void;
  onOpenPayment: (candidateId: string) => void;
  onDeleteCandidate: (id: string) => void;
}

type StageFilter =
  | 'all'
  | 'En formation'
  | 'Code'
  | 'Créneau'
  | 'Circulation'
  | 'Permis obtenu'
  | 'unpaid';

export function CandidatesPage({
  db,
  lang,
  onNewCandidate,
  onSelectCandidate,
  onQuickView,
  onEditCandidate,
  onOpenPayment,
  onDeleteCandidate,
}: CandidatesPageProps) {
  const t = TRANSLATIONS[lang];
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StageFilter>('all');

  const paidByCandidate = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of db.payments) {
      map.set(p.candidateId, (map.get(p.candidateId) ?? 0) + p.amount);
    }
    return map;
  }, [db.payments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.candidates
      .filter((c) => {
        if (filter === 'En formation' && c.status !== 'En formation') return false;
        if (
          (filter === 'Code' ||
            filter === 'Créneau' ||
            filter === 'Circulation' ||
            filter === 'Permis obtenu') &&
          c.stage !== filter
        ) {
          return false;
        }
        if (filter === 'unpaid') {
          const paid = paidByCandidate.get(c.id) ?? 0;
          if (c.totalFee - paid <= 0) return false;
        }
        if (!q) return true;
        return (
          c.lastName.toLowerCase().includes(q) ||
          c.firstName.toLowerCase().includes(q) ||
          `${c.lastName} ${c.firstName}`.toLowerCase().includes(q) ||
          c.dossierNumber.toLowerCase().includes(q) ||
          c.phone.replace(/\s+/g, '').includes(q.replace(/\s+/g, ''))
        );
      })
      .sort((a, b) => b.dossierNumber.localeCompare(a.dossierNumber));
  }, [db.candidates, filter, query, paidByCandidate]);

  const filterTabs: Array<{ id: StageFilter; label: string }> = [
    { id: 'all', label: `Tous (${db.candidates.length})` },
    {
      id: 'En formation',
      label: `En formation (${db.candidates.filter((c) => c.status === 'En formation').length})`,
    },
    { id: 'Code', label: 'Code' },
    { id: 'Créneau', label: 'Créneau' },
    { id: 'Circulation', label: 'Circulation' },
    { id: 'Permis obtenu', label: 'Permis obtenu' },
    { id: 'unpaid', label: 'Avec reste à payer' },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-slate-900">{t.candidates}</h1>
          <p className="text-xs text-slate-500">
            Gestion des dossiers, numérotation automatique, suivi financier et progression
          </p>
        </div>
        <button
          type="button"
          onClick={onNewCandidate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>{t.enrollCandidate}</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-[#1877F2] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full h-9 ps-9 pe-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#1877F2]"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11.5px] font-semibold text-slate-500">
                <th className="py-2.5 px-4 text-start">N° Dossier</th>
                <th className="py-2.5 px-3 text-start">Nom & Prénom</th>
                <th className="py-2.5 px-3 text-start">Cat.</th>
                <th className="py-2.5 px-3 text-start">Âge</th>
                <th className="py-2.5 px-3 text-start">Téléphone</th>
                <th className="py-2.5 px-3 text-start">Étape</th>
                <th className="py-2.5 px-3 text-end">Reste à payer</th>
                <th className="py-2.5 px-4 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12.5px]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-xs text-slate-500">
                    {t.noData}
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const paid = paidByCandidate.get(c.id) ?? 0;
                  const remaining = Math.max(0, c.totalFee - paid);
                  const age = calculateAge(c.birthDate, db.settings.referenceDate);
                  return (
                    <tr
                      key={c.id}
                      onClick={() => onSelectCandidate(c)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-4 font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                        {c.dossierNumber}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900">
                          {c.lastName} {c.firstName}
                        </div>
                        {c.lastNameAr && (
                          <div className="text-[11px] text-slate-400">
                            {c.lastNameAr} {c.firstNameAr}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1877F2] font-bold text-[11px]">
                          {c.category}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-slate-600">{age} ans</td>
                      <td className="py-2.5 px-3 tabular-nums text-slate-600 whitespace-nowrap">
                        {c.phone}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                            c.stage === 'Permis obtenu'
                              ? 'bg-emerald-100 text-emerald-700'
                              : c.stage === 'Circulation'
                                ? 'bg-indigo-100 text-indigo-700'
                                : c.stage === 'Créneau'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {c.stage}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-end tabular-nums whitespace-nowrap">
                        <span
                          className={`font-bold ${
                            remaining > 0 ? 'text-[#DC2626]' : 'text-emerald-600'
                          }`}
                        >
                          {formatDZD(remaining)}
                        </span>
                      </td>
                      <td
                        className="py-2.5 px-4 text-end whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onQuickView(c)}
                            aria-label={`Aperçu ${c.lastName} ${c.firstName}`}
                            title="Aperçu rapide"
                            className="p-1.5 rounded-md text-slate-500 hover:text-[#1877F2] hover:bg-blue-50 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenPayment(c.id)}
                            aria-label={`Encaisser ${c.lastName} ${c.firstName}`}
                            title="Encaisser un paiement"
                            className="p-1.5 rounded-md text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditCandidate(c)}
                            aria-label={`Modifier ${c.lastName} ${c.firstName}`}
                            title="Modifier"
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCandidate(c.id)}
                            aria-label={`Supprimer ${c.lastName} ${c.firstName}`}
                            title="Supprimer"
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

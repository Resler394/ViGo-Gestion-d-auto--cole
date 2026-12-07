import React, { useMemo, useState } from 'react';
import {
  Users,
  ClipboardCheck,
  Calendar as CalendarIcon,
  Wallet,
  UserCheck,
  Car,
  CheckSquare,
  Plus,
  Search,
  UserPlus,
  CreditCard,
  CalendarPlus,
  FilePlus2,
  PenLine,
  Receipt,
  Printer,
  HardDriveDownload,
  Check,
  X,
  Banknote,
  RefreshCw,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import type { ActivePage, Candidate, VigoDatabase } from '../types';
import type { Lang } from '../i18n';
import {
  DAYS_AR_SHORT,
  DAYS_FR_SHORT,
  MONTHS_AR,
  MONTHS_FR,
  TRANSLATIONS,
  formatLongDate,
  translateAlertLabel,
  translateExamType,
} from '../i18n';
import { computeVehicleAlerts } from '../utils/eligibility';
import { formatDZD, formatDateFR } from '../utils/numberToWords';
import { GreetingCityCarIllustration } from './VigoIcons';

interface DashboardViewProps {
  db: VigoDatabase;
  lang: Lang;
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
  onNavigate: (page: ActivePage, entityId?: string) => void;
  onOpenNewCandidate: () => void;
  onOpenCandidateQuick: (candidate: Candidate) => void;
  onOpenPaymentModal: (candidateId?: string) => void;
  onOpenExpenseModal: () => void;
  onOpenSessionModal: (defaultDate?: string) => void;
  onOpenNewExamModal: () => void;
  onOpenNewInstructorModal: () => void;
  onOpenNewVehicleModal: () => void;
  onOpenPrintCenter: () => void;
  onBackupNow: () => void;
  onToggleSessionComplete: (sessionId: string) => void;
  onCancelSession: (sessionId: string) => void;
}

function getWeekBoundsSaturdayToFriday(isoDate: string): { start: string; end: string } {
  const d = new Date(`${isoDate}T00:00:00Z`);
  // JS getDay(): 0=Sun..6=Sat. We want Saturday=0 -> offset = (day + 1) % 7
  const offset = (d.getUTCDay() + 1) % 7;
  const start = new Date(d);
  start.setUTCDate(d.getUTCDate() - offset);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

function formatShortDayHeader(isoDate: string, lang: Lang): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  const dow = d.getUTCDay();
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  if (lang === 'ar') {
    return `${dd}/${mm}`;
  }
  const dayNames = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  return `${dayNames[dow]} ${dd}/${mm}`;
}

export function DashboardView({
  db,
  lang,
  selectedDate,
  onSelectDate,
  onNavigate,
  onOpenNewCandidate,
  onOpenCandidateQuick,
  onOpenPaymentModal,
  onOpenExpenseModal,
  onOpenSessionModal,
  onOpenNewExamModal,
  onOpenNewInstructorModal,
  onOpenNewVehicleModal,
  onOpenPrintCenter,
  onBackupNow,
  onToggleSessionComplete,
  onCancelSession,
}: DashboardViewProps) {
  const t = TRANSLATIONS[lang];
  const refDate = db.settings.referenceDate;
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const [calMonth, setCalMonth] = useState(() => {
    const [y, m] = selectedDate.split('-').map(Number);
    return { year: y || 2026, month: (m || 11) - 1 };
  });

  // Live metrics
  const activeCandidates = useMemo(
    () => db.candidates.filter((c) => c.status === 'En formation'),
    [db.candidates],
  );

  const todayIncome = useMemo(
    () =>
      db.payments
        .filter((p) => p.date === refDate)
        .reduce((sum, p) => sum + p.amount, 0),
    [db.payments, refDate],
  );

  const totalUnpaid = useMemo(() => {
    const paidMap = new Map<string, number>();
    for (const p of db.payments) {
      paidMap.set(p.candidateId, (paidMap.get(p.candidateId) ?? 0) + p.amount);
    }
    return activeCandidates.reduce((sum, c) => {
      const paid = paidMap.get(c.id) ?? 0;
      return sum + Math.max(0, c.totalFee - paid);
    }, 0);
  }, [activeCandidates, db.payments]);

  const permitsThisYear = useMemo(() => {
    const year = refDate.slice(0, 4);
    return db.candidates.filter(
      (c) => c.stage === 'Permis obtenu' && (!c.permitDate || c.permitDate.startsWith(year)),
    ).length;
  }, [db.candidates, refDate]);

  const weekBounds = useMemo(() => getWeekBoundsSaturdayToFriday(selectedDate), [selectedDate]);

  const examsThisWeek = useMemo(
    () =>
      db.examSessions
        .filter((ex) => ex.date >= weekBounds.start && ex.date <= weekBounds.end)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [db.examSessions, weekBounds],
  );

  const sessionsForSelectedDate = useMemo(
    () =>
      db.sessions
        .filter((s) => s.date === selectedDate && s.status !== 'Annulée')
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [db.sessions, selectedDate],
  );

  const activeInstructorsCount = db.instructors.filter((i) => i.active).length;
  const activeVehiclesCount = db.vehicles.filter((v) => v.status === 'En service').length;
  const testsThisMonthCount = db.codeTests.filter((ct) =>
    ct.date.startsWith(refDate.slice(0, 7)),
  ).length;

  const vehicleAlerts = useMemo(
    () => computeVehicleAlerts(db.vehicles, refDate),
    [db.vehicles, refDate],
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return db.candidates
      .filter(
        (c) =>
          c.lastName.toLowerCase().includes(q) ||
          c.firstName.toLowerCase().includes(q) ||
          `${c.lastName} ${c.firstName}`.toLowerCase().includes(q) ||
          c.dossierNumber.toLowerCase().includes(q) ||
          c.phone.replace(/\s+/g, '').includes(q.replace(/\s+/g, '')),
      )
      .slice(0, 8);
  }, [db.candidates, searchQuery]);

  // Calendar grid (Saturday start)
  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(Date.UTC(calMonth.year, calMonth.month, 1));
    // Saturday=0 offset
    const startOffset = (firstOfMonth.getUTCDay() + 1) % 7;
    const gridStart = new Date(firstOfMonth);
    gridStart.setUTCDate(firstOfMonth.getUTCDate() - startOffset);

    const examDates = new Set(db.examSessions.map((e) => e.date));
    const sessionDates = new Set(
      db.sessions.filter((s) => s.status !== 'Annulée').map((s) => s.date),
    );

    const cells: Array<{
      iso: string;
      day: number;
      inMonth: boolean;
      hasExam: boolean;
      hasSession: boolean;
    }> = [];

    for (let i = 0; i < 42; i++) {
      const cellDate = new Date(gridStart);
      cellDate.setUTCDate(gridStart.getUTCDate() + i);
      const iso = cellDate.toISOString().slice(0, 10);
      cells.push({
        iso,
        day: cellDate.getUTCDate(),
        inMonth: cellDate.getUTCMonth() === calMonth.month,
        hasExam: examDates.has(iso),
        hasSession: sessionDates.has(iso),
      });
    }
    return cells;
  }, [calMonth, db.examSessions, db.sessions]);

  const shiftMonth = (delta: number) => {
    setCalMonth((prev) => {
      const d = new Date(Date.UTC(prev.year, prev.month + delta, 1));
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
    });
  };

  const navTiles = [
    {
      id: 'candidates' as ActivePage,
      title: t.candidates,
      subtitle: `${activeCandidates.length} ${t.inTrainingSuffix}`,
      gradient: 'from-[#1877F2] to-[#1464CE]',
      icon: Users,
      onPlus: onOpenNewCandidate,
      plusLabel: t.enrollCandidate,
      isCheck: false,
    },
    {
      id: 'exams' as ActivePage,
      title: t.exams,
      subtitle: `${examsThisWeek.length} ${t.thisWeekSuffix}`,
      gradient: 'from-[#1C3D5D] to-[#152E47]',
      icon: ClipboardCheck,
      onPlus: onOpenNewExamModal,
      plusLabel: t.newExamSession,
      isCheck: false,
    },
    {
      id: 'planning' as ActivePage,
      title: t.planning,
      subtitle: `${sessionsForSelectedDate.length} ${t.todaySessionsSuffix}`,
      gradient: 'from-[#107A57] to-[#0B5F43]',
      icon: CalendarIcon,
      onPlus: () => onOpenSessionModal(selectedDate),
      plusLabel: t.scheduleSession,
      isCheck: false,
    },
    {
      id: 'accounting' as ActivePage,
      title: t.accounting,
      subtitle: `${formatDZD(todayIncome)} ${t.todaySuffix}`,
      gradient: 'from-[#6D4C41] to-[#543930]',
      icon: Wallet,
      onPlus: () => onOpenPaymentModal(),
      plusLabel: t.collectPayment,
      isCheck: false,
    },
    {
      id: 'instructors' as ActivePage,
      title: t.instructors,
      subtitle: `${activeInstructorsCount} ${t.activeSuffix}`,
      gradient: 'from-[#8B1E3F] to-[#6D1430]',
      icon: UserCheck,
      onPlus: onOpenNewInstructorModal,
      plusLabel: lang === 'ar' ? 'مدرب جديد' : 'Nouveau moniteur',
      isCheck: false,
    },
    {
      id: 'vehicles' as ActivePage,
      title: t.vehicles,
      subtitle: `${activeVehiclesCount} ${t.inServiceSuffix}`,
      gradient: 'from-[#9C1458] to-[#7B0E44]',
      icon: Car,
      onPlus: onOpenNewVehicleModal,
      plusLabel: lang === 'ar' ? 'مركبة جديدة' : 'Nouveau véhicule',
      isCheck: false,
    },
    {
      id: 'code-test' as ActivePage,
      title: t.codeTest,
      subtitle: `${testsThisMonthCount} ${t.testsThisMonthSuffix}`,
      gradient: 'from-[#C85A17] to-[#A6460C]',
      icon: CheckSquare,
      onPlus: () => onNavigate('code-test'),
      plusLabel: t.codeTest,
      isCheck: true,
    },
  ];

  const firstPendingExam =
    db.examSessions.find((e) => e.entries.some((en) => en.result === 'En attente')) ??
    db.examSessions[0];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4">
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* Main Left + Center Workspace */}
        <div className="flex-1 min-w-0 w-full">
          {/* Greeting Banner */}
          <div className="flex items-end justify-between gap-4 mb-4">
            <div>
              <h1 className="text-[22px] sm:text-[24px] font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <span>{t.greeting}</span>
                <span aria-hidden="true">👋</span>
              </h1>
              <p className="text-[12.5px] text-slate-500 font-medium mt-0.5">
                {formatLongDate(selectedDate, lang)}
              </p>
            </div>
            <div className="hidden sm:block shrink-0">
              <GreetingCityCarIllustration rtl={lang === 'ar'} />
            </div>
          </div>

          {/* 2-Column Inner Workspace: Colored Rail + Center Feed */}
          <div className="flex flex-col md:flex-row gap-4 items-start">
            {/* Left Colored Module Tiles */}
            <nav
              aria-label="Modules ViGo"
              className="w-full md:w-[218px] shrink-0 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-1 gap-2.5"
            >
              {navTiles.map((tile) => {
                const Icon = tile.icon;
                return (
                  <div
                    key={tile.id}
                    className={`rounded-xl bg-gradient-to-r ${tile.gradient} text-white shadow-xs flex items-center justify-between px-3 py-2.5 transition-transform duration-150 hover:-translate-y-0.5`}
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate(tile.id)}
                      className="flex items-center gap-2.5 text-start flex-1 min-w-0 cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-full bg-white/18 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-white" />
                      </span>
                      <span className="min-w-0 leading-tight">
                        <span className="block text-[13px] font-bold leading-snug">
                          {tile.title}
                        </span>
                        <span className="block text-[10.5px] text-white/85 tabular-nums truncate">
                          {tile.id === 'accounting' ? (
                            <>
                              <span dir="ltr" className="inline-block">
                                {formatDZD(todayIncome)}
                              </span>{' '}
                              {t.todaySuffix}
                            </>
                          ) : (
                            tile.subtitle
                          )}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={tile.onPlus}
                      aria-label={tile.plusLabel}
                      title={tile.plusLabel}
                      className="w-7 h-7 rounded-lg hover:bg-white/20 flex items-center justify-center shrink-0 transition-colors cursor-pointer ms-1"
                    >
                      {tile.isCheck ? (
                        <CheckSquare className="w-3.5 h-3.5 text-white/90" />
                      ) : (
                        <Plus className="w-4 h-4 text-white" />
                      )}
                    </button>
                  </div>
                );
              })}
            </nav>

            {/* Center Content Feed */}
            <div className="flex-1 min-w-0 w-full flex flex-col gap-3.5">
              {/* Live Candidate Search Bar */}
              <div className="relative">
                <div className="flex items-center bg-white border border-slate-200/90 rounded-xl px-3.5 h-10 shadow-2xs focus-within:border-[#1877F2] focus-within:ring-2 focus-within:ring-[#1877F2]/15 transition-all">
                  <Search className="w-4 h-4 text-slate-400 shrink-0 me-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                    placeholder={t.searchPlaceholder}
                    aria-label={t.searchPlaceholder}
                    className="w-full text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                      aria-label="Effacer la recherche"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {searchFocused && searchQuery.trim() !== '' && (
                  <div className="absolute start-0 end-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg z-30 overflow-hidden">
                    {searchResults.length === 0 ? (
                      <div className="px-4 py-3 text-xs text-slate-500">
                        {lang === 'ar' ? 'لم يتم العثور على أي مترشح.' : 'Aucun candidat trouvé.'}
                      </div>
                    ) : (
                      <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                        {searchResults.map((c) => (
                          <li key={c.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchQuery('');
                                onOpenCandidateQuick(c);
                              }}
                              className="w-full px-4 py-2.5 flex items-center justify-between text-start hover:bg-blue-50/60 transition-colors cursor-pointer"
                            >
                              <div>
                                <div className="text-[13px] font-semibold text-slate-900">
                                  {c.lastName} {c.firstName}{' '}
                                  {c.lastNameAr && (
                                    <span className="text-slate-500 font-normal ms-1">
                                      · {c.lastNameAr} {c.firstNameAr}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 tabular-nums">
                                  {c.dossierNumber} · {c.phone} · {t.testCol}: {c.stage}
                                </div>
                              </div>
                              <span className="text-[11px] font-semibold text-[#1877F2] bg-blue-50 px-2 py-0.5 rounded-md">
                                Permis {c.category}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* 2-Row Quick Actions Bar */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onOpenNewCandidate}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/90 text-[12px] font-medium text-slate-700 hover:border-blue-300 hover:text-[#1877F2] hover:bg-blue-50/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#1877F2]" />
                  <span>{t.enrollCandidate}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPaymentModal()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/90 text-[12px] font-medium text-slate-700 hover:border-emerald-300 hover:text-emerald-700 hover:bg-emerald-50/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t.collectPayment}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSessionModal(selectedDate)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/90 text-[12px] font-medium text-slate-700 hover:border-teal-300 hover:text-teal-700 hover:bg-teal-50/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <CalendarPlus className="w-3.5 h-3.5 text-teal-600" />
                  <span>{t.scheduleSession}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenNewExamModal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/90 text-[12px] font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FilePlus2 className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{t.newExamSession}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (firstPendingExam) {
                      onNavigate('exam-detail', firstPendingExam.id);
                    } else {
                      onNavigate('exams');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/90 text-[12px] font-medium text-slate-700 hover:border-amber-300 hover:text-amber-700 hover:bg-amber-50/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <PenLine className="w-3.5 h-3.5 text-amber-600" />
                  <span>{t.enterResults}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenExpenseModal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/90 text-[12px] font-medium text-slate-700 hover:border-rose-300 hover:text-rose-700 hover:bg-rose-50/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Receipt className="w-3.5 h-3.5 text-rose-600" />
                  <span>{t.addExpense}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenPrintCenter}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/90 text-[12px] font-medium text-slate-700 hover:border-slate-300 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-600" />
                  <span>{t.printDocument}</span>
                </button>
                <button
                  type="button"
                  onClick={onBackupNow}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/90 text-[12px] font-medium text-slate-700 hover:border-blue-300 hover:text-[#1877F2] hover:bg-blue-50/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <HardDriveDownload className="w-3.5 h-3.5 text-[#1877F2]" />
                  <span>{t.backupNow}</span>
                </button>
              </div>

              {/* Card 1: Examens de cette semaine */}
              <section className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                    <ClipboardCheck className="w-4 h-4 text-[#1C3D5D] shrink-0" />
                    <h2 className="text-[14px] font-bold text-slate-900">
                      {t.examsThisWeek}
                    </h2>
                    <span className="text-[12px] text-slate-400 tabular-nums whitespace-nowrap">
                      {lang === 'ar'
                        ? `من ${formatDateFR(weekBounds.start).slice(0, 5)} إلى ${formatDateFR(weekBounds.end).slice(0, 5)}`
                        : `du ${formatDateFR(weekBounds.start).slice(0, 5)} au ${formatDateFR(weekBounds.end).slice(0, 5)}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenNewExamModal}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-[11.5px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.newSessionShort}</span>
                  </button>
                </div>

                {examsThisWeek.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-slate-500">
                    {lang === 'ar'
                      ? 'لا توجد امتحانات مبرمجة هذا الأسبوع.'
                      : 'Aucun examen programmé cette semaine.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-start border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-[11.5px] font-semibold text-slate-500">
                          <th className="py-2 px-4 text-start">{t.dateCol}</th>
                          <th className="py-2 px-3 text-start">{t.testCol}</th>
                          <th className="py-2 px-3 text-start">{t.candidatesCol}</th>
                          <th className="py-2 px-4 text-end">{t.statusCol}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {examsThisWeek.map((ex) => {
                          const hasPending = ex.entries.some(
                            (e) => e.result === 'En attente',
                          );
                          const names = ex.entries
                            .map((e) => {
                              const c = db.candidates.find((x) => x.id === e.candidateId);
                              return c ? `${c.lastName} ${c.firstName}` : '';
                            })
                            .filter(Boolean)
                            .join(', ');
                          return (
                            <tr
                              key={ex.id}
                              onClick={() => onNavigate('exam-detail', ex.id)}
                              className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                            >
                              <td className="py-2.5 px-4 whitespace-nowrap tabular-nums">
                                <div className="text-[12.5px] font-bold text-slate-800">
                                  {formatShortDayHeader(ex.date, lang)}
                                </div>
                                <div className="text-[11px] text-slate-400">{ex.time}</div>
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <span className="inline-block px-2 py-0.5 rounded-md bg-blue-50 text-[#1877F2] text-[11.5px] font-semibold">
                                  {translateExamType(ex.examType, lang)}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-[12px] text-slate-600 max-w-[300px]">
                                <span className="font-bold text-slate-900 me-1.5 tabular-nums">
                                  {ex.entries.length}
                                </span>
                                <span className="truncate inline-block align-bottom max-w-[260px]">
                                  {names || '—'}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 text-end whitespace-nowrap">
                                {hasPending || ex.entries.length === 0 ? (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onNavigate('exam-detail', ex.id);
                                    }}
                                    className="px-2.5 py-1 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11px] font-semibold transition-colors cursor-pointer"
                                  >
                                    {t.resultsPending}
                                  </button>
                                ) : (
                                  <span className="inline-block px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                                    {t.completed}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Card 2: Cours et séances d'aujourd'hui */}
              <section className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CalendarIcon className="w-4 h-4 text-[#8B1E3F] shrink-0" />
                    <h2 className="text-[14px] font-bold text-slate-900 truncate">
                      {selectedDate === refDate
                        ? t.todayLessons
                        : `${t.planning} · ${formatDateFR(selectedDate)}`}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenSessionModal(selectedDate)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-[11.5px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.scheduleSession}</span>
                  </button>
                </div>

                {sessionsForSelectedDate.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-slate-500">
                    {lang === 'ar'
                      ? 'لا توجد حصص مبرمجة لهذا اليوم.'
                      : 'Aucune séance programmée pour cette date.'}
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {sessionsForSelectedDate.map((sess) => {
                      const inst = db.instructors.find((i) => i.id === sess.instructorId);
                      const veh = db.vehicles.find((v) => v.id === sess.vehicleId);
                      const firstCand = db.candidates.find(
                        (c) => c.id === sess.candidateIds[0],
                      );
                      const candLabel =
                        sess.type === 'Code' && sess.candidateIds.length > 1
                          ? `Cours collectif (${sess.candidateIds.length} candidats)`
                          : firstCand
                            ? `${firstCand.lastName} ${firstCand.firstName}`
                            : 'Candidat';
                      const isDone = sess.status === 'Effectuée';

                      return (
                        <li
                          key={sess.id}
                          className={`px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                            isDone ? 'bg-emerald-50/35' : 'hover:bg-slate-50/70'
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="text-[12.5px] font-bold text-[#1877F2] tabular-nums w-11 shrink-0">
                              {sess.startTime}
                            </span>
                            <div className="min-w-0">
                              <div className="text-[12.5px] font-bold text-slate-900 truncate">
                                {candLabel}{' '}
                                <span className="font-normal text-slate-400">·</span>{' '}
                                <span className="font-medium text-slate-600">{sess.type}</span>
                                {isDone && (
                                  <span className="ms-2 text-[10.5px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                                    Effectuée
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate tabular-nums">
                                {inst?.name ?? '—'}
                                {veh ? ` · ${veh.plate}` : ''}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onToggleSessionComplete(sess.id)}
                              aria-label={`Marquer la séance de ${candLabel} à ${sess.startTime} comme effectuée`}
                              title={isDone ? 'Annuler validation' : 'Marquer effectuée'}
                              className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                                isDone
                                  ? 'bg-emerald-600 text-white'
                                  : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onCancelSession(sess.id)}
                              aria-label={`Annuler la séance de ${candLabel} à ${sess.startTime}`}
                              title="Annuler la séance"
                              className="w-7 h-7 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </div>

        {/* Right Panel: 2x2 KPIs + Mini Calendar + Vehicle Alerts */}
        <aside className="w-full lg:w-[296px] xl:w-[310px] shrink-0 flex flex-col gap-3.5">
          {/* 2x2 KPI Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('candidates')}
              className="bg-[#EEF4FF] hover:bg-[#E4EEFF] border border-blue-100 rounded-xl p-3 text-start transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Users className="w-4 h-4 text-[#1877F2] shrink-0" />
                <span className="text-[11px] font-medium text-slate-600 leading-tight">
                  {t.kpiInTraining}
                </span>
              </div>
              <div className="text-[20px] font-extrabold text-slate-900 tabular-nums leading-none">
                {activeCandidates.length}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('accounting')}
              className="bg-[#ECFDF5] hover:bg-[#E0FAEE] border border-emerald-100 rounded-xl p-3 text-start transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Banknote className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-[11px] font-medium text-slate-600 leading-tight">
                  {t.kpiTodayCash}
                </span>
              </div>
              <div className="text-[18px] font-extrabold text-slate-900 tabular-nums leading-none" dir="ltr">
                {formatDZD(todayIncome)}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('accounting')}
              className="bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-orange-100 rounded-xl p-3 text-start transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <RefreshCw className="w-4 h-4 text-orange-600 shrink-0" />
                <span className="text-[11px] font-medium text-slate-600 leading-tight">
                  {t.kpiRemaining}
                </span>
              </div>
              <div className="text-[17px] font-extrabold text-[#DC2626] tabular-nums leading-none" dir="ltr">
                {formatDZD(totalUnpaid)}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('candidates')}
              className="bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-purple-100 rounded-xl p-3 text-start transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <BarChart2 className="w-4 h-4 text-purple-600 shrink-0" />
                <span className="text-[11px] font-medium text-slate-600 leading-tight">
                  {t.kpiPermits2026}
                </span>
              </div>
              <div className="text-[20px] font-extrabold text-slate-900 tabular-nums leading-none">
                {permitsThisYear}
              </div>
            </button>
          </div>

          {/* Mini Interactive Calendar */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-3.5">
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Mois précédent"
                className="p-1 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="text-[13px] font-bold text-slate-900">
                {(lang === 'ar' ? MONTHS_AR : MONTHS_FR)[calMonth.month]} {calMonth.year}
              </div>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Mois suivant"
                className="p-1 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
              {(lang === 'ar'
                ? [
                    DAYS_AR_SHORT[6],
                    DAYS_AR_SHORT[0],
                    DAYS_AR_SHORT[1],
                    DAYS_AR_SHORT[2],
                    DAYS_AR_SHORT[3],
                    DAYS_AR_SHORT[4],
                    DAYS_AR_SHORT[5],
                  ]
                : [
                    DAYS_FR_SHORT[6],
                    DAYS_FR_SHORT[0],
                    DAYS_FR_SHORT[1],
                    DAYS_FR_SHORT[2],
                    DAYS_FR_SHORT[3],
                    DAYS_FR_SHORT[4],
                    DAYS_FR_SHORT[5],
                  ]
              ).map((dLabel) => (
                <div key={dLabel} className="text-[10.5px] font-semibold text-slate-400">
                  {dLabel}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {calendarCells.map((cell) => {
                const isSelected = cell.iso === selectedDate;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => onSelectDate(cell.iso)}
                    className={`h-8 rounded-lg flex flex-col items-center justify-center relative transition-colors cursor-pointer tabular-nums ${
                      isSelected
                        ? 'bg-[#1877F2] text-white font-bold shadow-xs'
                        : cell.inMonth
                          ? 'text-slate-700 hover:bg-slate-100 font-medium'
                          : 'text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-[11.5px] leading-none">{cell.day}</span>
                    {(cell.hasExam || cell.hasSession) && (
                      <span className="flex items-center gap-0.5 mt-0.5">
                        {cell.hasExam && (
                          <span
                            className={`w-1 h-1 rounded-full ${
                              isSelected ? 'bg-white' : 'bg-indigo-500'
                            }`}
                          />
                        )}
                        {cell.hasSession && (
                          <span
                            className={`w-1 h-1 rounded-full ${
                              isSelected ? 'bg-blue-200' : 'bg-[#1877F2]'
                            }`}
                          />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-3 text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  <span>{t.examDot}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1877F2]" />
                  <span>{t.sessionsDot}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectDate(refDate);
                  const [y, m] = refDate.split('-').map(Number);
                  setCalMonth({ year: y, month: m - 1 });
                }}
                className="font-semibold text-[#1877F2] hover:underline cursor-pointer"
              >
                {t.todayBtn}
              </button>
            </div>
          </div>

          {/* Alertes véhicules */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="px-3.5 py-2.5 border-b border-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#1C3D5D]" />
              <h2 className="text-[13.5px] font-bold text-slate-900">
                {t.vehicleAlerts}
              </h2>
            </div>
            {vehicleAlerts.length === 0 ? (
              <div className="px-3.5 py-4 text-xs text-slate-500">
                {lang === 'ar' ? 'لا توجد تنبيهات حالياً.' : 'Aucune alerte véhicule.'}
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {vehicleAlerts.slice(0, 5).map((alert) => {
                  const isExpired = alert.severity === 'expired';
                  return (
                    <li key={alert.id}>
                      <button
                        type="button"
                        onClick={() => onNavigate('vehicles', alert.vehicleId)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-start hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                              isExpired
                                ? 'bg-rose-100 text-rose-600'
                                : 'bg-amber-100 text-amber-600'
                            }`}
                          >
                            <Car className="w-3.5 h-3.5" />
                          </span>
                          <span className="text-[11.5px] leading-snug text-slate-700 font-medium">
                            <span className="font-bold text-slate-900 tabular-nums" dir="ltr">
                              {alert.plate}
                            </span>{' '}
                            — {translateAlertLabel(alert.label, lang)} :{' '}
                            {isExpired
                              ? `${t.expiredSince} ${formatDateFR(alert.date)}`
                              : `${t.expiresIn} ${alert.daysLeft} ${t.daysUnit} — ${formatDateFR(
                                  alert.date,
                                )}`}
                          </span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

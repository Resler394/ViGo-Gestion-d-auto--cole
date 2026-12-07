import React, { useEffect, useState } from 'react';
import { vigoApi } from './api/client';
import type {
  ActivePage,
  Candidate,
  Instructor,
  Payment,
  Vehicle,
  VigoDatabase,
} from './types';
import type { Lang } from './i18n';
import { TRANSLATIONS } from './i18n';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import {
  CandidateFormModal,
  CandidateQuickModal,
} from './components/CandidateModals';
import { CandidatesPage } from './components/CandidatesPage';
import { CandidateDetailView } from './components/CandidateDetailView';
import {
  ExpenseModal,
  PaymentModal,
  ReceiptModal,
} from './components/PaymentModals';
import { PlanningPage } from './components/PlanningPage';
import { SessionModal } from './components/SessionModal';
import { ExamsPage, NewExamModal } from './components/ExamsPage';
import { ExamDetailView } from './components/ExamDetailView';
import { AccountingPage } from './components/AccountingPage';
import {
  InstructorModal,
  InstructorsPage,
} from './components/InstructorsPage';
import { VehicleModal, VehiclesPage } from './components/VehiclesPage';
import { CodeTestPage } from './components/CodeTestPage';
import { SettingsPage } from './components/SettingsPage';
import { PrintCenterModal } from './components/PrintCenterModal';

export default function App() {
  const [db, setDb] = useState<VigoDatabase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lang, setLang] = useState<Lang>('fr');

  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-19');

  // Modals state
  const [candFormOpen, setCandFormOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [quickCandidateId, setQuickCandidateId] = useState<string | null>(null);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentCandidateId, setPaymentCandidateId] = useState<string | undefined>(undefined);
  const [activeReceipt, setActiveReceipt] = useState<Payment | null>(null);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);

  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [sessionDefaultDate, setSessionDefaultDate] = useState<string | undefined>(undefined);
  const [sessionDefaultCandidateId, setSessionDefaultCandidateId] = useState<string | undefined>(
    undefined,
  );

  const [newExamModalOpen, setNewExamModalOpen] = useState(false);
  const [instModalOpen, setInstModalOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);

  const [vehModalOpen, setVehModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  const [codeTestCandidateId, setCodeTestCandidateId] = useState<string | undefined>(undefined);
  const [printCenterOpen, setPrintCenterOpen] = useState(false);
  const [printCandidate, setPrintCandidate] = useState<Candidate | null>(null);
  const [toast, setToast] = useState<string>('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    vigoApi
      .getState()
      .then((data) => {
        setDb(data);
        setSelectedDate(data.settings.referenceDate || '2026-11-19');
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Erreur de chargement');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !db) {
    return (
      <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-slate-200 px-8 py-6 text-center shadow-sm">
          {error ? (
            <div className="text-sm font-semibold text-rose-600">{error}</div>
          ) : (
            <div className="text-sm font-semibold text-slate-600">
              Chargement de ViGo...
            </div>
          )}
        </div>
      </div>
    );
  }

  const t = TRANSLATIONS[lang];

  const handleNavigate = (page: ActivePage, entityId?: string) => {
    setActivePage(page);
    if (page === 'candidate-detail' && entityId) {
      setSelectedCandidateId(entityId);
    }
    if (page === 'exam-detail' && entityId) {
      setSelectedExamId(entityId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackupNow = async () => {
    const res = await vigoApi.createBackup();
    setDb(res.db);
    const blob = new Blob([JSON.stringify(res.db, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vigo-sauvegarde-${res.db.settings.referenceDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(t.backupSuccess);
  };

  const handleResetDemo = async () => {
    const res = await vigoApi.resetDemo();
    setDb(res.db);
    setSelectedDate(res.db.settings.referenceDate);
    setActivePage('dashboard');
    showToast('Données de démonstration réinitialisées.');
  };

  const quickCandidate = quickCandidateId
    ? db.candidates.find((c) => c.id === quickCandidateId) ?? null
    : null;
  const activeCandidate = selectedCandidateId
    ? db.candidates.find((c) => c.id === selectedCandidateId) ?? null
    : null;
  const activeExam = selectedExamId
    ? db.examSessions.find((e) => e.id === selectedExamId) ?? null
    : null;

  const getBreadcrumb = (): string => {
    switch (activePage) {
      case 'candidates':
        return t.candidates;
      case 'candidate-detail':
        return activeCandidate
          ? `${activeCandidate.lastName} ${activeCandidate.firstName}`
          : t.candidates;
      case 'exams':
        return t.exams;
      case 'exam-detail':
        return activeExam ? `Session ${activeExam.examType}` : t.exams;
      case 'planning':
        return t.planning;
      case 'accounting':
        return t.accounting;
      case 'instructors':
        return t.instructors;
      case 'vehicles':
        return t.vehicles;
      case 'code-test':
        return t.codeTest;
      case 'settings':
        return t.settings;
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-slate-900 flex flex-col">
      <TopBar
        activePage={activePage}
        pageBreadcrumb={getBreadcrumb()}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'fr' ? 'ar' : 'fr'))}
        onNavigate={(p) => handleNavigate(p)}
        onBackupNow={handleBackupNow}
        onResetDemo={handleResetDemo}
        settings={db.settings}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 end-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold no-print"
        >
          {toast}
        </div>
      )}

      <main className="flex-1 pb-8">
        {activePage === 'dashboard' && (
          <DashboardView
            db={db}
            lang={lang}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onNavigate={handleNavigate}
            onOpenNewCandidate={() => {
              setEditingCandidate(null);
              setCandFormOpen(true);
            }}
            onOpenCandidateQuick={(c) => setQuickCandidateId(c.id)}
            onOpenPaymentModal={(cid) => {
              setPaymentCandidateId(cid);
              setPaymentModalOpen(true);
            }}
            onOpenExpenseModal={() => setExpenseModalOpen(true)}
            onOpenSessionModal={(d) => {
              setSessionDefaultDate(d || selectedDate);
              setSessionDefaultCandidateId(undefined);
              setSessionModalOpen(true);
            }}
            onOpenNewExamModal={() => setNewExamModalOpen(true)}
            onOpenNewInstructorModal={() => {
              setEditingInstructor(null);
              setInstModalOpen(true);
            }}
            onOpenNewVehicleModal={() => {
              setEditingVehicle(null);
              setVehModalOpen(true);
            }}
            onOpenPrintCenter={() => {
              setPrintCandidate(null);
              setPrintCenterOpen(true);
            }}
            onBackupNow={handleBackupNow}
            onToggleSessionComplete={async (id) => {
              const cur = db.sessions.find((s) => s.id === id);
              if (!cur) return;
              const nextStatus =
                cur.status === 'Effectuée' ? 'Planifiée' : 'Effectuée';
              const res = await vigoApi.updateSession(id, { status: nextStatus });
              setDb(res.db);
            }}
            onCancelSession={async (id) => {
              const res = await vigoApi.updateSession(id, { status: 'Annulée' });
              setDb(res.db);
            }}
          />
        )}

        {activePage === 'candidates' && (
          <CandidatesPage
            db={db}
            lang={lang}
            onNewCandidate={() => {
              setEditingCandidate(null);
              setCandFormOpen(true);
            }}
            onSelectCandidate={(c) => handleNavigate('candidate-detail', c.id)}
            onQuickView={(c) => setQuickCandidateId(c.id)}
            onEditCandidate={(c) => {
              setEditingCandidate(c);
              setCandFormOpen(true);
            }}
            onOpenPayment={(cid) => {
              setPaymentCandidateId(cid);
              setPaymentModalOpen(true);
            }}
            onDeleteCandidate={async (id) => {
              const res = await vigoApi.deleteCandidate(id);
              setDb(res.db);
              showToast('Dossier candidat supprimé.');
            }}
          />
        )}

        {activePage === 'candidate-detail' && activeCandidate && (
          <CandidateDetailView
            candidate={activeCandidate}
            db={db}
            onBack={() => handleNavigate('candidates')}
            onEdit={(c) => {
              setEditingCandidate(c);
              setCandFormOpen(true);
            }}
            onOpenPayment={(cid) => {
              setPaymentCandidateId(cid);
              setPaymentModalOpen(true);
            }}
            onOpenSchedule={(cid) => {
              setSessionDefaultDate(selectedDate);
              setSessionDefaultCandidateId(cid);
              setSessionModalOpen(true);
            }}
            onPrintReceipt={(p) => setActiveReceipt(p)}
            onPrintCandidateSheet={(c) => {
              setPrintCandidate(c);
              setPrintCenterOpen(true);
            }}
            onToggleDocument={async (cand, docKey) => {
              const res = await vigoApi.updateCandidate(cand.id, {
                documents: {
                  ...cand.documents,
                  [docKey]: !cand.documents[docKey],
                },
              });
              setDb(res.db);
            }}
          />
        )}

        {activePage === 'planning' && (
          <PlanningPage
            db={db}
            lang={lang}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onOpenNewSession={(d) => {
              setSessionDefaultDate(d);
              setSessionDefaultCandidateId(undefined);
              setSessionModalOpen(true);
            }}
            onToggleComplete={async (id) => {
              const cur = db.sessions.find((s) => s.id === id);
              if (!cur) return;
              const nextStatus =
                cur.status === 'Effectuée' ? 'Planifiée' : 'Effectuée';
              const res = await vigoApi.updateSession(id, { status: nextStatus });
              setDb(res.db);
            }}
            onCancelSession={async (id) => {
              const res = await vigoApi.updateSession(id, { status: 'Annulée' });
              setDb(res.db);
            }}
          />
        )}

        {activePage === 'exams' && (
          <ExamsPage
            db={db}
            lang={lang}
            onOpenExam={(id) => handleNavigate('exam-detail', id)}
            onOpenNewExam={() => setNewExamModalOpen(true)}
            onDeleteExam={async (id) => {
              const res = await vigoApi.deleteExam(id);
              setDb(res.db);
            }}
          />
        )}

        {activePage === 'exam-detail' && activeExam && (
          <ExamDetailView
            key={activeExam.id}
            examSession={activeExam}
            db={db}
            onBack={() => handleNavigate('exams')}
            onSaveExam={async (updated) => {
              const res = await vigoApi.updateExam(updated.id, updated);
              setDb(res.db);
            }}
          />
        )}

        {activePage === 'accounting' && (
          <AccountingPage
            db={db}
            lang={lang}
            onOpenPayment={(cid) => {
              setPaymentCandidateId(cid);
              setPaymentModalOpen(true);
            }}
            onOpenExpense={() => setExpenseModalOpen(true)}
            onPrintReceipt={(p) => setActiveReceipt(p)}
            onDeletePayment={async (id) => {
              const res = await vigoApi.deletePayment(id);
              setDb(res.db);
            }}
            onDeleteExpense={async (id) => {
              const res = await vigoApi.deleteExpense(id);
              setDb(res.db);
            }}
          />
        )}

        {activePage === 'instructors' && (
          <InstructorsPage
            db={db}
            lang={lang}
            onOpenNew={() => {
              setEditingInstructor(null);
              setInstModalOpen(true);
            }}
            onEdit={(inst) => {
              setEditingInstructor(inst);
              setInstModalOpen(true);
            }}
            onDelete={async (id) => {
              const res = await vigoApi.deleteInstructor(id);
              setDb(res.db);
            }}
          />
        )}

        {activePage === 'vehicles' && (
          <VehiclesPage
            db={db}
            lang={lang}
            onOpenNew={() => {
              setEditingVehicle(null);
              setVehModalOpen(true);
            }}
            onEdit={(v) => {
              setEditingVehicle(v);
              setVehModalOpen(true);
            }}
            onDelete={async (id) => {
              const res = await vigoApi.deleteVehicle(id);
              setDb(res.db);
            }}
          />
        )}

        {activePage === 'code-test' && (
          <CodeTestPage
            db={db}
            defaultCandidateId={codeTestCandidateId}
            onSaveResult={async (payload) => {
              const res = await vigoApi.saveCodeTest(payload);
              setDb(res.db);
            }}
          />
        )}

        {activePage === 'settings' && (
          <SettingsPage
            db={db}
            onSaveSettings={async (next) => {
              const res = await vigoApi.updateSettings(next);
              setDb(res.db);
            }}
            onBackupNow={handleBackupNow}
            onRestoreFromJson={async (payload) => {
              const res = await vigoApi.restoreBackup(payload);
              setDb(res.db);
            }}
            onResetDemo={handleResetDemo}
          />
        )}
      </main>

      {/* Modals */}
      <CandidateFormModal
        open={candFormOpen}
        initialCandidate={editingCandidate}
        db={db}
        onClose={() => setCandFormOpen(false)}
        onSave={async (payload, existingId) => {
          if (existingId) {
            const res = await vigoApi.updateCandidate(existingId, payload);
            setDb(res.db);
            showToast('Dossier candidat mis à jour.');
          } else {
            const res = await vigoApi.createCandidate(payload);
            setDb(res.db);
            setQuickCandidateId(res.candidate.id);
          }
        }}
      />

      <CandidateQuickModal
        candidate={quickCandidate}
        db={db}
        lang={lang}
        onClose={() => setQuickCandidateId(null)}
        onEdit={(c) => {
          setEditingCandidate(c);
          setCandFormOpen(true);
        }}
        onOpenFullFile={(c) => handleNavigate('candidate-detail', c.id)}
        onOpenPayment={(cid) => {
          setPaymentCandidateId(cid);
          setPaymentModalOpen(true);
        }}
        onOpenSchedule={(cid) => {
          setSessionDefaultDate(selectedDate);
          setSessionDefaultCandidateId(cid);
          setSessionModalOpen(true);
        }}
        onOpenCodeTest={(cid) => {
          setCodeTestCandidateId(cid);
          handleNavigate('code-test');
        }}
        onPrintCandidateSheet={(c) => {
          setPrintCandidate(c);
          setPrintCenterOpen(true);
        }}
      />

      <PaymentModal
        open={paymentModalOpen}
        defaultCandidateId={paymentCandidateId}
        db={db}
        onClose={() => setPaymentModalOpen(false)}
        onSubmit={async (payload, printAfter) => {
          const res = await vigoApi.createPayment(payload);
          setDb(res.db);
          if (printAfter) {
            setActiveReceipt(res.payment);
          } else {
            showToast(`Paiement ${res.payment.receiptNumber} enregistré.`);
          }
        }}
      />

      <ExpenseModal
        open={expenseModalOpen}
        defaultDate={db.settings.referenceDate}
        onClose={() => setExpenseModalOpen(false)}
        onSubmit={async (payload) => {
          const res = await vigoApi.createExpense(payload);
          setDb(res.db);
          showToast('Dépense enregistrée.');
        }}
      />

      <ReceiptModal
        payment={activeReceipt}
        db={db}
        onClose={() => setActiveReceipt(null)}
      />

      <SessionModal
        open={sessionModalOpen}
        defaultDate={sessionDefaultDate}
        defaultCandidateId={sessionDefaultCandidateId}
        db={db}
        onClose={() => setSessionModalOpen(false)}
        onSubmit={async (payload) => {
          const res = await vigoApi.createSession(payload);
          setDb(res.db);
          showToast('Séance programmée.');
        }}
      />

      <NewExamModal
        open={newExamModalOpen}
        defaultDate={selectedDate}
        onClose={() => setNewExamModalOpen(false)}
        onSubmit={async (payload) => {
          const res = await vigoApi.createExam(payload);
          setDb(res.db);
          handleNavigate('exam-detail', res.examSession.id);
          return res.examSession;
        }}
      />

      <InstructorModal
        open={instModalOpen}
        initial={editingInstructor}
        db={db}
        onClose={() => setInstModalOpen(false)}
        onSave={async (payload, existingId) => {
          if (existingId) {
            const res = await vigoApi.updateInstructor(existingId, payload);
            setDb(res.db);
          } else {
            const res = await vigoApi.createInstructor(payload);
            setDb(res.db);
          }
        }}
      />

      <VehicleModal
        open={vehModalOpen}
        initial={editingVehicle}
        db={db}
        onClose={() => setVehModalOpen(false)}
        onSave={async (payload, existingId) => {
          if (existingId) {
            const res = await vigoApi.updateVehicle(existingId, payload);
            setDb(res.db);
          } else {
            const res = await vigoApi.createVehicle(payload);
            setDb(res.db);
          }
        }}
      />

      <PrintCenterModal
        open={printCenterOpen}
        defaultCandidate={printCandidate}
        db={db}
        onClose={() => setPrintCenterOpen(false)}
        onOpenReceipt={(p) => setActiveReceipt(p)}
      />
    </div>
  );
}

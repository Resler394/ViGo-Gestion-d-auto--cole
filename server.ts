import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { loadDb, resetDb, saveDb } from './server/store';
import type {
  BackupRecord,
  Candidate,
  CodeTestResult,
  ExamResult,
  ExamSession,
  Expense,
  Instructor,
  Payment,
  SchoolSettings,
  TrainingSession,
  Vehicle,
  VigoDatabase,
} from './src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function nextId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function generateNextDossierNumber(db: VigoDatabase): string {
  const year = db.settings.referenceDate.slice(0, 4) || '2026';
  let maxSeq = 0;
  for (const c of db.candidates) {
    const [y, seqStr] = c.dossierNumber.split('/');
    if (y === year) {
      const seq = Number.parseInt(seqStr, 10);
      if (!Number.isNaN(seq) && seq > maxSeq) maxSeq = seq;
    }
  }
  return `${year}/${String(maxSeq + 1).padStart(4, '0')}`;
}

function generateNextReceiptNumber(db: VigoDatabase): string {
  const year = db.settings.referenceDate.slice(0, 4) || '2026';
  let maxSeq = 58;
  for (const p of db.payments) {
    const parts = p.receiptNumber.split('-');
    if (parts[0] === year && parts[1]) {
      const seq = Number.parseInt(parts[1], 10);
      if (!Number.isNaN(seq) && seq > maxSeq) maxSeq = seq;
    }
  }
  return `${year}-${String(maxSeq + 1).padStart(5, '0')}`;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '10mb' }));

  // Load initial DB on startup
  loadDb();

  // Full state endpoint
  app.get('/api/state', (_req, res) => {
    res.json(loadDb());
  });

  // Candidates CRUD
  app.post('/api/candidates', (req, res) => {
    const db = loadDb();
    const body = req.body as Partial<Candidate>;
    if (!body.lastName?.trim() || !body.firstName?.trim() || !body.phone?.trim()) {
      res.status(400).json({ error: 'Nom, prénom et téléphone sont obligatoires.' });
      return;
    }
    const category = body.category ?? 'B';
    const defaultFee = db.settings.categoryFees[category] ?? 28000;
    const candidate: Candidate = {
      id: nextId('cand'),
      dossierNumber: generateNextDossierNumber(db),
      lastName: body.lastName.trim().toUpperCase(),
      firstName: body.firstName.trim(),
      lastNameAr: (body.lastNameAr ?? '').trim(),
      firstNameAr: (body.firstNameAr ?? '').trim(),
      gender: body.gender === 'Femme' ? 'Femme' : 'Homme',
      birthDate: body.birthDate || '2004-01-01',
      birthPlace: (body.birthPlace ?? 'Alger').trim(),
      fatherName: (body.fatherName ?? '').trim(),
      motherName: (body.motherName ?? '').trim(),
      nin: (body.nin ?? '').trim(),
      idCardNumber: (body.idCardNumber ?? '').trim(),
      bloodGroup: body.bloodGroup || '--',
      phone: body.phone.trim(),
      address: (body.address ?? '').trim(),
      category,
      registrationDate: body.registrationDate || db.settings.referenceDate,
      fileDepositDate: body.fileDepositDate || db.settings.referenceDate,
      totalFee: Number(body.totalFee) > 0 ? Number(body.totalFee) : defaultFee,
      documents: body.documents ?? {
        birthCert: true,
        medicalCert: true,
        photos: true,
        idCopy: true,
        residence: true,
      },
      stage: body.stage ?? 'Code',
      status: body.status ?? 'En formation',
      failuresCount: 0,
      extraCodeHours: Number(body.extraCodeHours) || 0,
      extraDrivingHours: Number(body.extraDrivingHours) || 0,
      createdAt: new Date().toISOString(),
    };
    db.candidates.push(candidate);
    saveDb(db);
    res.status(201).json({ candidate, db });
  });

  app.put('/api/candidates/:id', (req, res) => {
    const db = loadDb();
    const idx = db.candidates.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Candidat introuvable.' });
      return;
    }
    const body = req.body as Partial<Candidate>;
    db.candidates[idx] = {
      ...db.candidates[idx],
      ...body,
      id: db.candidates[idx].id,
      dossierNumber: db.candidates[idx].dossierNumber,
    };
    saveDb(db);
    res.json({ candidate: db.candidates[idx], db });
  });

  app.delete('/api/candidates/:id', (req, res) => {
    const db = loadDb();
    const id = req.params.id;
    db.candidates = db.candidates.filter((c) => c.id !== id);
    db.payments = db.payments.filter((p) => p.candidateId !== id);
    db.sessions = db.sessions
      .map((s) => ({
        ...s,
        candidateIds: s.candidateIds.filter((cid) => cid !== id),
      }))
      .filter((s) => s.candidateIds.length > 0 || s.type === 'Code');
    db.examSessions = db.examSessions.map((ex) => ({
      ...ex,
      entries: ex.entries.filter((e) => e.candidateId !== id),
    }));
    saveDb(db);
    res.json({ db });
  });

  // Payments & Expenses
  app.post('/api/payments', (req, res) => {
    const db = loadDb();
    const body = req.body as Partial<Payment>;
    if (!body.candidateId || !body.amount || Number(body.amount) <= 0) {
      res.status(400).json({ error: 'Candidat et montant valide requis.' });
      return;
    }
    const candidate = db.candidates.find((c) => c.id === body.candidateId);
    if (!candidate) {
      res.status(404).json({ error: 'Candidat introuvable.' });
      return;
    }
    const payment: Payment = {
      id: nextId('pay'),
      receiptNumber: generateNextReceiptNumber(db),
      candidateId: body.candidateId,
      date: body.date || db.settings.referenceDate,
      amount: Math.round(Number(body.amount)),
      method: body.method ?? 'Espèces',
      object: body.object?.trim() || "Frais d'inscription",
      notes: body.notes?.trim() || '',
    };
    db.payments.unshift(payment);
    saveDb(db);
    res.status(201).json({ payment, db });
  });

  app.delete('/api/payments/:id', (req, res) => {
    const db = loadDb();
    db.payments = db.payments.filter((p) => p.id !== req.params.id);
    saveDb(db);
    res.json({ db });
  });

  app.post('/api/expenses', (req, res) => {
    const db = loadDb();
    const body = req.body as Partial<Expense>;
    if (!body.description?.trim() || !body.amount || Number(body.amount) <= 0) {
      res.status(400).json({ error: 'Description et montant valide requis.' });
      return;
    }
    const expense: Expense = {
      id: nextId('exp'),
      date: body.date || db.settings.referenceDate,
      category: body.category ?? 'Carburant',
      description: body.description.trim(),
      amount: Math.round(Number(body.amount)),
      method: body.method ?? 'Espèces',
    };
    db.expenses.unshift(expense);
    saveDb(db);
    res.status(201).json({ expense, db });
  });

  app.delete('/api/expenses/:id', (req, res) => {
    const db = loadDb();
    db.expenses = db.expenses.filter((e) => e.id !== req.params.id);
    saveDb(db);
    res.json({ db });
  });

  // Training Sessions (Planning)
  app.post('/api/sessions', (req, res) => {
    const db = loadDb();
    const body = req.body as Partial<TrainingSession>;
    if (!body.date || !body.startTime || !body.instructorId || !body.candidateIds?.length) {
      res.status(400).json({ error: 'Date, heure, moniteur et candidat(s) requis.' });
      return;
    }
    const session: TrainingSession = {
      id: nextId('sess'),
      type: body.type ?? 'Circulation',
      date: body.date,
      startTime: body.startTime,
      durationMinutes: Number(body.durationMinutes) || 60,
      instructorId: body.instructorId,
      vehicleId: body.vehicleId || undefined,
      candidateIds: body.candidateIds,
      status: body.status ?? 'Planifiée',
      notes: body.notes?.trim() || '',
    };
    db.sessions.push(session);
    saveDb(db);
    res.status(201).json({ session, db });
  });

  app.patch('/api/sessions/:id', (req, res) => {
    const db = loadDb();
    const idx = db.sessions.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Séance introuvable.' });
      return;
    }
    db.sessions[idx] = {
      ...db.sessions[idx],
      ...(req.body as Partial<TrainingSession>),
      id: db.sessions[idx].id,
    };
    saveDb(db);
    res.json({ session: db.sessions[idx], db });
  });

  app.delete('/api/sessions/:id', (req, res) => {
    const db = loadDb();
    db.sessions = db.sessions.filter((s) => s.id !== req.params.id);
    saveDb(db);
    res.json({ db });
  });

  // Exam Sessions
  app.post('/api/exams', (req, res) => {
    const db = loadDb();
    const body = req.body as Partial<ExamSession>;
    if (!body.examType || !body.date) {
      res.status(400).json({ error: 'Type d’épreuve et date requis.' });
      return;
    }
    const examSession: ExamSession = {
      id: nextId('exam'),
      examType: body.examType,
      date: body.date,
      time: body.time || '08:00',
      location: body.location?.trim() || "Centre d'examen de Bab Ezzouar",
      entries: body.entries ?? [],
      notes: body.notes?.trim() || '',
    };
    db.examSessions.push(examSession);
    saveDb(db);
    res.status(201).json({ examSession, db });
  });

  app.put('/api/exams/:id', (req, res) => {
    const db = loadDb();
    const idx = db.examSessions.findIndex((e) => e.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Session d’examen introuvable.' });
      return;
    }
    const prev = db.examSessions[idx];
    const updated: ExamSession = {
      ...prev,
      ...(req.body as Partial<ExamSession>),
      id: prev.id,
    };
    db.examSessions[idx] = updated;

    // Synchronize candidate progress when results are saved
    for (const entry of updated.entries) {
      const cand = db.candidates.find((c) => c.id === entry.candidateId);
      if (!cand) continue;
      const result: ExamResult = entry.result;
      if (result === 'Admis') {
        if (updated.examType === 'Code') {
          cand.codePassedDate = updated.date;
          if (cand.stage === 'Code') cand.stage = 'Créneau';
        } else if (updated.examType === 'Créneau') {
          cand.creneauPassedDate = updated.date;
          if (cand.stage === 'Créneau') cand.stage = 'Circulation';
        } else if (updated.examType === 'Circulation') {
          cand.circulationPassedDate = updated.date;
          cand.permitDate = updated.date;
          cand.stage = 'Permis obtenu';
          cand.status = 'Terminé';
        }
      } else if (result === 'Ajourné') {
        const prevEntry = prev.entries.find((e) => e.candidateId === entry.candidateId);
        if (prevEntry?.result !== 'Ajourné') {
          cand.failuresCount = (cand.failuresCount || 0) + 1;
        }
        cand.lastFailureDate = updated.date;
      }
    }

    saveDb(db);
    res.json({ examSession: updated, db });
  });

  app.delete('/api/exams/:id', (req, res) => {
    const db = loadDb();
    db.examSessions = db.examSessions.filter((e) => e.id !== req.params.id);
    saveDb(db);
    res.json({ db });
  });

  // Instructors CRUD
  app.post('/api/instructors', (req, res) => {
    const db = loadDb();
    const body = req.body as Partial<Instructor>;
    if (!body.name?.trim() || !body.phone?.trim()) {
      res.status(400).json({ error: 'Nom et téléphone requis.' });
      return;
    }
    const instructor: Instructor = {
      id: nextId('inst'),
      name: body.name.trim(),
      nameAr: (body.nameAr ?? '').trim(),
      phone: body.phone.trim(),
      specialty: body.specialty ?? 'Tous',
      vehicleId: body.vehicleId || undefined,
      active: body.active ?? true,
      hireDate: body.hireDate || db.settings.referenceDate,
    };
    db.instructors.push(instructor);
    saveDb(db);
    res.status(201).json({ instructor, db });
  });

  app.put('/api/instructors/:id', (req, res) => {
    const db = loadDb();
    const idx = db.instructors.findIndex((i) => i.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Moniteur introuvable.' });
      return;
    }
    db.instructors[idx] = {
      ...db.instructors[idx],
      ...(req.body as Partial<Instructor>),
      id: db.instructors[idx].id,
    };
    saveDb(db);
    res.json({ instructor: db.instructors[idx], db });
  });

  app.delete('/api/instructors/:id', (req, res) => {
    const db = loadDb();
    db.instructors = db.instructors.filter((i) => i.id !== req.params.id);
    saveDb(db);
    res.json({ db });
  });

  // Vehicles CRUD
  app.post('/api/vehicles', (req, res) => {
    const db = loadDb();
    const body = req.body as Partial<Vehicle>;
    if (!body.plate?.trim() || !body.brand?.trim() || !body.model?.trim()) {
      res.status(400).json({ error: 'Immatriculation, marque et modèle requis.' });
      return;
    }
    const vehicle: Vehicle = {
      id: nextId('veh'),
      plate: body.plate.trim(),
      brand: body.brand.trim(),
      model: body.model.trim(),
      year: Number(body.year) || 2020,
      instructorId: body.instructorId || undefined,
      mileage: Number(body.mileage) || 0,
      insuranceExpiry: body.insuranceExpiry || db.settings.referenceDate,
      technicalControlExpiry: body.technicalControlExpiry || db.settings.referenceDate,
      nextOilChangeDate: body.nextOilChangeDate || db.settings.referenceDate,
      status: body.status ?? 'En service',
    };
    db.vehicles.push(vehicle);
    saveDb(db);
    res.status(201).json({ vehicle, db });
  });

  app.put('/api/vehicles/:id', (req, res) => {
    const db = loadDb();
    const idx = db.vehicles.findIndex((v) => v.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Véhicule introuvable.' });
      return;
    }
    db.vehicles[idx] = {
      ...db.vehicles[idx],
      ...(req.body as Partial<Vehicle>),
      id: db.vehicles[idx].id,
    };
    saveDb(db);
    res.json({ vehicle: db.vehicles[idx], db });
  });

  app.delete('/api/vehicles/:id', (req, res) => {
    const db = loadDb();
    db.vehicles = db.vehicles.filter((v) => v.id !== req.params.id);
    saveDb(db);
    res.json({ db });
  });

  // Code Tests
  app.post('/api/code-tests', (req, res) => {
    const db = loadDb();
    const body = req.body as Partial<CodeTestResult>;
    if (!body.candidateId || body.score === undefined || !body.totalQuestions) {
      res.status(400).json({ error: 'Candidat et score requis.' });
      return;
    }
    const testResult: CodeTestResult = {
      id: nextId('test'),
      candidateId: body.candidateId,
      date: body.date || db.settings.referenceDate,
      score: Number(body.score),
      totalQuestions: Number(body.totalQuestions),
      passed: Boolean(body.passed),
      durationSeconds: Number(body.durationSeconds) || 0,
    };
    db.codeTests.unshift(testResult);
    saveDb(db);
    res.status(201).json({ testResult, db });
  });

  // Settings & Backups
  app.put('/api/settings', (req, res) => {
    const db = loadDb();
    db.settings = {
      ...db.settings,
      ...(req.body as Partial<SchoolSettings>),
    };
    saveDb(db);
    res.json({ settings: db.settings, db });
  });

  app.post('/api/backups', (_req, res) => {
    const db = loadDb();
    const payload = JSON.stringify(db);
    const bkp: BackupRecord = {
      id: nextId('bkp'),
      timestamp: new Date().toISOString(),
      sizeBytes: Buffer.byteLength(payload, 'utf-8'),
      filename: `vigo-backup-${db.settings.referenceDate}-${Date.now()}.json`,
      type: 'manual',
      usbSynced: Boolean(db.settings.usbPath),
    };
    db.backups.unshift(bkp);
    if (db.backups.length > (db.settings.backupRetention || 30)) {
      db.backups = db.backups.slice(0, db.settings.backupRetention || 30);
    }
    saveDb(db);
    res.status(201).json({ backup: bkp, db });
  });

  app.post('/api/restore', (req, res) => {
    const payload = req.body as Partial<VigoDatabase>;
    if (!payload.settings || !Array.isArray(payload.candidates)) {
      res.status(400).json({ error: 'Fichier de sauvegarde invalide.' });
      return;
    }
    const restored = saveDb(payload as VigoDatabase);
    res.json({ db: restored });
  });

  app.post('/api/reset-demo', (_req, res) => {
    const db = resetDb();
    res.json({ db });
  });

  // Vite integration in development / static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ViGo server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ViGo server:', err);
  process.exit(1);
});

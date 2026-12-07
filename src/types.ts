export type LicenseCategory = 'B' | 'A' | 'A1' | 'C' | 'D' | 'E';

export type CandidateStage = 'Code' | 'Créneau' | 'Circulation' | 'Permis obtenu';
export type CandidateStatus = 'En formation' | 'Terminé' | 'Suspendu';

export interface CandidateDocuments {
  birthCert: boolean;
  medicalCert: boolean;
  photos: boolean;
  idCopy: boolean;
  residence: boolean;
}

export interface Candidate {
  id: string;
  dossierNumber: string;
  lastName: string;
  firstName: string;
  lastNameAr: string;
  firstNameAr: string;
  gender: 'Homme' | 'Femme';
  birthDate: string; // YYYY-MM-DD
  birthPlace: string;
  fatherName: string;
  motherName: string;
  nin: string;
  idCardNumber: string;
  bloodGroup: string;
  phone: string;
  address: string;
  category: LicenseCategory;
  registrationDate: string; // YYYY-MM-DD
  fileDepositDate: string; // YYYY-MM-DD
  totalFee: number;
  documents: CandidateDocuments;
  stage: CandidateStage;
  status: CandidateStatus;
  codePassedDate?: string;
  creneauPassedDate?: string;
  circulationPassedDate?: string;
  permitDate?: string;
  failuresCount: number;
  lastFailureDate?: string;
  extraCodeHours?: number;
  extraDrivingHours?: number;
  createdAt: string;
}

export type PaymentMethod = 'Espèces' | 'Chèque' | 'Virement' | 'CCP';

export interface Payment {
  id: string;
  receiptNumber: string;
  candidateId: string;
  date: string; // YYYY-MM-DD
  amount: number;
  method: PaymentMethod;
  object: string;
  notes?: string;
}

export type ExpenseCategory =
  | 'Carburant'
  | 'Entretien'
  | 'Assurance'
  | 'Loyer'
  | 'Salaire'
  | 'Fournitures'
  | 'Autre';

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  method: PaymentMethod;
}

export interface Instructor {
  id: string;
  name: string;
  nameAr: string;
  phone: string;
  specialty: 'Tous' | 'Code' | 'Conduite';
  vehicleId?: string;
  active: boolean;
  hireDate: string;
}

export interface Vehicle {
  id: string;
  plate: string;
  brand: string;
  model: string;
  year: number;
  instructorId?: string;
  mileage: number;
  insuranceExpiry: string; // YYYY-MM-DD
  technicalControlExpiry: string; // YYYY-MM-DD
  nextOilChangeDate: string; // YYYY-MM-DD
  status: 'En service' | 'En maintenance' | 'Hors service';
}

export type SessionType = 'Circulation' | 'Créneau' | 'Code';
export type SessionStatus = 'Planifiée' | 'Effectuée' | 'Annulée';

export interface TrainingSession {
  id: string;
  type: SessionType;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  durationMinutes: number;
  instructorId: string;
  vehicleId?: string;
  candidateIds: string[];
  status: SessionStatus;
  notes?: string;
}

export type ExamType = 'Code' | 'Créneau' | 'Circulation';
export type ExamResult = 'En attente' | 'Admis' | 'Ajourné' | 'Absent';

export interface ExamEntry {
  candidateId: string;
  instructorId?: string;
  result: ExamResult;
  observation?: string;
}

export interface ExamSession {
  id: string;
  examType: ExamType;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  location: string;
  entries: ExamEntry[];
  notes?: string;
}

export interface CodeTestResult {
  id: string;
  candidateId: string;
  date: string; // YYYY-MM-DD
  score: number;
  totalQuestions: number;
  passed: boolean;
  durationSeconds: number;
}

export interface BackupRecord {
  id: string;
  timestamp: string;
  sizeBytes: number;
  filename: string;
  type: 'auto' | 'manual';
  usbSynced: boolean;
}

export interface SchoolSettings {
  schoolNameFr: string;
  schoolNameAr: string;
  address: string;
  phone: string;
  agrement: string;
  cashierName: string;
  referenceDate: string; // YYYY-MM-DD
  categoryFees: Record<LicenseCategory, number>;
  minCodeHours: number;
  minDrivingHours: number;
  adjournmentDelayDays: number;
  autoBackup: boolean;
  backupRetention: number;
  usbPath: string;
}

export interface VigoDatabase {
  settings: SchoolSettings;
  candidates: Candidate[];
  payments: Payment[];
  expenses: Expense[];
  instructors: Instructor[];
  vehicles: Vehicle[];
  sessions: TrainingSession[];
  examSessions: ExamSession[];
  codeTests: CodeTestResult[];
  backups: BackupRecord[];
}

export type ActivePage =
  | 'dashboard'
  | 'candidates'
  | 'candidate-detail'
  | 'exams'
  | 'exam-detail'
  | 'planning'
  | 'accounting'
  | 'instructors'
  | 'vehicles'
  | 'code-test'
  | 'settings';

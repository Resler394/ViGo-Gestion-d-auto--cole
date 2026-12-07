import test from 'node:test';
import assert from 'node:assert/strict';
import { numberToFrenchWords, formatDZD, formatDateFR } from './numberToWords';
import {
  calculateAge,
  checkCandidateExamEligibility,
  computeVehicleAlerts,
} from './eligibility';
import { detectSessionConflict } from './scheduling';
import { transliterateToArabic } from './transliterate';
import type {
  Candidate,
  ExamSession,
  Instructor,
  SchoolSettings,
  TrainingSession,
  Vehicle,
} from '../types';

const baseSettings: SchoolSettings = {
  schoolNameFr: 'Auto-École El Amel (démo)',
  schoolNameAr: 'مدرسة السياقة الأمل',
  address: 'Cité des 200 logements, Alger',
  phone: '0550 00 00 00',
  agrement: 'N° 16/2020/000',
  cashierName: 'admin',
  referenceDate: '2026-11-19',
  categoryFees: { B: 28000, A: 18000, A1: 16000, C: 38000, D: 42000, E: 35000 },
  minCodeHours: 25,
  minDrivingHours: 30,
  adjournmentDelayDays: 15,
  autoBackup: true,
  backupRetention: 30,
  usbPath: 'E:\\Sauvegardes',
};

const baseCandidate: Candidate = {
  id: 'c1',
  dossierNumber: '2026/0065',
  lastName: 'MEZIANE',
  firstName: 'Yacine',
  lastNameAr: 'مزيان',
  firstNameAr: 'ياسين',
  gender: 'Homme',
  birthDate: '2006-03-14',
  birthPlace: 'Alger',
  fatherName: 'Mohamed',
  motherName: 'Kheira',
  nin: '100061234567890123',
  idCardNumber: '102938475',
  bloodGroup: 'O+',
  phone: '0661 23 45 67',
  address: 'Bab Ezzouar, 16 - Alger',
  category: 'B',
  registrationDate: '2026-11-19',
  fileDepositDate: '2026-11-19',
  totalFee: 28000,
  documents: {
    birthCert: true,
    medicalCert: true,
    photos: true,
    idCopy: true,
    residence: true,
  },
  stage: 'Circulation',
  status: 'En formation',
  failuresCount: 0,
  extraCodeHours: 25,
  extraDrivingHours: 30,
  createdAt: '2026-11-19T08:00:00Z',
};

test('numberToFrenchWords formats Algerian dinars accurately', () => {
  assert.equal(numberToFrenchWords(15000), 'Quinze mille dinars algériens');
  assert.equal(numberToFrenchWords(28000), 'Vingt-huit mille dinars algériens');
  assert.equal(numberToFrenchWords(1575), 'Mille cinq cent soixante-quinze dinars algériens');
  assert.equal(numberToFrenchWords(80), 'Quatre-vingts dinars algériens');
  assert.equal(formatDZD(15000), '15 000 DA');
  assert.equal(formatDateFR('2026-11-19'), '19/11/2026');
});

test('calculateAge handles birthdays before and after reference date', () => {
  assert.equal(calculateAge('2006-03-14', '2026-11-19'), 20);
  assert.equal(calculateAge('2008-12-01', '2026-11-19'), 17);
});

test('checkCandidateExamEligibility enforces age, adjournment delay, and existing sessions', () => {
  const resEligible = checkCandidateExamEligibility(
    baseCandidate,
    'Circulation',
    '2026-12-10',
    [],
    [],
    baseSettings,
  );
  assert.equal(resEligible.eligible, true);
  assert.equal(resEligible.reasons.length, 0);

  // Underage candidate
  const underage = { ...baseCandidate, id: 'c2', birthDate: '2009-01-01' };
  const resAge = checkCandidateExamEligibility(
    underage,
    'Circulation',
    '2026-12-10',
    [],
    [],
    baseSettings,
  );
  assert.equal(resAge.eligible, false);
  assert.ok(resAge.reasons.some((r) => r.includes('Âge insuffisant')));

  // Adjournment delay
  const adjourned = { ...baseCandidate, id: 'c3', lastFailureDate: '2026-12-01' };
  const resDelay = checkCandidateExamEligibility(
    adjourned,
    'Circulation',
    '2026-12-10',
    [],
    [],
    baseSettings,
  );
  assert.equal(resDelay.eligible, false);
  assert.ok(resDelay.reasons.some((r) => r.includes("Délai d'ajournement")));

  // Already scheduled in another session
  const existingExam: ExamSession = {
    id: 'ex1',
    examType: 'Circulation',
    date: '2026-11-22',
    time: '08:00',
    location: 'Bab Ezzouar',
    entries: [{ candidateId: 'c1', result: 'En attente' }],
  };
  const resDup = checkCandidateExamEligibility(
    baseCandidate,
    'Circulation',
    '2026-12-10',
    [existingExam],
    [],
    baseSettings,
  );
  assert.equal(resDup.eligible, false);
  assert.ok(resDup.reasons.some((r) => r.includes('Déjà inscrit')));
});

test('detectSessionConflict catches instructor, vehicle, and candidate overlaps', () => {
  const instructors: Instructor[] = [
    {
      id: 'i1',
      name: 'DJEBBAR Rachid',
      nameAr: 'جبار رشيد',
      phone: '0550112233',
      specialty: 'Tous',
      active: true,
      hireDate: '2022-01-01',
    },
  ];
  const vehicles: Vehicle[] = [
    {
      id: 'v1',
      plate: '00123-118-16',
      brand: 'Renault',
      model: 'Clio 4',
      year: 2018,
      mileage: 90000,
      insuranceExpiry: '2026-11-29',
      technicalControlExpiry: '2027-03-01',
      nextOilChangeDate: '2026-12-20',
      status: 'En service',
    },
  ];
  const existing: TrainingSession[] = [
    {
      id: 's1',
      type: 'Circulation',
      date: '2026-11-19',
      startTime: '14:00',
      durationMinutes: 60,
      instructorId: 'i1',
      vehicleId: 'v1',
      candidateIds: ['c1'],
      status: 'Planifiée',
    },
  ];

  const conflict = detectSessionConflict(
    {
      date: '2026-11-19',
      startTime: '14:30',
      durationMinutes: 60,
      instructorId: 'i1',
      vehicleId: 'v1',
      candidateIds: ['c99'],
    },
    existing,
    instructors,
    vehicles,
    [baseCandidate],
  );
  assert.equal(conflict.hasConflict, true);
  assert.ok(conflict.message?.includes('Moniteur déjà occupé à 14:00'));

  const free = detectSessionConflict(
    {
      date: '2026-11-19',
      startTime: '15:00',
      durationMinutes: 60,
      instructorId: 'i1',
      vehicleId: 'v1',
      candidateIds: ['c99'],
    },
    existing,
    instructors,
    vehicles,
    [baseCandidate],
  );
  assert.equal(free.hasConflict, false);
});

test('computeVehicleAlerts flags expired and upcoming maintenance', () => {
  const vehicles: Vehicle[] = [
    {
      id: 'v1',
      plate: '00789-115-16',
      brand: 'Dacia',
      model: 'Sandero',
      year: 2015,
      mileage: 140000,
      insuranceExpiry: '2026-11-16',
      technicalControlExpiry: '2027-06-01',
      nextOilChangeDate: '2026-12-04',
      status: 'En service',
    },
  ];
  const alerts = computeVehicleAlerts(vehicles, '2026-11-19');
  assert.equal(alerts.length, 2);
  assert.equal(alerts[0].severity, 'expired');
  assert.equal(alerts[0].label, 'Assurance');
  assert.equal(alerts[1].severity, 'warning');
  assert.equal(alerts[1].daysLeft, 15);
});

test('transliterateToArabic handles common Algerian names', () => {
  assert.equal(transliterateToArabic('MEZIANE'), 'مزيان');
  assert.equal(transliterateToArabic('Yacine'), 'ياسين');
});

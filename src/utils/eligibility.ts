import type {
  Candidate,
  ExamSession,
  ExamType,
  LicenseCategory,
  SchoolSettings,
  TrainingSession,
  Vehicle,
} from '../types';

export function calculateAge(birthDate: string, referenceDate: string): number {
  if (!birthDate || !referenceDate) return 0;
  const [by, bm, bd] = birthDate.split('-').map(Number);
  const [ry, rm, rd] = referenceDate.split('-').map(Number);
  if (!by || !ry) return 0;
  let age = ry - by;
  if (rm < bm || (rm === bm && rd < bd)) {
    age -= 1;
  }
  return Math.max(0, age);
}

export function getMinAgeForCategory(category: LicenseCategory): number {
  switch (category) {
    case 'A1':
      return 16;
    case 'C':
    case 'D':
      return 21;
    default:
      return 18;
  }
}

export function daysBetween(startIso: string, endIso: string): number {
  const s = new Date(`${startIso}T00:00:00Z`).getTime();
  const e = new Date(`${endIso}T00:00:00Z`).getTime();
  return Math.round((e - s) / 86_400_000);
}

export function getCandidateHours(
  candidate: Candidate,
  sessions: TrainingSession[],
): { codeHours: number; drivingHours: number } {
  let codeMins = (candidate.extraCodeHours ?? 0) * 60;
  let drivingMins = (candidate.extraDrivingHours ?? 0) * 60;

  for (const s of sessions) {
    if (s.status !== 'Effectuée') continue;
    if (!s.candidateIds.includes(candidate.id)) continue;
    if (s.type === 'Code') {
      codeMins += s.durationMinutes;
    } else {
      drivingMins += s.durationMinutes;
    }
  }

  return {
    codeHours: Math.round((codeMins / 60) * 10) / 10,
    drivingHours: Math.round((drivingMins / 60) * 10) / 10,
  };
}

export interface EligibilityCheckResult {
  eligible: boolean;
  reasons: string[];
  warnings: string[];
}

export function checkCandidateExamEligibility(
  candidate: Candidate,
  targetExamType: ExamType,
  examDate: string,
  allExamSessions: ExamSession[],
  sessions: TrainingSession[],
  settings: SchoolSettings,
  currentSessionId?: string,
): EligibilityCheckResult {
  const reasons: string[] = [];
  const warnings: string[] = [];

  if (candidate.status === 'Terminé' || candidate.stage === 'Permis obtenu') {
    reasons.push('Permis déjà obtenu');
  } else if (candidate.stage !== targetExamType) {
    reasons.push(`Étape actuelle : ${candidate.stage} (attendu : ${targetExamType})`);
  }

  const age = calculateAge(candidate.birthDate, examDate);
  const minAge = getMinAgeForCategory(candidate.category);
  if (age < minAge) {
    reasons.push(`Âge insuffisant : ${age} ans (minimum ${minAge} ans)`);
  }

  if (candidate.lastFailureDate) {
    const daysSinceFailure = daysBetween(candidate.lastFailureDate, examDate);
    if (daysSinceFailure >= 0 && daysSinceFailure < settings.adjournmentDelayDays) {
      const remaining = settings.adjournmentDelayDays - daysSinceFailure;
      reasons.push(`Délai d'ajournement non écoulé (reste ${remaining} jour(s))`);
    }
  }

  // Check if already scheduled in another upcoming/pending exam session
  for (const ex of allExamSessions) {
    if (ex.id === currentSessionId) continue;
    const entry = ex.entries.find((e) => e.candidateId === candidate.id);
    if (entry && entry.result === 'En attente') {
      const [y, m, d] = ex.date.split('-');
      reasons.push(`Déjà inscrit à une session le ${d}/${m}/${y}`);
      break;
    }
  }

  const { codeHours, drivingHours } = getCandidateHours(candidate, sessions);
  if (targetExamType === 'Code' && codeHours < settings.minCodeHours) {
    warnings.push(
      `Heures de formation insuffisantes : ${codeHours} h sur ${settings.minCodeHours} h`,
    );
  }
  if (
    (targetExamType === 'Créneau' || targetExamType === 'Circulation') &&
    drivingHours < settings.minDrivingHours
  ) {
    warnings.push(
      `Heures de formation insuffisantes : ${drivingHours} h sur ${settings.minDrivingHours} h`,
    );
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    warnings,
  };
}

export interface VehicleAlert {
  id: string;
  vehicleId: string;
  plate: string;
  label: string;
  date: string;
  daysLeft: number;
  severity: 'expired' | 'warning';
}

export function computeVehicleAlerts(
  vehicles: Vehicle[],
  referenceDate: string,
): VehicleAlert[] {
  const alerts: VehicleAlert[] = [];

  for (const v of vehicles) {
    if (v.status === 'Hors service') continue;

    const checks: Array<{ label: string; date: string; idSuffix: string }> = [
      { label: 'Assurance', date: v.insuranceExpiry, idSuffix: 'ins' },
      { label: 'Contrôle technique', date: v.technicalControlExpiry, idSuffix: 'ct' },
      { label: 'Prochaine vidange', date: v.nextOilChangeDate, idSuffix: 'oil' },
    ];

    for (const c of checks) {
      if (!c.date) continue;
      const daysLeft = daysBetween(referenceDate, c.date);
      if (daysLeft <= 30) {
        alerts.push({
          id: `${v.id}-${c.idSuffix}`,
          vehicleId: v.id,
          plate: v.plate,
          label: c.label,
          date: c.date,
          daysLeft,
          severity: daysLeft < 0 ? 'expired' : 'warning',
        });
      }
    }
  }

  return alerts.sort((a, b) => a.daysLeft - b.daysLeft);
}

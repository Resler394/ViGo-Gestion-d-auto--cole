import type { Candidate, Instructor, TrainingSession, Vehicle } from '../types';

function toMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export interface ConflictResult {
  hasConflict: boolean;
  message: string | null;
}

export function detectSessionConflict(
  candidateSession: {
    id?: string;
    date: string;
    startTime: string;
    durationMinutes: number;
    instructorId: string;
    vehicleId?: string;
    candidateIds: string[];
  },
  existingSessions: TrainingSession[],
  instructors: Instructor[],
  vehicles: Vehicle[],
  candidates: Candidate[],
): ConflictResult {
  const startA = toMinutes(candidateSession.startTime);
  const endA = startA + candidateSession.durationMinutes;

  for (const s of existingSessions) {
    if (s.id && candidateSession.id && s.id === candidateSession.id) continue;
    if (s.status === 'Annulée') continue;
    if (s.date !== candidateSession.date) continue;

    const startB = toMinutes(s.startTime);
    const endB = startB + s.durationMinutes;
    const overlaps = startA < endB && endA > startB;

    if (!overlaps) continue;

    if (candidateSession.instructorId && s.instructorId === candidateSession.instructorId) {
      const firstCand = candidates.find((c) => s.candidateIds.includes(c.id));
      const candLabel = firstCand
        ? `${firstCand.lastName} ${firstCand.firstName}`
        : instructors.find((i) => i.id === s.instructorId)?.name ?? '';
      return {
        hasConflict: true,
        message: `Moniteur déjà occupé à ${s.startTime}${candLabel ? ` (${candLabel})` : ''}.`,
      };
    }

    if (
      candidateSession.vehicleId &&
      s.vehicleId &&
      s.vehicleId === candidateSession.vehicleId
    ) {
      const veh = vehicles.find((v) => v.id === s.vehicleId);
      return {
        hasConflict: true,
        message: `Véhicule déjà réservé à ${s.startTime}${veh ? ` (${veh.plate})` : ''}.`,
      };
    }

    for (const cid of candidateSession.candidateIds) {
      if (s.candidateIds.includes(cid)) {
        const cand = candidates.find((c) => c.id === cid);
        return {
          hasConflict: true,
          message: `Candidat déjà occupé à ${s.startTime}${cand ? ` (${cand.lastName} ${cand.firstName})` : ''}.`,
        };
      }
    }
  }

  return { hasConflict: false, message: null };
}

export function getEndTime(startTime: string, durationMinutes: number): string {
  const total = toMinutes(startTime) + durationMinutes;
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

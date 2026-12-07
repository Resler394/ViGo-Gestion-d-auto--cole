import type {
  Candidate,
  CodeTestResult,
  ExamSession,
  Expense,
  Instructor,
  Payment,
  SchoolSettings,
  TrainingSession,
  Vehicle,
  VigoDatabase,
} from '../types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Erreur HTTP ${res.status}`);
  }
  return data as T;
}

export const vigoApi = {
  getState: () => request<VigoDatabase>('/api/state'),

  createCandidate: (payload: Partial<Candidate>) =>
    request<{ candidate: Candidate; db: VigoDatabase }>('/api/candidates', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateCandidate: (id: string, payload: Partial<Candidate>) =>
    request<{ candidate: Candidate; db: VigoDatabase }>(`/api/candidates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteCandidate: (id: string) =>
    request<{ db: VigoDatabase }>(`/api/candidates/${id}`, { method: 'DELETE' }),

  createPayment: (payload: Partial<Payment>) =>
    request<{ payment: Payment; db: VigoDatabase }>('/api/payments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deletePayment: (id: string) =>
    request<{ db: VigoDatabase }>(`/api/payments/${id}`, { method: 'DELETE' }),

  createExpense: (payload: Partial<Expense>) =>
    request<{ expense: Expense; db: VigoDatabase }>('/api/expenses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteExpense: (id: string) =>
    request<{ db: VigoDatabase }>(`/api/expenses/${id}`, { method: 'DELETE' }),

  createSession: (payload: Partial<TrainingSession>) =>
    request<{ session: TrainingSession; db: VigoDatabase }>('/api/sessions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateSession: (id: string, payload: Partial<TrainingSession>) =>
    request<{ session: TrainingSession; db: VigoDatabase }>(`/api/sessions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteSession: (id: string) =>
    request<{ db: VigoDatabase }>(`/api/sessions/${id}`, { method: 'DELETE' }),

  createExam: (payload: Partial<ExamSession>) =>
    request<{ examSession: ExamSession; db: VigoDatabase }>('/api/exams', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateExam: (id: string, payload: Partial<ExamSession>) =>
    request<{ examSession: ExamSession; db: VigoDatabase }>(`/api/exams/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteExam: (id: string) =>
    request<{ db: VigoDatabase }>(`/api/exams/${id}`, { method: 'DELETE' }),

  createInstructor: (payload: Partial<Instructor>) =>
    request<{ instructor: Instructor; db: VigoDatabase }>('/api/instructors', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateInstructor: (id: string, payload: Partial<Instructor>) =>
    request<{ instructor: Instructor; db: VigoDatabase }>(`/api/instructors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteInstructor: (id: string) =>
    request<{ db: VigoDatabase }>(`/api/instructors/${id}`, { method: 'DELETE' }),

  createVehicle: (payload: Partial<Vehicle>) =>
    request<{ vehicle: Vehicle; db: VigoDatabase }>('/api/vehicles', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateVehicle: (id: string, payload: Partial<Vehicle>) =>
    request<{ vehicle: Vehicle; db: VigoDatabase }>(`/api/vehicles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteVehicle: (id: string) =>
    request<{ db: VigoDatabase }>(`/api/vehicles/${id}`, { method: 'DELETE' }),

  saveCodeTest: (payload: Partial<CodeTestResult>) =>
    request<{ testResult: CodeTestResult; db: VigoDatabase }>('/api/code-tests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateSettings: (payload: Partial<SchoolSettings>) =>
    request<{ settings: SchoolSettings; db: VigoDatabase }>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  createBackup: () =>
    request<{ backup: unknown; db: VigoDatabase }>('/api/backups', {
      method: 'POST',
    }),

  restoreBackup: (payload: VigoDatabase) =>
    request<{ db: VigoDatabase }>('/api/restore', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  resetDemo: () => request<{ db: VigoDatabase }>('/api/reset-demo', { method: 'POST' }),
};

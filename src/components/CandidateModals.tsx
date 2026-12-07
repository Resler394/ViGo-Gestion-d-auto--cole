import React, { useState, useEffect } from 'react';
import { X, Printer, Pencil, FileText, CalendarPlus, CreditCard, AlertCircle } from 'lucide-react';
import type { Candidate, LicenseCategory, VigoDatabase } from '../types';
import type { Lang } from '../i18n';
import { TRANSLATIONS } from '../i18n';
import {
  calculateAge,
  checkCandidateExamEligibility,
  getCandidateHours,
  getMinAgeForCategory,
} from '../utils/eligibility';
import { formatDZD, formatDateFR } from '../utils/numberToWords';
import { transliterateToArabic } from '../utils/transliterate';

interface CandidateFormModalProps {
  open: boolean;
  initialCandidate?: Candidate | null;
  db: VigoDatabase;
  onClose: () => void;
  onSave: (payload: Partial<Candidate>, existingId?: string) => Promise<void>;
}

export function CandidateFormModal({
  open,
  initialCandidate,
  db,
  onClose,
  onSave,
}: CandidateFormModalProps) {
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastNameAr, setLastNameAr] = useState('');
  const [firstNameAr, setFirstNameAr] = useState('');
  const [gender, setGender] = useState<'Homme' | 'Femme'>('Homme');
  const [birthDate, setBirthDate] = useState('2006-03-14');
  const [birthPlace, setBirthPlace] = useState('Alger');
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [nin, setNin] = useState('');
  const [idCardNumber, setIdCardNumber] = useState('');
  const [bloodGroup, setBloodGroup] = useState('--');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('Bab Ezzouar, 16 - Alger');
  const [category, setCategory] = useState<LicenseCategory>('B');
  const [registrationDate, setRegistrationDate] = useState(db.settings.referenceDate);
  const [totalFee, setTotalFee] = useState(28000);
  const [documents, setDocuments] = useState({
    birthCert: true,
    medicalCert: true,
    photos: true,
    idCopy: true,
    residence: true,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialCandidate) {
      setLastName(initialCandidate.lastName);
      setFirstName(initialCandidate.firstName);
      setLastNameAr(initialCandidate.lastNameAr);
      setFirstNameAr(initialCandidate.firstNameAr);
      setGender(initialCandidate.gender);
      setBirthDate(initialCandidate.birthDate);
      setBirthPlace(initialCandidate.birthPlace);
      setFatherName(initialCandidate.fatherName);
      setMotherName(initialCandidate.motherName);
      setNin(initialCandidate.nin);
      setIdCardNumber(initialCandidate.idCardNumber);
      setBloodGroup(initialCandidate.bloodGroup);
      setPhone(initialCandidate.phone);
      setAddress(initialCandidate.address);
      setCategory(initialCandidate.category);
      setRegistrationDate(initialCandidate.registrationDate);
      setTotalFee(initialCandidate.totalFee);
      setDocuments(initialCandidate.documents);
    } else {
      setLastName('');
      setFirstName('');
      setLastNameAr('');
      setFirstNameAr('');
      setGender('Homme');
      setBirthDate('2006-03-14');
      setBirthPlace('Alger');
      setFatherName('');
      setMotherName('');
      setNin('');
      setIdCardNumber('');
      setBloodGroup('--');
      setPhone('');
      setAddress('Bab Ezzouar, 16 - Alger');
      setCategory('B');
      setRegistrationDate(db.settings.referenceDate);
      setTotalFee(db.settings.categoryFees.B ?? 28000);
      setDocuments({
        birthCert: true,
        medicalCert: true,
        photos: true,
        idCopy: true,
        residence: true,
      });
    }
    setError('');
  }, [open, initialCandidate, db.settings]);

  if (!open) return null;

  const age = calculateAge(birthDate, db.settings.referenceDate);
  const minAge = getMinAgeForCategory(category);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lastName.trim() || !firstName.trim() || !phone.trim()) {
      setError('Veuillez remplir le nom, le prénom et le téléphone.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSave(
        {
          lastName: lastName.trim().toUpperCase(),
          firstName: firstName.trim(),
          lastNameAr: lastNameAr.trim() || transliterateToArabic(lastName),
          firstNameAr: firstNameAr.trim() || transliterateToArabic(firstName),
          gender,
          birthDate,
          birthPlace: birthPlace.trim(),
          fatherName: fatherName.trim(),
          motherName: motherName.trim(),
          nin: nin.trim(),
          idCardNumber: idCardNumber.trim(),
          bloodGroup,
          phone: phone.trim(),
          address: address.trim(),
          category,
          registrationDate,
          fileDepositDate: registrationDate,
          totalFee: Number(totalFee) || 28000,
          documents,
        },
        initialCandidate?.id,
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’enregistrement.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="candidate-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="candidate-modal-title" className="text-[17px] font-bold text-slate-900">
            {initialCandidate
              ? `Modifier le dossier ${initialCandidate.dossierNumber}`
              : 'Nouveau candidat'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <h3 className="text-[13px] font-bold text-slate-800 mb-3">Identité</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  Nom *
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLastName(val);
                    if (!initialCandidate) {
                      setLastNameAr(transliterateToArabic(val));
                    }
                  }}
                  placeholder="MEZIANE"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:border-[#1877F2]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  Prénom *
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFirstName(val);
                    if (!initialCandidate) {
                      setFirstNameAr(transliterateToArabic(val));
                    }
                  }}
                  placeholder="Yacine"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  اللقب (arabe)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={lastNameAr}
                  onChange={(e) => setLastNameAr(e.target.value)}
                  placeholder="مزيان"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:border-[#1877F2]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  الاسم (arabe)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={firstNameAr}
                  onChange={(e) => setFirstNameAr(e.target.value)}
                  placeholder="ياسين"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  Sexe
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'Homme' | 'Femme')}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white focus:outline-none focus:border-[#1877F2]"
                >
                  <option value="Homme">Homme</option>
                  <option value="Femme">Femme</option>
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11.5px] font-medium text-slate-600">
                    Date de naissance
                  </label>
                  <span
                    className={`text-[11px] font-semibold tabular-nums ${
                      age < minAge ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {age} ans {age < minAge ? `(min ${minAge})` : '✓'}
                  </span>
                </div>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  Lieu de naissance
                </label>
                <input
                  type="text"
                  value={birthPlace}
                  onChange={(e) => setBirthPlace(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:border-[#1877F2]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  Prénom du père
                </label>
                <input
                  type="text"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:border-[#1877F2]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  Nom et prénom de la mère
                </label>
                <input
                  type="text"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:border-[#1877F2]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                    N° identification (NIN)
                  </label>
                  <input
                    type="text"
                    value={nin}
                    onChange={(e) => setNin(e.target.value)}
                    placeholder="18 chiffres"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] tabular-nums focus:outline-none focus:border-[#1877F2]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                    Gr. sanguin
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-slate-200 text-[13px] bg-white focus:outline-none focus:border-[#1877F2]"
                  >
                    {['--', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <h3 className="text-[13px] font-bold text-slate-800 mb-3">
              Coordonnées & Formation
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  Téléphone *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0661 23 45 67"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] tabular-nums focus:outline-none focus:border-[#1877F2]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  Adresse
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:border-[#1877F2]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  Catégorie de permis
                </label>
                <select
                  value={category}
                  onChange={(e) => {
                    const cat = e.target.value as LicenseCategory;
                    setCategory(cat);
                    if (!initialCandidate) {
                      setTotalFee(db.settings.categoryFees[cat] ?? 28000);
                    }
                  }}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white focus:outline-none focus:border-[#1877F2]"
                >
                  <option value="B">Permis B (Véhicule léger)</option>
                  <option value="A1">Permis A1 (Moto légère)</option>
                  <option value="A">Permis A (Moto)</option>
                  <option value="C">Permis C (Poids lourd)</option>
                  <option value="D">Permis D (Transport en commun)</option>
                  <option value="E">Permis E (Remorque)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-slate-600 mb-1">
                  Montant de la formation (DA)
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={totalFee}
                  onChange={(e) => setTotalFee(Number(e.target.value))}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] font-semibold tabular-nums focus:outline-none focus:border-[#1877F2]"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <h3 className="text-[13px] font-bold text-slate-800 mb-2.5">
              Pièces du dossier fournies
            </h3>
            <div className="flex flex-wrap gap-3">
              {[
                ['birthCert', 'Extrait de naissance (S12)'],
                ['medicalCert', 'Certificat médical'],
                ['photos', 'Photos d’identité (x4)'],
                ['idCopy', 'Photocopie CNI'],
                ['residence', 'Certificat de résidence'],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="inline-flex items-center gap-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={documents[key as keyof typeof documents]}
                    onChange={(e) =>
                      setDocuments((prev) => ({
                        ...prev,
                        [key]: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-300 text-[#1877F2]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? 'Enregistrement...'
                : initialCandidate
                  ? 'Enregistrer'
                  : 'Inscrire le candidat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface CandidateQuickModalProps {
  candidate: Candidate | null;
  db: VigoDatabase;
  lang: Lang;
  onClose: () => void;
  onEdit: (c: Candidate) => void;
  onOpenFullFile: (c: Candidate) => void;
  onOpenPayment: (candidateId: string) => void;
  onOpenSchedule: (candidateId: string) => void;
  onOpenCodeTest: (candidateId: string) => void;
  onPrintCandidateSheet: (c: Candidate) => void;
}

export function CandidateQuickModal({
  candidate,
  db,
  lang,
  onClose,
  onEdit,
  onOpenFullFile,
  onOpenPayment,
  onOpenSchedule,
  onOpenCodeTest,
  onPrintCandidateSheet,
}: CandidateQuickModalProps) {
  if (!candidate) return null;
  const t = TRANSLATIONS[lang];
  const paid = db.payments
    .filter((p) => p.candidateId === candidate.id)
    .reduce((s, p) => s + p.amount, 0);
  const remaining = Math.max(0, candidate.totalFee - paid);
  const hours = getCandidateHours(candidate, db.sessions);
  const age = calculateAge(candidate.birthDate, db.settings.referenceDate);
  const nextExamType =
    candidate.stage === 'Permis obtenu' ? 'Circulation' : candidate.stage;
  const elig = checkCandidateExamEligibility(
    candidate,
    nextExamType,
    db.settings.referenceDate,
    db.examSessions,
    db.sessions,
    db.settings,
  );
  const candTests = db.codeTests.filter((ct) => ct.candidateId === candidate.id);
  const candPayments = db.payments
    .filter((p) => p.candidateId === candidate.id)
    .slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-cand-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4">
          <div>
            <h2 id="quick-cand-title" className="text-[19px] font-bold text-slate-900">
              {candidate.lastName} {candidate.firstName}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[12px] text-slate-500">
              <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#1877F2] font-semibold">
                Permis {candidate.category}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                {candidate.stage}
              </span>
              <span className="tabular-nums">
                {candidate.dossierNumber} · {candidate.phone} · {age} ans
                {candidate.lastNameAr
                  ? ` · ${candidate.lastNameAr} ${candidate.firstNameAr}`
                  : ''}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <div className="text-[11px] font-medium text-slate-500">Reste à payer</div>
              <div
                className={`text-[18px] font-extrabold tabular-nums mt-0.5 ${
                  remaining > 0 ? 'text-[#DC2626]' : 'text-emerald-600'
                }`}
              >
                {formatDZD(remaining)}
              </div>
              <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                Versé {formatDZD(paid)} / {formatDZD(candidate.totalFee)}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <div className="text-[11px] font-medium text-slate-500">
                Heures effectuées
              </div>
              <div className="text-[18px] font-extrabold text-slate-900 tabular-nums mt-0.5">
                {hours.codeHours} h · {hours.drivingHours} h
              </div>
              <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                Minimum : {db.settings.minCodeHours} h code ·{' '}
                {db.settings.minDrivingHours} h conduite
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <div className="text-[11px] font-medium text-slate-500">Prochaine étape</div>
              <div className="text-[16px] font-extrabold text-slate-900 mt-0.5">
                {candidate.stage}
              </div>
              <span
                className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                  elig.eligible
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {elig.eligible ? t.eligible : t.notEligible}
              </span>
            </div>
          </div>

          <ul className="text-[12px] text-slate-600 space-y-1 ps-1">
            {elig.warnings.map((w) => (
              <li key={w}>• {w}</li>
            ))}
            {elig.reasons.map((r) => (
              <li key={r} className="text-rose-600">
                • {r}
              </li>
            ))}
            {remaining > 0 && (
              <li>• Reste à payer : {formatDZD(remaining)}</li>
            )}
          </ul>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[12.5px]">
            <div>
              <span className="font-semibold text-slate-800">Tests de code :</span>{' '}
              <span className="text-slate-500">
                {candTests.length === 0
                  ? 'Aucun test'
                  : `${candTests.length} test(s) — Dernier : ${candTests[0].score}/${candTests[0].totalQuestions}`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCodeTest(candidate.id);
              }}
              className="text-[#1877F2] font-semibold hover:underline cursor-pointer"
            >
              Faire un test
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <div className="text-[12px] font-bold text-slate-800 mb-1.5">
              Derniers paiements
            </div>
            {candPayments.length === 0 ? (
              <div className="text-xs text-slate-400 py-2 text-center">
                Aucun paiement
              </div>
            ) : (
              <div className="space-y-1">
                {candPayments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between text-xs bg-slate-50 px-3 py-1.5 rounded-lg"
                  >
                    <span className="text-slate-600 tabular-nums">
                      {formatDateFR(p.date)} · {p.object} ({p.receiptNumber})
                    </span>
                    <span className="font-bold text-emerald-700 tabular-nums">
                      {formatDZD(p.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onPrintCandidateSheet(candidate)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.print}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(candidate);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{t.edit}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullFile(candidate);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{t.fullFile}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSchedule(candidate.id);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>{t.scheduleSession}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPayment(candidate.id);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#1464CE] text-white text-xs font-bold cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>{t.collect}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

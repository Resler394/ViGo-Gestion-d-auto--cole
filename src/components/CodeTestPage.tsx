import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Play, Trophy } from 'lucide-react';
import type { CodeTestResult, VigoDatabase } from '../types';
import { formatDateFR } from '../utils/numberToWords';

interface Question {
  id: number;
  signType: 'stop' | 'yield' | 'speed50' | 'no-overtake' | 'roundabout' | 'priority' | 'pedestrian' | 'parking';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    signType: 'stop',
    prompt: 'À la vue de ce panneau octogonal rouge, que doit faire le conducteur ?',
    options: [
      'Ralentir seulement si un véhicule arrive',
      'Marquer un arrêt absolu à la ligne d’effet et céder le passage',
      'Klaxonner et passer rapidement',
    ],
    correctIndex: 1,
    explanation: 'Le panneau STOP impose un arrêt complet même si la chaussée semble libre.',
  },
  {
    id: 2,
    signType: 'speed50',
    prompt: 'En agglomération, sauf indication contraire, la vitesse maximale autorisée est de :',
    options: ['50 km/h', '70 km/h', '80 km/h'],
    correctIndex: 0,
    explanation: 'En Algérie, la limite générale en agglomération est de 50 km/h.',
  },
  {
    id: 3,
    signType: 'roundabout',
    prompt: 'À l’approche d’un carrefour à sens giratoire avec cédez-le-passage, qui a la priorité ?',
    options: [
      'Les véhicules qui entrent dans le giratoire',
      'Les véhicules qui circulent déjà sur l’anneau',
      'Les véhicules venant de droite uniquement',
    ],
    correctIndex: 1,
    explanation: 'Vous devez céder le passage aux usagers déjà engagés dans le sens giratoire.',
  },
  {
    id: 4,
    signType: 'no-overtake',
    prompt: 'Ce panneau d’interdiction de dépasser concerne :',
    options: [
      'Tous les véhicules à moteur, sauf les deux-roues sans side-car',
      'Uniquement les poids lourds',
      'Uniquement la nuit',
    ],
    correctIndex: 0,
    explanation: 'Il interdit le dépassement de tous les véhicules à moteur à l’exception des deux-roues sans side-car.',
  },
  {
    id: 5,
    signType: 'priority',
    prompt: 'Sur une intersection sans signalisation, quelle règle de priorité s’applique ?',
    options: [
      'Priorité à gauche',
      'Priorité à droite',
      'Priorité à la route la plus large',
    ],
    correctIndex: 1,
    explanation: 'En l’absence de panneau ou feu, la priorité à droite s’applique.',
  },
  {
    id: 6,
    signType: 'yield',
    prompt: 'Face au triangle pointe en bas « Cédez le passage », devez-vous obligatoirement vous arrêter ?',
    options: [
      'Oui, dans tous les cas pendant 3 secondes',
      'Uniquement si des véhicules arrivent sur la voie prioritaire',
      'Non, ce panneau indique une route prioritaire',
    ],
    correctIndex: 1,
    explanation: 'Contrairement au STOP, l’arrêt n’est obligatoire que pour céder le passage.',
  },
  {
    id: 7,
    signType: 'pedestrian',
    prompt: 'À l’approche d’un passage pour piétons où un piéton s’engage, vous devez :',
    options: [
      'Maintenir votre vitesse',
      'Ralentir et vous arrêter pour lui céder le passage',
      'Faire un appel de phares',
    ],
    correctIndex: 1,
    explanation: 'Tout conducteur doit céder le passage aux piétons régulièrement engagés.',
  },
  {
    id: 8,
    signType: 'parking',
    prompt: 'Que signifie un panneau rond bleu barré d’une croix rouge (X) ?',
    options: [
      'Stationnement interdit uniquement',
      'Arrêt et stationnement interdits',
      'Fin d’interdiction de stationner',
    ],
    correctIndex: 1,
    explanation: 'La croix rouge interdit à la fois l’arrêt et le stationnement.',
  },
];

function RoadSignIllustration({ type }: { type: Question['signType'] }) {
  switch (type) {
    case 'stop':
      return (
        <svg viewBox="0 0 100 100" className="w-24 h-24">
          <polygon
            points="30,6 70,6 94,30 94,70 70,94 30,94 6,70 6,30"
            fill="#DC2626"
            stroke="#FFFFFF"
            strokeWidth="4"
          />
          <text x="50" y="58" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="800">
            STOP
          </text>
        </svg>
      );
    case 'speed50':
      return (
        <svg viewBox="0 0 100 100" className="w-24 h-24">
          <circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
          <text x="50" y="61" textAnchor="middle" fill="#111827" fontSize="32" fontWeight="800">
            50
          </text>
        </svg>
      );
    case 'yield':
      return (
        <svg viewBox="0 0 100 100" className="w-24 h-24">
          <polygon points="8,14 92,14 50,88" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
        </svg>
      );
    case 'roundabout':
      return (
        <svg viewBox="0 0 100 100" className="w-24 h-24">
          <circle cx="50" cy="50" r="44" fill="#1877F2" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="50" cy="50" r="22" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeDasharray="34 12" />
        </svg>
      );
    case 'no-overtake':
      return (
        <svg viewBox="0 0 100 100" className="w-24 h-24">
          <circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
          <rect x="24" y="40" width="20" height="22" rx="4" fill="#DC2626" />
          <rect x="56" y="40" width="20" height="22" rx="4" fill="#111827" />
        </svg>
      );
    case 'parking':
      return (
        <svg viewBox="0 0 100 100" className="w-24 h-24">
          <circle cx="50" cy="50" r="44" fill="#1877F2" stroke="#DC2626" strokeWidth="9" />
          <line x1="22" y1="22" x2="78" y2="78" stroke="#DC2626" strokeWidth="9" />
          <line x1="78" y1="22" x2="22" y2="78" stroke="#DC2626" strokeWidth="9" />
        </svg>
      );
    case 'pedestrian':
      return (
        <svg viewBox="0 0 100 100" className="w-24 h-24">
          <polygon points="50,10 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" />
          <circle cx="50" cy="40" r="5" fill="#111827" />
          <path d="M50 46 L50 64 M50 52 L40 60 M50 52 L60 60 M50 64 L42 78 M50 64 L58 78" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 100 100" className="w-24 h-24">
          <polygon points="50,10 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" />
          <path d="M50 38 V72 M38 56 H62" stroke="#111827" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
  }
}

interface CodeTestPageProps {
  db: VigoDatabase;
  defaultCandidateId?: string;
  onSaveResult: (payload: Partial<CodeTestResult>) => Promise<void>;
}

export function CodeTestPage({
  db,
  defaultCandidateId,
  onSaveResult,
}: CodeTestPageProps) {
  const [candidateId, setCandidateId] = useState(
    defaultCandidateId ||
      db.candidates.find((c) => c.status === 'En formation')?.id ||
      db.candidates[0]?.id ||
      '',
  );
  const [phase, setPhase] = useState<'setup' | 'running' | 'result'>('setup');
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [savedScore, setSavedScore] = useState<number | null>(null);

  const currentQ = QUESTIONS[qIndex];

  const handleFinish = async (finalAnswers: Record<number, number>) => {
    const score = QUESTIONS.reduce(
      (acc, q) => acc + (finalAnswers[q.id] === q.correctIndex ? 1 : 0),
      0,
    );
    setSavedScore(score);
    setPhase('result');
    if (candidateId) {
      await onSaveResult({
        candidateId,
        date: db.settings.referenceDate,
        score,
        totalQuestions: QUESTIONS.length,
        passed: score >= 6,
        durationSeconds: 120,
      });
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-5 space-y-5">
      <div>
        <h1 className="text-[20px] font-bold text-slate-900">Test Code de la Route</h1>
        <p className="text-xs text-slate-500">
          Simulateur d&apos;entraînement et enregistrement automatique du score sur la fiche candidat
        </p>
      </div>

      {phase === 'setup' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-6 space-y-4">
            <h2 className="text-[15px] font-bold text-slate-900">
              Démarrer une série d&apos;examen blanc
            </h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Candidat évalué
              </label>
              <select
                value={candidateId}
                onChange={(e) => setCandidateId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-xs bg-white"
              >
                {db.candidates
                  .filter((c) => c.status === 'En formation')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.lastName} {c.firstName} — {c.dossierNumber} ({c.stage})
                    </option>
                  ))}
              </select>
            </div>
            <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 text-xs text-orange-900 space-y-1">
              <div className="font-bold">Série officielle — {QUESTIONS.length} questions</div>
              <div>Seuil de réussite : 6 / {QUESTIONS.length} bonnes réponses minimum.</div>
            </div>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setQIndex(0);
                setSavedScore(null);
                setPhase('running');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C85A17] hover:bg-[#A6460C] text-white text-xs font-bold cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Lancer le test</span>
            </button>
          </div>

          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-5">
            <h2 className="text-[14px] font-bold text-slate-900 mb-3">
              Derniers résultats enregistrés
            </h2>
            {db.codeTests.length === 0 ? (
              <div className="text-xs text-slate-500 py-6 text-center">
                Aucun test passé ce mois-ci.
              </div>
            ) : (
              <div className="space-y-2">
                {db.codeTests.slice(0, 6).map((ct) => {
                  const cand = db.candidates.find((c) => c.id === ct.candidateId);
                  return (
                    <div
                      key={ct.id}
                      className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50"
                    >
                      <div>
                        <div className="font-bold text-slate-900">
                          {cand ? `${cand.lastName} ${cand.firstName}` : '—'}
                        </div>
                        <div className="text-[11px] text-slate-400 tabular-nums">
                          {formatDateFR(ct.date)}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded font-bold tabular-nums ${
                          ct.passed
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {ct.score}/{ct.totalQuestions}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'running' && currentQ && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold text-[#C85A17] tabular-nums">
              Question {qIndex + 1} / {QUESTIONS.length}
            </span>
            <div className="w-48 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#C85A17]"
                style={{ width: `${((qIndex + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 bg-slate-50 rounded-xl p-5 border border-slate-200/70">
            <div className="shrink-0 bg-white p-3 rounded-xl border border-slate-200">
              <RoadSignIllustration type={currentQ.signType} />
            </div>
            <h2 className="text-[16px] font-bold text-slate-900">{currentQ.prompt}</h2>
          </div>

          <div className="space-y-2.5">
            {currentQ.options.map((opt, idx) => {
              const selected = answers[currentQ.id] === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    const next = { ...answers, [currentQ.id]: idx };
                    setAnswers(next);
                    if (qIndex < QUESTIONS.length - 1) {
                      setQIndex(qIndex + 1);
                    } else {
                      handleFinish(next);
                    }
                  }}
                  className={`w-full text-start px-4 py-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#C85A17] bg-orange-50 text-orange-950'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <span className="inline-block w-6 font-bold text-[#C85A17]">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === 'result' && savedScore !== null && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  savedScore >= 6
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-[18px] font-bold text-slate-900 tabular-nums">
                  Score : {savedScore} / {QUESTIONS.length}
                </h2>
                <p className="text-xs font-semibold text-slate-600">
                  {savedScore >= 6
                    ? 'Test réussi — Résultat enregistré sur la fiche du candidat.'
                    : 'Insuffisant — Résultat enregistré sur la fiche du candidat.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1877F2] text-white text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Nouveau test</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {QUESTIONS.map((q) => {
              const userIdx = answers[q.id];
              const ok = userIdx === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`p-3 rounded-xl border text-xs ${
                    ok
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-rose-50/40 border-rose-200'
                  }`}
                >
                  <div className="flex items-start gap-2 font-bold text-slate-900">
                    {ok ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <span>{q.prompt}</span>
                  </div>
                  <div className="mt-1 ps-6 text-slate-600">{q.explanation}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { CHALLENGES, MIN_CHALLENGE_GENERATIONS } from '../data/challenges';

// ============================================================================
// PANEL DEL MODO RETO (DISEÑADOR DE POLÍTICAS PÚBLICAS — 5 NIVELES)
// ============================================================================

export default function ChallengeBanner({
  activeChallenge,
  onSelectChallenge,
  completedChallenges,
  generation,
  evaluation,
  challengeResult,
  onRetryChallenge,
}) {
  const [showHint, setShowHint] = useState(false);

  const progressPct = Math.min(100, Math.round((generation / MIN_CHALLENGE_GENERATIONS) * 100));
  const nextLevel = CHALLENGES.find((c) => c.id === activeChallenge.id + 1);

  return (
    <section className="editorial-card overflow-hidden">
      {/* Pestañas de los 5 Niveles */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-800 bg-[#F5EFE2] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {CHALLENGES.map((ch) => {
            const isSelected = ch.id === activeChallenge.id;
            const isDone = completedChallenges.includes(ch.id);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setShowHint(false);
                  onSelectChallenge(ch.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border-2 px-3 py-1 text-xs font-extrabold transition ${
                  isSelected
                    ? 'border-slate-900 bg-emerald-300 text-slate-950 shadow-editorial-sm'
                    : isDone
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                    : 'border-slate-800 bg-white text-slate-700 hover:bg-amber-50'
                }`}
              >
                {isDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />}
                <span>Nivel {ch.id}</span>
              </button>
            );
          })}
        </div>

        <span className="text-xs font-bold text-slate-700">
          Mínimo requerido: <strong>{MIN_CHALLENGE_GENERATIONS} generaciones</strong>
        </span>
      </div>

      {/* Cuerpo del Nivel Activo */}
      <div className="grid gap-4 p-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-slate-800 bg-amber-200 px-2 py-0.5 text-[11px] font-extrabold text-slate-900">
              {activeChallenge.subtitle}
            </span>
            {completedChallenges.includes(activeChallenge.id) && (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-800 bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-900">
                <Trophy className="h-3 w-3" /> Superado
              </span>
            )}
          </div>

          <h2 className="mt-1.5 text-base font-black text-slate-950">
            {activeChallenge.title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
            {activeChallenge.brief}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-800 underline decoration-dotted hover:text-indigo-950"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              {showHint ? 'Ocultar pista teórica' : 'Ver pista de política pública'}
            </button>
          </div>

          {showHint && (
            <div className="mt-2 rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-950">
              💡 {activeChallenge.policyHint}
            </div>
          )}
        </div>

        {/* Medidor de Meta y Progreso a 50 Generaciones */}
        <div className="flex flex-col justify-between rounded-xl border-2 border-slate-800 bg-[#FAF6EE] p-3">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Objetivo de Victoria
            </div>
            <div className="mt-0.5 text-xs font-extrabold text-slate-900">
              {activeChallenge.goalSummary}
            </div>

            <div
              className={`mt-2 rounded-lg border px-2.5 py-1.5 text-xs font-extrabold ${
                evaluation.metNow
                  ? 'border-emerald-700 bg-emerald-100 text-emerald-950'
                  : 'border-amber-700 bg-amber-100 text-amber-950'
              }`}
            >
              {evaluation.metricLabel}
            </div>
          </div>

          <div className="mt-3">
            <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-slate-700">
              <span>Progreso de validación</span>
              <span>
                {Math.min(generation, MIN_CHALLENGE_GENERATIONS)} / {MIN_CHALLENGE_GENERATIONS} gen
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full border border-slate-800 bg-white">
              <div
                className="h-full bg-emerald-400 transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Retroalimentación Automática al Completar o Fallar el Reto */}
      {challengeResult && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-t-2 border-slate-800 px-4 py-3 ${
            challengeResult.status === 'won'
              ? 'bg-emerald-200 text-emerald-950'
              : 'bg-rose-200 text-rose-950'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {challengeResult.status === 'won' ? (
              <Trophy className="mt-0.5 h-5 w-5 shrink-0 text-emerald-900" />
            ) : (
              <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-rose-900" />
            )}
            <div>
              <div className="text-xs font-black uppercase tracking-wide">
                {challengeResult.status === 'won'
                  ? `¡Nivel ${activeChallenge.id} Aprobado!`
                  : `Nivel ${activeChallenge.id} No Superado`}
              </div>
              <p className="text-xs font-semibold leading-snug">{challengeResult.message}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRetryChallenge}
              className="editorial-btn inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-extrabold text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reintentar
            </button>
            {challengeResult.status === 'won' && nextLevel && (
              <button
                type="button"
                onClick={() => onSelectChallenge(nextLevel.id)}
                className="editorial-btn inline-flex items-center gap-1 rounded-lg bg-amber-300 px-3 py-1.5 text-xs font-extrabold text-slate-950"
              >
                Siguiente: Nivel {nextLevel.id}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

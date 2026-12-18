import React, { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import {
  formatNum,
  simulateHawkDove1v1,
  simulateIteratedPD1v1,
} from '../engine/replicator';

// ============================================================================
// CÁMARA DE DUELO "1 VS. 1" (VISOR TÁCTICO DE REGLAS EN VIVO)
// Permite elegir cualquier combinación de 2 estrategias o seguir a la Arena.
// ============================================================================

function PeepAvatarSVG({ stratKey, stratMeta, flip = false, reaction = 'normal' }) {
  if (!stratMeta) return null;
  const isAggressive = stratKey === 'A' || stratKey === 'D';
  const isTFT = stratKey === 'TFT';

  return (
    <div className="relative inline-flex flex-col items-center">
      <svg
        width="68"
        height="68"
        viewBox="-36 -36 72 72"
        className={`overflow-visible transition-transform duration-300 ${
          flip ? '-scale-x-100' : ''
        }`}
      >
        {/* Sombra */}
        <ellipse cx="0" cy="27" rx="20" ry="4.5" fill="rgba(30,41,59,0.15)" />
        {/* Cuerpo */}
        <circle
          cx="0"
          cy="0"
          r="24"
          fill={stratMeta.color}
          stroke="#1E293B"
          strokeWidth="2.8"
        />
        {/* Brillo */}
        <circle cx="-7" cy="-8" r="9" fill="rgba(255,255,255,0.24)" />

        {/* Ojos o Gafas TFT */}
        {isTFT ? (
          <g>
            <circle cx="-8" cy="-2" r="7" fill="#FFFDF8" stroke="#1E293B" strokeWidth="2.2" />
            <circle cx="8" cy="-2" r="7" fill="#FFFDF8" stroke="#1E293B" strokeWidth="2.2" />
            <line x1="-1" y1="-2" x2="1" y2="-2" stroke="#1E293B" strokeWidth="2.2" />
            <circle cx="-6.8" cy="-2" r="2.6" fill="#1E293B" />
            <circle cx="9.2" cy="-2" r="2.6" fill="#1E293B" />
          </g>
        ) : (
          <g>
            <circle cx="-8" cy="-2" r="4.5" fill="#FFFDF8" />
            <circle cx="8" cy="-2" r="4.5" fill="#FFFDF8" />
            <circle cx="-6.8" cy="-1.6" r="2.4" fill="#1E293B" />
            <circle cx="9.2" cy="-1.6" r="2.4" fill="#1E293B" />
            {isAggressive && (
              <g stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round">
                <line x1="-13" y1="-9" x2="-4" y2="-5.5" />
                <line x1="13" y1="-9" x2="4" y2="-5.5" />
              </g>
            )}
          </g>
        )}

        {/* Boca */}
        {reaction === 'hurt' ? (
          <path
            d="M -6 12 Q 0 6 6 12"
            fill="none"
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        ) : isAggressive ? (
          <path
            d="M -6 9 Q 0 13 8 6"
            fill="none"
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M -7 7 Q 0 14 7 7"
            fill="none"
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}
      </svg>

      {/* Insignia del escenario */}
      <span
        className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-slate-800 bg-white text-xs shadow-sm"
        title={stratMeta.name}
      >
        {stratMeta.badge}
      </span>
    </div>
  );
}

export default function DuelSpotlight({
  motor,
  scenario,
  hdParams,
  pdParams,
  featuredPair,
  selectedPair,
  onSelectPair,
}) {
  const [autoMode, setAutoMode] = useState(true);
  const [activeRoundIdx, setActiveRoundIdx] = useState(0);
  const [animPulse, setAnimPulse] = useState(false);

  const stratKeys = Object.keys(scenario.strategies);

  // Sincronizar par mostrado si está en modo Automático o si cambia de motor
  const leftKey = useMemo(() => {
    if (autoMode && featuredPair && scenario.strategies[featuredPair.left]) {
      return featuredPair.left;
    }
    if (selectedPair && scenario.strategies[selectedPair.left]) {
      return selectedPair.left;
    }
    return motor === 'hawk_dove' ? 'A' : 'TFT';
  }, [autoMode, featuredPair, selectedPair, scenario, motor]);

  const rightKey = useMemo(() => {
    if (autoMode && featuredPair && scenario.strategies[featuredPair.right]) {
      return featuredPair.right;
    }
    if (selectedPair && scenario.strategies[selectedPair.right]) {
      return selectedPair.right;
    }
    return motor === 'hawk_dove' ? 'B' : 'D';
  }, [autoMode, featuredPair, selectedPair, scenario, motor]);

  // Notificar al padre el par activo para resaltarlo en la Matriz de Pagos
  useEffect(() => {
    if (onSelectPair && (selectedPair?.left !== leftKey || selectedPair?.right !== rightKey)) {
      onSelectPair({ left: leftKey, right: rightKey });
    }
  }, [leftKey, rightKey, onSelectPair, selectedPair]);

  const hdDuel = useMemo(() => {
    if (motor !== 'hawk_dove') return null;
    return simulateHawkDove1v1(leftKey, rightKey, hdParams);
  }, [motor, leftKey, rightKey, hdParams]);

  const pdDuel = useMemo(() => {
    if (motor !== 'iterated_pd') return null;
    return simulateIteratedPD1v1(leftKey, rightKey, pdParams);
  }, [motor, leftKey, rightKey, pdParams]);

  // Animación automática ronda por ronda en Motor 2 (R1 -> R2 -> ... -> Rm)
  useEffect(() => {
    if (motor !== 'iterated_pd' || !pdDuel) return;
    setActiveRoundIdx(0);
    const total = pdDuel.rounds.length;
    if (total <= 1) return;

    const timer = window.setInterval(() => {
      setActiveRoundIdx((prev) => (prev + 1) % total);
    }, 850);

    return () => window.clearInterval(timer);
  }, [motor, leftKey, rightKey, pdParams.m, pdParams.T, pdParams.R, pdParams.P, pdParams.S, pdDuel]);

  // Pulso breve al cambiar parámetros o pareja en Motor 1
  useEffect(() => {
    if (motor !== 'hawk_dove') return;
    setAnimPulse(true);
    const t = window.setTimeout(() => setAnimPulse(false), 450);
    return () => window.clearTimeout(t);
  }, [motor, leftKey, rightKey, hdParams.V, hdParams.C]);

  const handleManualPick = (side, val) => {
    setAutoMode(false);
    const next = {
      left: side === 'left' ? val : leftKey,
      right: side === 'right' ? val : rightKey,
    };
    if (onSelectPair) onSelectPair(next);
  };

  const leftMeta = scenario.strategies[leftKey];
  const rightMeta = scenario.strategies[rightKey];

  const currentRoundObj =
    pdDuel && pdDuel.rounds[Math.min(activeRoundIdx, pdDuel.rounds.length - 1)];

  return (
    <div className="editorial-card flex flex-col overflow-hidden">
      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-800 bg-[#F5EFE2] px-4 py-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
            Visor Táctico 1 vs. 1
          </span>
          <h3 className="text-sm font-extrabold text-slate-900">
            Cámara de Duelo (¿Cómo se juega?)
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setAutoMode((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-800 px-2.5 py-1 text-xs font-bold transition ${
            autoMode
              ? 'bg-amber-300 text-slate-950 shadow-editorial-sm'
              : 'bg-white text-slate-700 hover:bg-amber-100'
          }`}
          title="Alternar entre duelo automático de la Arena o selección manual"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {autoMode ? 'Automático (Arena)' : 'Manual'}
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        {/* Selectores de los 2 rivales */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
              Jugador Izquierdo
            </label>
            <select
              value={leftKey}
              onChange={(e) => handleManualPick('left', e.target.value)}
              className="w-full rounded-lg border-2 border-slate-800 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {stratKeys.map((k) => (
                <option key={k} value={k}>
                  {scenario.strategies[k].badge} {scenario.strategies[k].shortName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
              Jugador Derecho
            </label>
            <select
              value={rightKey}
              onChange={(e) => handleManualPick('right', e.target.value)}
              className="w-full rounded-lg border-2 border-slate-800 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {stratKeys.map((k) => (
                <option key={k} value={k}>
                  {scenario.strategies[k].badge} {scenario.strategies[k].shortName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ESCENARIO VISUAL MOTOR 1: HALCÓN VS. PALOMA */}
        {motor === 'hawk_dove' && hdDuel && (
          <div className="flex flex-col gap-3">
            <div className="relative flex items-center justify-between rounded-xl border-2 border-slate-800 bg-[#FAF6EE] px-4 py-4">
              {/* Jugador Izquierdo */}
              <div
                className={`flex flex-col items-center gap-1 transition-transform duration-300 ${
                  animPulse && hdDuel.outcome !== 'right_wins' ? 'translate-x-1.5' : ''
                }`}
              >
                <PeepAvatarSVG
                  stratKey={leftKey}
                  stratMeta={leftMeta}
                  reaction={
                    hdDuel.outcome === 'clash' || hdDuel.outcome === 'right_wins'
                      ? 'hurt'
                      : 'normal'
                  }
                />
                <span className="text-xs font-extrabold text-slate-900">
                  {leftMeta?.shortName}
                </span>
                <span
                  className={`rounded-md border border-slate-800 px-2 py-0.5 text-xs font-extrabold ${
                    hdDuel.leftPayoff < 0
                      ? 'bg-red-100 text-red-800'
                      : hdDuel.leftPayoff === 0
                      ? 'bg-slate-200 text-slate-700'
                      : 'bg-emerald-100 text-emerald-900'
                  }`}
                >
                  {hdDuel.leftPayoff > 0
                    ? `+${formatNum(hdDuel.leftPayoff)}`
                    : formatNum(hdDuel.leftPayoff)}
                </span>
              </div>

              {/* Recurso Central V y Estado de Conflicto */}
              <div className="flex flex-col items-center text-center">
                <div
                  className={`flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-slate-900 shadow-editorial-sm transition-transform ${
                    hdDuel.outcome === 'clash'
                      ? 'bg-red-200 text-red-950'
                      : 'bg-amber-200 text-amber-950'
                  } ${animPulse ? 'scale-110' : 'scale-100'}`}
                >
                  <span className="text-base leading-none">
                    {hdDuel.outcome === 'clash'
                      ? '💥'
                      : hdDuel.outcome === 'share'
                      ? '🤝'
                      : '💎'}
                  </span>
                  <span className="mt-0.5 text-[11px] font-extrabold">V = {hdParams.V}</span>
                </div>
                <span className="mt-1.5 text-[11px] font-bold text-slate-600">
                  {hdDuel.outcome === 'clash'
                    ? `Pelea: Costo -C (${hdParams.C})`
                    : hdDuel.outcome === 'share'
                    ? 'Mitad y mitad'
                    : 'Uno captura, otro cede 🏳️'}
                </span>
              </div>

              {/* Jugador Derecho */}
              <div
                className={`flex flex-col items-center gap-1 transition-transform duration-300 ${
                  animPulse && hdDuel.outcome !== 'left_wins' ? '-translate-x-1.5' : ''
                }`}
              >
                <PeepAvatarSVG
                  stratKey={rightKey}
                  stratMeta={rightMeta}
                  flip
                  reaction={
                    hdDuel.outcome === 'clash' || hdDuel.outcome === 'left_wins'
                      ? 'hurt'
                      : 'normal'
                  }
                />
                <span className="text-xs font-extrabold text-slate-900">
                  {rightMeta?.shortName}
                </span>
                <span
                  className={`rounded-md border border-slate-800 px-2 py-0.5 text-xs font-extrabold ${
                    hdDuel.rightPayoff < 0
                      ? 'bg-red-100 text-red-800'
                      : hdDuel.rightPayoff === 0
                      ? 'bg-slate-200 text-slate-700'
                      : 'bg-emerald-100 text-emerald-900'
                  }`}
                >
                  {hdDuel.rightPayoff > 0
                    ? `+${formatNum(hdDuel.rightPayoff)}`
                    : formatNum(hdDuel.rightPayoff)}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-300 bg-amber-50/80 px-3 py-2.5 text-xs leading-relaxed text-slate-800">
              <p className="font-extrabold text-slate-950">{hdDuel.headline}</p>
              <p className="mt-0.5 text-slate-700">{hdDuel.detail}</p>
            </div>
          </div>
        )}

        {/* ESCENARIO VISUAL MOTOR 2: DILEMA DEL PRISIONERO ITERADO (TIRA DE m RONDAS) */}
        {motor === 'iterated_pd' && pdDuel && currentRoundObj && (
          <div className="flex flex-col gap-3">
            {/* Marcador de Personajes y Acumulado en Vivo */}
            <div className="flex items-center justify-between rounded-xl border-2 border-slate-800 bg-[#FAF6EE] px-3.5 py-3">
              <div className="flex items-center gap-2.5">
                <PeepAvatarSVG
                  stratKey={leftKey}
                  stratMeta={leftMeta}
                  reaction={
                    currentRoundObj.leftMove === 'COOP' &&
                    currentRoundObj.rightMove === 'DEFECT'
                      ? 'hurt'
                      : 'normal'
                  }
                />
                <div>
                  <div className="text-xs font-extrabold text-slate-900">
                    {leftMeta?.shortName}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600">
                    Acumulado (R{currentRoundObj.round}):{' '}
                    <strong className="text-slate-950">
                      {formatNum(currentRoundObj.leftCum)}
                    </strong>
                  </div>
                  <div className="mt-0.5 inline-block rounded border border-slate-800 bg-white px-1.5 py-0.5 text-[11px] font-extrabold text-slate-900">
                    Promedio: {formatNum(pdDuel.leftAvg)} / ronda
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center px-1 text-center">
                <span className="rounded-full border border-slate-800 bg-amber-200 px-2 py-0.5 text-[11px] font-extrabold text-slate-900">
                  Ronda {currentRoundObj.round} / {pdDuel.rounds.length}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveRoundIdx(0)}
                  className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-slate-950"
                >
                  <RotateCcw className="h-3 w-3" /> Reiniciar tira
                </button>
              </div>

              <div className="flex items-center gap-2.5 text-right">
                <div>
                  <div className="text-xs font-extrabold text-slate-900">
                    {rightMeta?.shortName}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600">
                    Acumulado (R{currentRoundObj.round}):{' '}
                    <strong className="text-slate-950">
                      {formatNum(currentRoundObj.rightCum)}
                    </strong>
                  </div>
                  <div className="mt-0.5 inline-block rounded border border-slate-800 bg-white px-1.5 py-0.5 text-[11px] font-extrabold text-slate-900">
                    Promedio: {formatNum(pdDuel.rightAvg)} / ronda
                  </div>
                </div>
                <PeepAvatarSVG
                  stratKey={rightKey}
                  stratMeta={rightMeta}
                  flip
                  reaction={
                    currentRoundObj.rightMove === 'COOP' &&
                    currentRoundObj.leftMove === 'DEFECT'
                      ? 'hurt'
                      : 'normal'
                  }
                />
              </div>
            </div>

            {/* Tira visual interactiva de las m rondas (R1 ... Rm) */}
            <div className="rounded-xl border-2 border-slate-800 bg-white p-2.5">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-slate-600">
                <span>Secuencia de {pdDuel.rounds.length} rondas (haz clic en una ronda):</span>
                {(currentRoundObj.leftRetaliated || currentRoundObj.rightRetaliated) && (
                  <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-extrabold text-indigo-900">
                    🪞 Tit-for-Tat responde en defensa
                  </span>
                )}
              </div>

              <div className="overflow-x-auto pb-1">
                <div className="inline-flex min-w-full gap-1">
                  {pdDuel.rounds.map((rd, idx) => {
                    const isCurrent = idx === activeRoundIdx;
                    const isPastOrCurrent = idx <= activeRoundIdx;
                    return (
                      <button
                        key={rd.round}
                        type="button"
                        onClick={() => setActiveRoundIdx(idx)}
                        className={`flex min-w-[36px] flex-1 flex-col items-center rounded-lg border px-1 py-1 text-[10px] transition ${
                          isCurrent
                            ? 'border-2 border-slate-900 bg-amber-200 font-extrabold shadow-sm'
                            : isPastOrCurrent
                            ? 'border-slate-300 bg-[#FAF6EE] text-slate-800'
                            : 'border-slate-200 bg-slate-50 opacity-55'
                        }`}
                      >
                        <span className="text-[9px] font-bold text-slate-500">
                          R{rd.round}
                        </span>
                        <span
                          title={`${leftMeta?.shortName}: ${
                            rd.leftMove === 'COOP' ? 'Coopera' : 'Traiciona'
                          } (${rd.leftGain >= 0 ? '+' : ''}${rd.leftGain})`}
                          className="mt-0.5 text-xs leading-none"
                        >
                          {rd.leftMove === 'COOP' ? '🤝' : '🗡️'}
                        </span>
                        <span className="my-0.5 h-px w-4 bg-slate-300" />
                        <span
                          title={`${rightMeta?.shortName}: ${
                            rd.rightMove === 'COOP' ? 'Coopera' : 'Traiciona'
                          } (${rd.rightGain >= 0 ? '+' : ''}${rd.rightGain})`}
                          className="text-xs leading-none"
                        >
                          {rd.rightMove === 'COOP' ? '🤝' : '🗡️'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-1 border-t border-slate-200 pt-1.5 text-[11px] text-slate-700">
                <span>
                  En <strong>R{currentRoundObj.round}</strong>:{' '}
                  {currentRoundObj.leftMove === 'COOP' ? '🤝 Coopera' : '🗡️ Traiciona'} (
                  <strong>
                    {currentRoundObj.leftGain >= 0 ? '+' : ''}
                    {formatNum(currentRoundObj.leftGain)}
                  </strong>
                  ) vs{' '}
                  {currentRoundObj.rightMove === 'COOP' ? '🤝 Coopera' : '🗡️ Traiciona'} (
                  <strong>
                    {currentRoundObj.rightGain >= 0 ? '+' : ''}
                    {formatNum(currentRoundObj.rightGain)}
                  </strong>
                  )
                </span>
                <span className="font-bold text-slate-900">
                  Total {pdDuel.rounds.length} rondas: {formatNum(pdDuel.leftTotal)} a{' '}
                  {formatNum(pdDuel.rightTotal)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

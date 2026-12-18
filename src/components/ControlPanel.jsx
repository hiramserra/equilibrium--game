import React from 'react';
import {
  AlertTriangle,
  Lock,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { HAWK_DOVE_SCENARIOS, ITERATED_PD_SCENARIOS } from '../data/scenarios';
import { formatNum } from '../engine/replicator';

// ============================================================================
// PANEL DE CONTROLES: SELECTOR DE MOTOR, ESCENARIO, TRANSPORTE, SLIDERS Y MUTACIÓN
// ============================================================================

function SliderRow({
  label,
  symbol,
  value,
  displayValue,
  min,
  max,
  step = 1,
  color = '#1E293B',
  disabled = false,
  lockReason = '',
  onChange,
}) {
  return (
    <div className={`space-y-1 ${disabled ? 'opacity-65' : ''}`}>
      <div className="flex items-center justify-between text-xs">
        <label className="flex items-center gap-1 font-bold text-slate-800">
          {disabled && <Lock className="h-3 w-3 text-slate-500" title={lockReason} />}
          <span>{label}</span>
          {symbol && <span className="font-mono text-[11px] text-slate-500">({symbol})</span>}
        </label>
        <span className="rounded border border-slate-800 bg-white px-1.5 py-0.5 font-mono text-xs font-extrabold text-slate-950">
          {displayValue ?? formatNum(value)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        style={{ '--thumb-color': color }}
        onChange={(e) => onChange(Number(e.target.value))}
        className="eee-slider w-full"
        title={disabled ? lockReason : label}
      />
    </div>
  );
}

export default function ControlPanel({
  appMode,
  activeChallenge,
  motor,
  onChangeMotor,
  scenarioId,
  onChangeScenario,
  scenario,
  isRunning,
  onToggleRun,
  onStepOneGen,
  onReset,
  speed,
  onChangeSpeed,
  generation,
  isStepping,
  hdParams,
  onChangeHDParam,
  onChangeHDP0,
  pdParams,
  onChangePDParam,
  pdInitial,
  onChangePDInitial,
  pdDiag,
  onInjectMutation,
}) {
  const isChallenge = appMode === 'challenge';
  const scenariosList = motor === 'hawk_dove' ? HAWK_DOVE_SCENARIOS : ITERATED_PD_SCENARIOS;

  // Determinar si un parámetro está permitido en Modo Reto
  const isParamEditable = (paramKey) => {
    if (!isChallenge) return true;
    if (!activeChallenge.editableParams.includes(paramKey)) return false;
    if (activeChallenge.lockDuringRun && (isRunning || generation > 0)) return false;
    return true;
  };

  const getBounds = (paramKey, defaultMin, defaultMax, defaultStep = 1) => {
    if (isChallenge && activeChallenge?.bounds?.[paramKey]) {
      return activeChallenge.bounds[paramKey];
    }
    return { min: defaultMin, max: defaultMax, step: defaultStep };
  };

  const initialPopLocked = isChallenge || generation > 0 || isRunning;

  return (
    <aside className="editorial-card flex flex-col gap-4 p-4">
      {/* 1. Selector de Motor Matemático (visible y activo en Modo Laboratorio) */}
      <div>
        <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
          Motor Matemático
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={isChallenge}
            onClick={() => onChangeMotor('hawk_dove')}
            className={`rounded-xl border-2 px-2.5 py-2 text-left text-xs font-extrabold transition ${
              motor === 'hawk_dove'
                ? 'border-slate-900 bg-amber-300 text-slate-950 shadow-editorial-sm'
                : 'border-slate-800 bg-white text-slate-700 hover:bg-amber-50'
            } ${isChallenge ? 'cursor-not-allowed opacity-75' : ''}`}
          >
            <div>⚡ Halcón vs. Paloma</div>
            <div className="mt-0.5 text-[10px] font-semibold text-slate-700">
              2 estrategias · Recursos
            </div>
          </button>

          <button
            type="button"
            disabled={isChallenge}
            onClick={() => onChangeMotor('iterated_pd')}
            className={`rounded-xl border-2 px-2.5 py-2 text-left text-xs font-extrabold transition ${
              motor === 'iterated_pd'
                ? 'border-slate-900 bg-indigo-200 text-slate-950 shadow-editorial-sm'
                : 'border-slate-800 bg-white text-slate-700 hover:bg-indigo-50'
            } ${isChallenge ? 'cursor-not-allowed opacity-75' : ''}`}
          >
            <div>🪞 Prisionero Iterado</div>
            <div className="mt-0.5 text-[10px] font-semibold text-slate-700">
              3 estrategias · m rondas
            </div>
          </button>
        </div>
      </div>

      {/* 2. Selector de Escenario Narrativo */}
      <div>
        <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
          Escenario Narrativo
        </label>
        <select
          value={scenarioId}
          disabled={isChallenge}
          onChange={(e) => onChangeScenario(e.target.value)}
          className="w-full rounded-xl border-2 border-slate-800 bg-white px-3 py-2 text-xs font-extrabold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-75"
        >
          {scenariosList.map((sc) => (
            <option key={sc.id} value={sc.id}>
              {sc.title}
            </option>
          ))}
        </select>
      </div>

      {/* 3. Controles Comunes de Simulación y Velocidad */}
      <div className="rounded-xl border-2 border-slate-800 bg-[#FAF6EE] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleRun}
            className={`editorial-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black ${
              isRunning
                ? 'bg-rose-300 text-slate-950'
                : 'bg-emerald-300 text-slate-950'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4" /> Pausar
              </>
            ) : (
              <>
                <Play className="h-4 w-4" /> Iniciar
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onStepOneGen}
            disabled={isRunning || isStepping}
            title="Avanzar exactamente +1 generación completa animada (Encuentro -> Duelo -> Evolución)"
            className="editorial-btn inline-flex items-center justify-center gap-1 rounded-xl bg-amber-200 px-2.5 py-2 text-xs font-extrabold text-slate-950"
          >
            <SkipForward className="h-4 w-4" />
            +1 Gen
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Reiniciar simulación a Generación 0"
            className="editorial-btn inline-flex items-center justify-center gap-1 rounded-xl bg-white px-2.5 py-2 text-xs font-extrabold text-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            Reiniciar
          </button>
        </div>

        {/* Selector de Velocidad */}
        <div className="mt-2.5">
          <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
            Velocidad de Evolución
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'slow', label: 'Lenta / Didáctica' },
              { id: 'normal', label: 'Normal' },
              { id: 'fast', label: 'Rápida' },
            ].map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => onChangeSpeed(sp.id)}
                className={`rounded-lg border px-1.5 py-1 text-[11px] font-extrabold transition ${
                  speed === sp.id
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-400 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Sliders del Motor 1: Halcón vs. Paloma */}
      {motor === 'hawk_dove' && (
        <div className="space-y-3">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            Parámetros del Conflicto
          </div>

          {(() => {
            const bV = getBounds('V', 1, 20, 1);
            const bC = getBounds('C', 1, 30, 1);
            return (
              <>
                <SliderRow
                  label="Valor del recurso"
                  symbol="V"
                  value={hdParams.V}
                  min={bV.min}
                  max={bV.max}
                  step={bV.step}
                  color="#D97706"
                  disabled={!isParamEditable('V')}
                  lockReason={
                    isChallenge && activeChallenge.lockDuringRun && generation > 0
                      ? 'En el Nivel 2 debes calibrar V y C antes de iniciar'
                      : 'Parámetro fijo en este reto'
                  }
                  onChange={(v) => onChangeHDParam('V', v)}
                />

                <SliderRow
                  label="Costo del conflicto"
                  symbol="C"
                  value={hdParams.C}
                  min={bC.min}
                  max={bC.max}
                  step={bC.step}
                  color="#DC2626"
                  disabled={!isParamEditable('C')}
                  lockReason={
                    isChallenge && activeChallenge.lockDuringRun && generation > 0
                      ? 'En el Nivel 2 debes calibrar V y C antes de iniciar'
                      : 'Parámetro fijo en este reto'
                  }
                  onChange={(v) => onChangeHDParam('C', v)}
                />
              </>
            );
          })()}

          <div className="border-t border-slate-200 pt-2.5">
            <SliderRow
              label={`Población inicial ${scenario.strategies.A.shortName}`}
              symbol="p₀"
              value={Math.round(hdParams.p0 * 100)}
              displayValue={`${Math.round(hdParams.p0 * 100)}%`}
              min={0}
              max={100}
              step={1}
              color={scenario.strategies.A.color}
              disabled={initialPopLocked}
              lockReason={
                isChallenge
                  ? 'Población inicial definida por el reto'
                  : 'Pulsa Reiniciar para editar p₀, o usa Inyectar +5% Mutación'
              }
              onChange={(pct) => onChangeHDP0(pct / 100)}
            />
            {!isChallenge && generation > 0 && (
              <p className="mt-1 text-[11px] font-medium text-slate-500">
                🔒 Población inicial fija en curso. Usa <strong>Mutación +5%</strong> abajo o{' '}
                <strong>Reiniciar</strong>.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 5. Sliders del Motor 2: Dilema del Prisionero Iterado */}
      {motor === 'iterated_pd' && (
        <div className="space-y-2.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            Pagos y Sombra del Futuro
          </div>

          {(() => {
            const bT = getBounds('T', 3, 10, 0.5);
            const bR = getBounds('R', 2, 8, 0.5);
            const bP = getBounds('P', 0, 5, 0.5);
            const bS = getBounds('S', -3, 3, 0.5);
            const bM = getBounds('m', 1, 20, 1);

            return (
              <>
                <SliderRow
                  label="Tentación de traicionar"
                  symbol="T"
                  value={pdParams.T}
                  min={bT.min}
                  max={bT.max}
                  step={bT.step}
                  color="#DC2626"
                  disabled={!isParamEditable('T')}
                  lockReason="Parámetro fijo en este nivel"
                  onChange={(v) => onChangePDParam('T', v)}
                />
                <SliderRow
                  label="Recompensa por cooperar"
                  symbol="R"
                  value={pdParams.R}
                  min={bR.min}
                  max={bR.max}
                  step={bR.step}
                  color="#10B981"
                  disabled={!isParamEditable('R')}
                  lockReason="Parámetro fijo en este nivel"
                  onChange={(v) => onChangePDParam('R', v)}
                />
                <SliderRow
                  label="Castigo por traición mutua"
                  symbol="P"
                  value={pdParams.P}
                  min={bP.min}
                  max={bP.max}
                  step={bP.step}
                  color="#64748B"
                  disabled={!isParamEditable('P')}
                  lockReason="Parámetro fijo en este nivel"
                  onChange={(v) => onChangePDParam('P', v)}
                />
                <SliderRow
                  label="Pago del ingenuo"
                  symbol="S"
                  value={pdParams.S}
                  min={bS.min}
                  max={bS.max}
                  step={bS.step}
                  color="#0EA5E9"
                  disabled={!isParamEditable('S')}
                  lockReason="Parámetro fijo en este nivel"
                  onChange={(v) => onChangePDParam('S', v)}
                />
                <SliderRow
                  label="Rondas por encuentro (Sombra del futuro)"
                  symbol="m"
                  value={pdParams.m}
                  displayValue={`${pdParams.m} rondas`}
                  min={bM.min}
                  max={bM.max}
                  step={1}
                  color="#4F46E5"
                  disabled={!isParamEditable('m')}
                  lockReason="Parámetro fijo en este nivel"
                  onChange={(v) => onChangePDParam('m', Math.round(v))}
                />
              </>
            );
          })()}

          {/* Validación visual obligatoria de T > R > P > S y 2R > T + S */}
          {pdDiag && pdDiag.violations.length > 0 && (
            <div className="rounded-xl border-2 border-amber-700 bg-amber-100 p-2.5 text-xs text-amber-950">
              <div className="flex items-center gap-1.5 font-extrabold">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-800" />
                <span>Alerta de axiomas del Dilema del Prisionero</span>
              </div>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] font-medium">
                {pdDiag.violations.map((v, idx) => (
                  <li key={idx}>{v}</li>
                ))}
              </ul>
            </div>
          )}

          {/* 3 Sliders vinculados de proporciones iniciales (suman 100%) */}
          <div className="space-y-2 border-t border-slate-200 pt-2.5">
            <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <span>Proporciones Iniciales</span>
              <span className="text-slate-700">Suma = 100%</span>
            </div>

            <SliderRow
              label={scenario.strategies.C.shortName}
              symbol="x_C"
              value={Math.round(pdInitial.xC * 100)}
              displayValue={`${(pdInitial.xC * 100).toFixed(0)}%`}
              min={0}
              max={100}
              step={1}
              color={scenario.strategies.C.color}
              disabled={initialPopLocked}
              lockReason="Reinicia para cambiar proporciones iniciales"
              onChange={(pct) => onChangePDInitial('xC', pct / 100)}
            />
            <SliderRow
              label={scenario.strategies.D.shortName}
              symbol="x_D"
              value={Math.round(pdInitial.xD * 100)}
              displayValue={`${(pdInitial.xD * 100).toFixed(0)}%`}
              min={0}
              max={100}
              step={1}
              color={scenario.strategies.D.color}
              disabled={initialPopLocked}
              lockReason="Reinicia para cambiar proporciones iniciales"
              onChange={(pct) => onChangePDInitial('xD', pct / 100)}
            />
            <SliderRow
              label={scenario.strategies.TFT.shortName}
              symbol="x_TFT"
              value={Math.round(pdInitial.xTFT * 100)}
              displayValue={`${(pdInitial.xTFT * 100).toFixed(0)}%`}
              min={0}
              max={100}
              step={1}
              color={scenario.strategies.TFT.color}
              disabled={initialPopLocked}
              lockReason="Reinicia para cambiar proporciones iniciales"
              onChange={(pct) => onChangePDInitial('xTFT', pct / 100)}
            />
          </div>
        </div>
      )}

      {/* 6. Botones de Inyección de Mutación (+5%) */}
      <div className="border-t-2 border-slate-200 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            Inyección de Mutación (+5%)
          </span>
          {isChallenge && (
            <span className="text-[10px] font-bold text-slate-500">Bloqueado en Reto</span>
          )}
        </div>

        {motor === 'hawk_dove' ? (
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
            {['A', 'B'].map((k) => {
              const st = scenario.strategies[k];
              return (
                <button
                  key={k}
                  type="button"
                  disabled={isChallenge}
                  onClick={() => onInjectMutation(k)}
                  className="editorial-btn flex items-center justify-between rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-slate-900 hover:bg-amber-50"
                >
                  <span className="flex items-center gap-1.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full border border-slate-900"
                      style={{ backgroundColor: st.color }}
                    />
                    <span>Inyectar +5% {st.shortName}</span>
                  </span>
                  <span>{st.badge}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-1.5">
            {[
              { strat: 'C', stateKey: 'xC' },
              { strat: 'D', stateKey: 'xD' },
              { strat: 'TFT', stateKey: 'xTFT' },
            ].map(({ strat, stateKey }) => {
              const st = scenario.strategies[strat];
              return (
                <button
                  key={strat}
                  type="button"
                  disabled={isChallenge}
                  onClick={() => onInjectMutation(stateKey, strat)}
                  className="editorial-btn flex items-center justify-between rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-slate-900 hover:bg-amber-50"
                >
                  <span className="flex items-center gap-1.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full border border-slate-900"
                      style={{ backgroundColor: st.color }}
                    />
                    <span>Inyectar +5% {st.shortName}</span>
                  </span>
                  <span>{st.badge}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}

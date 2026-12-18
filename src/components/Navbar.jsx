import React from 'react';
import { Award, FlaskConical, Volume2, VolumeX } from 'lucide-react';
import { CHALLENGES } from '../data/challenges';

// ============================================================================
// BARRA SUPERIOR: SELECTOR DE MODO (LABORATORIO VS. RETO) Y CONTROL DE AUDIO
// ============================================================================

export default function Navbar({
  appMode,
  onChangeMode,
  completedChallenges,
  muted,
  onToggleMute,
}) {
  return (
    <header className="border-b-2 border-slate-800 bg-[#FFFDF8] shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Marca / Título Editorial */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-slate-900 bg-amber-300 text-lg shadow-editorial-sm">
            ⚖️
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight text-slate-950 sm:text-lg">
              La Evolución del Equilibrio
            </h1>
            <p className="text-xs font-medium text-slate-600">
              Simulador Visual e Interactivo de Teoría de Juegos Evolutiva (EEE)
            </p>
          </div>
        </div>

        {/* Selector Principal de Modos + Audio */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border-2 border-slate-900 bg-[#F3ECE0] p-1">
            <button
              type="button"
              onClick={() => onChangeMode('sandbox')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                appMode === 'sandbox'
                  ? 'border border-slate-900 bg-amber-300 text-slate-950 shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <FlaskConical className="h-4 w-4" />
              Modo Laboratorio (Sandbox)
            </button>

            <button
              type="button"
              onClick={() => onChangeMode('challenge')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                appMode === 'challenge'
                  ? 'border border-slate-900 bg-emerald-300 text-slate-950 shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <Award className="h-4 w-4" />
              Modo Reto (Políticas Públicas)
              <span className="ml-0.5 rounded-full border border-slate-900 bg-white px-1.5 py-0.2 text-[10px] font-black text-slate-900">
                {completedChallenges.length}/{CHALLENGES.length}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className="editorial-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-800"
            title={muted ? 'Activar efectos de sonido' : 'Silenciar efectos de sonido'}
          >
            {muted ? (
              <>
                <VolumeX className="h-4 w-4 text-slate-500" />
                <span className="hidden sm:inline">Silenciado</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-amber-600" />
                <span className="hidden sm:inline">Sonido</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

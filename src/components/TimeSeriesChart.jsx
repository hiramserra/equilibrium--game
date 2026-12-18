import React, { useState } from 'react';

// ============================================================================
// GRÁFICA DE EVOLUCIÓN TEMPORAL (SVG NATIVO RESPONSIVO)
// Eje X = Generaciones, Eje Y = 0% a 100%, con línea punteada de p* o x_TFT*
// ============================================================================

export default function TimeSeriesChart({
  motor,
  scenario,
  history,
  hdDiag,
  pdDiag,
}) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const W = 560;
  const H = 225;
  const padL = 44;
  const padR = 18;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxGen = Math.max(20, history.length > 0 ? history[history.length - 1].gen : 20);
  const xForGen = (g) => padL + (g / maxGen) * plotW;
  const yForVal = (v) => padT + (1 - Math.max(0, Math.min(1, v))) * plotH;

  const stratKeys = motor === 'hawk_dove' ? ['A', 'B'] : ['C', 'D', 'TFT'];

  const buildPath = (key) => {
    if (!history || history.length === 0) return '';
    return history
      .map((pt, i) => {
        const x = xForGen(pt.gen);
        const y = yForVal(pt[key] ?? 0);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  };

  // Línea horizontal punteada teórica: p* en Motor 1 o x_TFT* (biestable) en Motor 2
  let thresholdLine = null;
  if (motor === 'hawk_dove' && hdDiag) {
    thresholdLine = {
      val: hdDiag.pStar,
      color: '#991B1B',
      label: hdDiag.isPureA
        ? 'EEE puro p* = 100%'
        : `EEE teórico p* = ${(hdDiag.pStar * 100).toFixed(1)}%`,
    };
  } else if (motor === 'iterated_pd' && pdDiag?.isBistable && pdDiag.xTFTStar !== null) {
    thresholdLine = {
      val: pdDiag.xTFTStar,
      color: '#312E81',
      label: `Umbral crítico x* TFT = ${(pdDiag.xTFTStar * 100).toFixed(1)}%`,
    };
  }

  const activePoint =
    hoverIdx !== null && history[hoverIdx]
      ? history[hoverIdx]
      : history[history.length - 1] || null;

  const handleMouseMove = (e) => {
    if (!history || history.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clampedX = Math.max(padL, Math.min(W - padR, relX));
    const approxGen = ((clampedX - padL) / plotW) * maxGen;
    let bestI = 0;
    let bestDiff = Infinity;
    history.forEach((pt, idx) => {
      const d = Math.abs(pt.gen - approxGen);
      if (d < bestDiff) {
        bestDiff = d;
        bestI = idx;
      }
    });
    setHoverIdx(bestI);
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const xTickCount = 5;
  const xTicks = Array.from({ length: xTickCount + 1 }, (_, i) =>
    Math.round((maxGen / xTickCount) * i)
  );

  return (
    <div className="editorial-card flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-800 bg-[#F5EFE2] px-4 py-2.5">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
            Serie Temporal
          </span>
          <h3 className="text-sm font-extrabold text-slate-900">
            Evolución de la Población (0% – 100%)
          </h3>
        </div>

        {/* Leyenda viva */}
        {activePoint && (
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="rounded border border-slate-800 bg-amber-200 px-1.5 py-0.5 text-[11px] text-slate-900">
              Gen {activePoint.gen}
            </span>
            {stratKeys.map((k) => {
              const st = scenario.strategies[k];
              const pct = ((activePoint[k] ?? 0) * 100).toFixed(1);
              return (
                <span key={k} className="inline-flex items-center gap-1 text-slate-800">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full border border-slate-900"
                    style={{ backgroundColor: st.color }}
                  />
                  <span>{st.shortName}:</span>
                  <strong className="text-slate-950">{pct}%</strong>
                </span>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-3">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none overflow-visible"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Fondo del área de trazado */}
          <rect
            x={padL}
            y={padT}
            width={plotW}
            height={plotH}
            fill="#FCF9F2"
            stroke="#CBD5E1"
            strokeWidth="1"
            rx="4"
          />

          {/* Líneas guía horizontales */}
          {yTicks.map((yt) => {
            const y = yForVal(yt);
            return (
              <g key={yt}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                />
                <text
                  x={padL - 7}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fontWeight="700"
                  fill="#64748B"
                >
                  {Math.round(yt * 100)}%
                </text>
              </g>
            );
          })}

          {/* Ticks de Generaciones en eje X */}
          {xTicks.map((xt, idx) => {
            const x = xForGen(xt);
            return (
              <g key={`${xt}-${idx}`}>
                <line
                  x1={x}
                  y1={padT + plotH}
                  x2={x}
                  y2={padT + plotH + 4}
                  stroke="#64748B"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={H - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#64748B"
                >
                  {xt}
                </text>
              </g>
            );
          })}

          <text
            x={padL + plotW / 2}
            y={H + 3}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="#94A3B8"
          >
            Generaciones
          </text>

          {/* Línea horizontal punteada de EEE teórico (p*) o Umbral Crítico (x_TFT*) */}
          {thresholdLine && (
            <g>
              <line
                x1={padL}
                y1={yForVal(thresholdLine.val)}
                x2={W - padR}
                y2={yForVal(thresholdLine.val)}
                stroke={thresholdLine.color}
                strokeWidth="1.8"
                strokeDasharray="6 4"
              />
              <rect
                x={W - padR - 176}
                y={Math.max(padT + 2, yForVal(thresholdLine.val) - 17)}
                width="172"
                height="15"
                rx="4"
                fill="#FFFDF8"
                stroke={thresholdLine.color}
                strokeWidth="1"
              />
              <text
                x={W - padR - 90}
                y={Math.max(padT + 12.5, yForVal(thresholdLine.val) - 6.5)}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="800"
                fill={thresholdLine.color}
              >
                {thresholdLine.label}
              </text>
            </g>
          )}

          {/* Marcadores verticales de eventos/mutaciones */}
          {history.map((pt, idx) =>
            pt.mutantEvent ? (
              <line
                key={`mut-${idx}`}
                x1={xForGen(pt.gen)}
                y1={padT}
                x2={xForGen(pt.gen)}
                y2={padT + plotH}
                stroke="#F59E0B"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
            ) : null
          )}

          {/* Curvas por estrategia */}
          {stratKeys.map((k) => {
            const st = scenario.strategies[k];
            const d = buildPath(k);
            const lastPt = history[history.length - 1];
            return (
              <g key={k}>
                <path
                  d={d}
                  fill="none"
                  stroke={st.color}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {lastPt && (
                  <circle
                    cx={xForGen(lastPt.gen)}
                    cy={yForVal(lastPt[k] ?? 0)}
                    r="4.2"
                    fill={st.color}
                    stroke="#1E293B"
                    strokeWidth="1.6"
                  />
                )}
              </g>
            );
          })}

          {/* Cursor interactivo al pasar el mouse */}
          {hoverIdx !== null && history[hoverIdx] && (
            <line
              x1={xForGen(history[hoverIdx].gen)}
              y1={padT}
              x2={xForGen(history[hoverIdx].gen)}
              y2={padT + plotH}
              stroke="#1E293B"
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />
          )}
        </svg>
      </div>
    </div>
  );
}

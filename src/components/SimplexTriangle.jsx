import React from 'react';

// ============================================================================
// DIAGRAMA TERNARIO / TRIÁNGULO SIMPLEX 2D EN SVG (EXCLUSIVO MOTOR 2)
// Dibuja la trayectoria baricéntrica (x_C, x_D, x_TFT) en tiempo real.
// ============================================================================

export default function SimplexTriangle({ scenario, history, pdState, pdDiag }) {
  const W = 320;
  const H = 265;

  // Vértices del triángulo equilátero:
  // Arriba: Tit-for-Tat (TFT)
  // Abajo-Izquierda: Siempre Cooperar (C)
  // Abajo-Derecha: Siempre Traicionar (D)
  const vTFT = { x: 160, y: 34 };
  const vC = { x: 42, y: 226 };
  const vD = { x: 278, y: 226 };

  const project = (xC, xD, xTFT) => ({
    x: xC * vC.x + xD * vD.x + xTFT * vTFT.x,
    y: xC * vC.y + xD * vD.y + xTFT * vTFT.y,
  });

  const trailPoints = (history || []).map((pt) =>
    project(pt.C ?? 0, pt.D ?? 0, pt.TFT ?? 0)
  );

  const trailPath = trailPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const currentPt = project(pdState.xC, pdState.xD, pdState.xTFT);
  const startPt = trailPoints[0] || currentPt;

  // Líneas de retícula baricéntrica al 25%, 50%, 75%
  const gridLevels = [0.25, 0.5, 0.75];

  // Punto del umbral crítico sobre la arista D <-> TFT (donde xC = 0)
  const threshPt =
    pdDiag?.isBistable && pdDiag.xTFTStar !== null
      ? project(0, 1 - pdDiag.xTFTStar, pdDiag.xTFTStar)
      : null;

  const sC = scenario.strategies.C;
  const sD = scenario.strategies.D;
  const sT = scenario.strategies.TFT;

  return (
    <div className="editorial-card flex flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b-2 border-slate-800 bg-[#F5EFE2] px-4 py-2.5">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-800">
            Espacio de Fases 2D
          </span>
          <h3 className="text-sm font-extrabold text-slate-900">
            Triángulo Simplex (Estela Evolutiva)
          </h3>
        </div>
        <span className="rounded-md border border-slate-800 bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700">
          xC + xD + xTFT = 100%
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-[330px] select-none">
          {/* Polígono base del Simplex */}
          <polygon
            points={`${vTFT.x},${vTFT.y} ${vC.x},${vC.y} ${vD.x},${vD.y}`}
            fill="#FCF9F2"
            stroke="#1E293B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Retícula interna baricéntrica */}
          {gridLevels.map((lvl) => {
            // xTFT constante
            const p1 = project(1 - lvl, 0, lvl);
            const p2 = project(0, 1 - lvl, lvl);
            // xC constante
            const p3 = project(lvl, 1 - lvl, 0);
            const p4 = project(lvl, 0, 1 - lvl);
            // xD constante
            const p5 = project(1 - lvl, lvl, 0);
            const p6 = project(0, lvl, 1 - lvl);
            return (
              <g key={lvl} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3">
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} />
                <line x1={p3.x} y1={p3.y} x2={p4.x} y2={p4.y} />
                <line x1={p5.x} y1={p5.y} x2={p6.x} y2={p6.y} />
              </g>
            );
          })}

          {/* Marca del umbral crítico biestable x_TFT* sobre la arista D-TFT */}
          {threshPt && (
            <g>
              <circle
                cx={threshPt.x}
                cy={threshPt.y}
                r="4.5"
                fill="#FFFDF8"
                stroke="#4F46E5"
                strokeWidth="2"
              />
              <text
                x={threshPt.x + 9}
                y={threshPt.y + 3}
                fontSize="9.5"
                fontWeight="800"
                fill="#312E81"
              >
                x* ({(pdDiag.xTFTStar * 100).toFixed(0)}%)
              </text>
            </g>
          )}

          {/* Estela / trayectoria histórica */}
          {trailPoints.length > 1 && (
            <path
              d={trailPath}
              fill="none"
              stroke="#4F46E5"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.85"
            />
          )}

          {/* Punto de partida t=0 */}
          <circle
            cx={startPt.x}
            cy={startPt.y}
            r="4"
            fill="#FFFDF8"
            stroke="#475569"
            strokeWidth="1.8"
          />

          {/* Punto actual pulsante */}
          <circle
            cx={currentPt.x}
            cy={currentPt.y}
            r="9"
            fill="rgba(245, 158, 11, 0.28)"
          />
          <circle
            cx={currentPt.x}
            cy={currentPt.y}
            r="5.2"
            fill="#F59E0B"
            stroke="#1E293B"
            strokeWidth="2"
          />

          {/* Etiquetas y nodos de los 3 vértices */}
          {/* Vértice Superior: TFT */}
          <circle cx={vTFT.x} cy={vTFT.y} r="6" fill={sT.color} stroke="#1E293B" strokeWidth="2" />
          <text
            x={vTFT.x}
            y={vTFT.y - 12}
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill="#312E81"
          >
            {sT.badge} {sT.shortName} ({(pdState.xTFT * 100).toFixed(0)}%)
          </text>

          {/* Vértice Inferior Izquierdo: Cooperar */}
          <circle cx={vC.x} cy={vC.y} r="6" fill={sC.color} stroke="#1E293B" strokeWidth="2" />
          <text
            x={vC.x - 6}
            y={vC.y + 20}
            textAnchor="start"
            fontSize="10.5"
            fontWeight="800"
            fill="#065F46"
          >
            {sC.badge} {sC.shortName} ({(pdState.xC * 100).toFixed(0)}%)
          </text>

          {/* Vértice Inferior Derecho: Traicionar */}
          <circle cx={vD.x} cy={vD.y} r="6" fill={sD.color} stroke="#1E293B" strokeWidth="2" />
          <text
            x={vD.x + 6}
            y={vD.y + 20}
            textAnchor="end"
            fontSize="10.5"
            fontWeight="800"
            fill="#991B1B"
          >
            {sD.badge} {sD.shortName} ({(pdState.xD * 100).toFixed(0)}%)
          </text>
        </svg>
      </div>
    </div>
  );
}

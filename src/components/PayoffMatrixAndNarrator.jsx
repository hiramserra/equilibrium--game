import React from 'react';
import { MessageSquareQuote } from 'lucide-react';
import { formatNum } from '../engine/replicator';

// ============================================================================
// MATRIZ DE PAGOS DINÁMICA (2×2 o 3×3) + NARRADOR EN VIVO + DIAGNÓSTICO EEE
// ============================================================================

export default function PayoffMatrixAndNarrator({
  motor,
  scenario,
  hdDiag,
  pdDiag,
  pdParams,
  narration,
  selectedPair,
  onSelectPair,
}) {
  const stratKeys = motor === 'hawk_dove' ? ['A', 'B'] : ['C', 'D', 'TFT'];

  const getCellPayoff = (rowKey, colKey) => {
    if (motor === 'hawk_dove' && hdDiag) {
      const cell = hdDiag.matrix[`${rowKey}${colKey}`];
      return { rowVal: cell.row, colVal: cell.col };
    }
    if (motor === 'iterated_pd' && pdDiag) {
      const rowVal = pdDiag.matrix[rowKey][colKey];
      const colVal = pdDiag.matrix[colKey][rowKey];
      return { rowVal, colVal };
    }
    return { rowVal: 0, colVal: 0 };
  };

  return (
    <div className="editorial-card flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-800 bg-[#F5EFE2] px-4 py-2.5">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
            Reglas y Diagnóstico Teórico
          </span>
          <h3 className="text-sm font-extrabold text-slate-900">
            Matriz de Pagos Dinámica{' '}
            {motor === 'iterated_pd' ? `(Promedio por ronda en m=${pdParams.m})` : '(Pago por encuentro)'}
          </h3>
        </div>

        {/* Insignia resumen de Equilibrio Evolutivamente Estable (EEE) */}
        {motor === 'hawk_dove' && hdDiag && (
          <span className="rounded-lg border border-slate-800 bg-amber-200 px-2.5 py-1 text-xs font-extrabold text-slate-950">
            {hdDiag.isPureA
              ? `EEE Puro: 100% ${scenario.strategies.A.shortName}`
              : `EEE Mixto: ${(hdDiag.pStar * 100).toFixed(1)}% ${scenario.strategies.A.shortName} / ${(hdDiag.dovesStar * 100).toFixed(1)}% ${scenario.strategies.B.shortName}`}
          </span>
        )}
        {motor === 'iterated_pd' && pdDiag && (
          <span
            className={`rounded-lg border border-slate-800 px-2.5 py-1 text-xs font-extrabold ${
              pdDiag.isBistable
                ? 'bg-indigo-100 text-indigo-950'
                : 'bg-red-100 text-red-950'
            }`}
          >
            {pdDiag.isBistable
              ? `Biestable · Umbral x* TFT = ${
                  pdDiag.xTFTStar !== null ? (pdDiag.xTFTStar * 100).toFixed(1) + '%' : '—'
                }`
              : `Único EEE Global: 100% ${scenario.strategies.D.shortName}`}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        {/* Tabla de Pagos Interactiva (clic en celda envía ese duelo a la Cámara 1 vs. 1) */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center text-xs">
            <thead>
              <tr>
                <th className="rounded-tl-lg border border-slate-800 bg-slate-100 px-2 py-2 text-[11px] font-extrabold text-slate-600">
                  Jugador \ Rival
                </th>
                {stratKeys.map((colK) => {
                  const st = scenario.strategies[colK];
                  return (
                    <th
                      key={colK}
                      className="border border-slate-800 bg-[#FAF6EE] px-2 py-2 font-extrabold text-slate-900"
                    >
                      <span className="mr-1">{st.badge}</span>
                      {st.shortName}
                    </th>
                  );
                })}
                <th className="border border-slate-800 bg-amber-100/80 px-2 py-2 text-[11px] font-extrabold text-slate-800">
                  Pago Esperado (u)
                </th>
              </tr>
            </thead>
            <tbody>
              {stratKeys.map((rowK) => {
                const rowSt = scenario.strategies[rowK];
                const expectedU =
                  motor === 'hawk_dove'
                    ? rowK === 'A'
                      ? hdDiag?.uA
                      : hdDiag?.uB
                    : rowK === 'C'
                    ? pdDiag?.uC
                    : rowK === 'D'
                    ? pdDiag?.uD
                    : pdDiag?.uTFT;
                const avgU = motor === 'hawk_dove' ? hdDiag?.uAvg : pdDiag?.uAvg;
                const isAboveAvg =
                  typeof expectedU === 'number' &&
                  typeof avgU === 'number' &&
                  expectedU > avgU + 0.01;

                return (
                  <tr key={rowK}>
                    <td className="border border-slate-800 bg-[#FAF6EE] px-2.5 py-2 text-left font-extrabold text-slate-900">
                      <span
                        className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full border border-slate-900"
                        style={{ backgroundColor: rowSt.color }}
                      />
                      {rowSt.shortName}
                    </td>

                    {stratKeys.map((colK) => {
                      const { rowVal, colVal } = getCellPayoff(rowK, colK);
                      const isSelected =
                        selectedPair?.left === rowK && selectedPair?.right === colK;
                      return (
                        <td
                          key={colK}
                          onClick={() =>
                            onSelectPair && onSelectPair({ left: rowK, right: colK })
                          }
                          title="Haz clic para inspeccionar este enfrentamiento en la Cámara de Duelo"
                          className={`cursor-pointer border border-slate-800 px-2 py-2 transition ${
                            isSelected
                              ? 'bg-amber-200 ring-2 ring-inset ring-slate-900'
                              : 'bg-white hover:bg-amber-50'
                          }`}
                        >
                          <span className="font-extrabold text-slate-950">
                            {formatNum(rowVal)}
                          </span>
                          <span className="mx-1 text-slate-400">/</span>
                          <span className="font-semibold text-slate-500">
                            {formatNum(colVal)}
                          </span>
                        </td>
                      );
                    })}

                    <td
                      className={`border border-slate-800 px-2 py-2 font-extrabold ${
                        isAboveAvg
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-slate-50 text-slate-800'
                      }`}
                    >
                      {formatNum(expectedU)}
                      {isAboveAvg ? ' ▲' : ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
            <span>Formato de celda: Pago Fila / Pago Columna (clic para ver en Cámara 1 vs. 1)</span>
            <span className="font-bold text-slate-700">
              Promedio poblacional ū ={' '}
              {formatNum(motor === 'hawk_dove' ? hdDiag?.uAvg : pdDiag?.uAvg)}
            </span>
          </div>
        </div>

        {/* Narrador en Vivo (2 líneas en español natural) */}
        <div className="rounded-xl border-2 border-slate-800 bg-[#FAF6EE] p-3">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
            <MessageSquareQuote className="h-4 w-4 text-amber-700" />
            Narrador Evolutivo en Vivo
          </div>
          <p className="text-xs font-semibold leading-relaxed text-slate-900">
            {narration.line1}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">
            {narration.line2}
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MOTOR MATEMÁTICO PURO — ECUACIÓN DEL REPLICADOR (FUENTE EXACTA DE VERDAD)
// Desacoplado 100% de la interfaz de usuario.
// ============================================================================

export const DT_HAWK_DOVE = 0.03;
export const DT_ITERATED_PD = 0.04;
export const SUBSTEPS_PER_GEN = 10;
export const TOTAL_AGENTS = 50;

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

// ----------------------------------------------------------------------------
// MOTOR 1: HALCÓN VS. PALOMA (2 ESTRATEGIAS)
// p = proporción de Estrategia A (Halcón), (1 - p) = Estrategia B (Paloma)
// ----------------------------------------------------------------------------

export function getHawkDovePayoffs(p, V, C) {
  const q = 1 - p;
  const uA = p * ((V - C) / 2) + q * V;
  const uB = q * (V / 2);
  const uAvg = p * uA + q * uB;
  return { uA, uB, uAvg };
}

export function stepHawkDove(p, V, C, dt = DT_HAWK_DOVE) {
  const { uA, uB, uAvg } = getHawkDovePayoffs(p, V, C);
  const pNext = clamp(p + dt * p * (uA - uAvg), 0, 1);
  return { p: pNext, uA, uB, uAvg };
}

export function advanceHawkDoveGeneration(
  p,
  V,
  C,
  substeps = SUBSTEPS_PER_GEN,
  dt = DT_HAWK_DOVE
) {
  let currP = clamp(p, 0, 1);
  for (let i = 0; i < substeps; i++) {
    currP = stepHawkDove(currP, V, C, dt).p;
  }
  const { uA, uB, uAvg } = getHawkDovePayoffs(currP, V, C);
  return { p: currP, uA, uB, uAvg };
}

export function getHawkDoveDiagnosis(V, C, p) {
  const matrix = {
    AA: { row: (V - C) / 2, col: (V - C) / 2 },
    AB: { row: V, col: 0 },
    BA: { row: 0, col: V },
    BB: { row: V / 2, col: V / 2 },
  };
  const { uA, uB, uAvg } = getHawkDovePayoffs(p, V, C);
  const isPureA = V >= C;
  const pStar = isPureA ? 1 : clamp(V / C, 0, 1);

  return {
    matrix,
    uA,
    uB,
    uAvg,
    isPureA,
    pStar,
    dovesStar: 1 - pStar,
  };
}

export function injectMutationHawkDove(p, targetStrategy, delta = 0.05) {
  if (targetStrategy === 'A') {
    return clamp(p + delta, 0, 1);
  }
  return clamp(p - delta, 0, 1);
}

// ----------------------------------------------------------------------------
// MOTOR 2: DILEMA DEL PRISIONERO ITERADO (3 ESTRATEGIAS)
// Estado: { xC, xD, xTFT } con xC + xD + xTFT = 1
// Parámetros: { T, R, P, S, m }
// ----------------------------------------------------------------------------

export function getIteratedPDPayoffMatrix({ T, R, P, S, m }) {
  const rounds = Math.max(1, Math.round(m));
  const dVsTft = (T + (rounds - 1) * P) / rounds;
  const tftVsD = (S + (rounds - 1) * P) / rounds;

  return {
    C: { C: R, D: S, TFT: R },
    D: { C: T, D: P, TFT: dVsTft },
    TFT: { C: R, D: tftVsD, TFT: R },
  };
}

export function getIteratedPDPayoffs(state, params) {
  const { xC, xD, xTFT } = state;
  const { T, R, P, S, m } = params;
  const rounds = Math.max(1, Math.round(m));

  const uC = xC * R + xD * S + xTFT * R;
  const uD = xC * T + xD * P + xTFT * ((T + (rounds - 1) * P) / rounds);
  const uTFT = xC * R + xD * ((S + (rounds - 1) * P) / rounds) + xTFT * R;
  const uAvg = xC * uC + xD * uD + xTFT * uTFT;

  return { uC, uD, uTFT, uAvg };
}

export function normalizePDState(xC, xD, xTFT) {
  const c = Math.max(0, xC);
  const d = Math.max(0, xD);
  const t = Math.max(0, xTFT);
  const total = c + d + t;
  if (total <= 1e-12) {
    return { xC: 1 / 3, xD: 1 / 3, xTFT: 1 / 3 };
  }
  return {
    xC: c / total,
    xD: d / total,
    xTFT: t / total,
  };
}

export function stepIteratedPD(state, params, dt = DT_ITERATED_PD) {
  const { xC, xD, xTFT } = state;
  const { uC, uD, uTFT, uAvg } = getIteratedPDPayoffs(state, params);

  const nextC = Math.max(0, xC + dt * xC * (uC - uAvg));
  const nextD = Math.max(0, xD + dt * xD * (uD - uAvg));
  const nextTFT = Math.max(0, xTFT + dt * xTFT * (uTFT - uAvg));

  const normalized = normalizePDState(nextC, nextD, nextTFT);
  return {
    ...normalized,
    uC,
    uD,
    uTFT,
    uAvg,
  };
}

export function advanceIteratedPDGeneration(
  state,
  params,
  substeps = SUBSTEPS_PER_GEN,
  dt = DT_ITERATED_PD
) {
  let curr = normalizePDState(state.xC, state.xD, state.xTFT);
  for (let i = 0; i < substeps; i++) {
    const res = stepIteratedPD(curr, params, dt);
    curr = { xC: res.xC, xD: res.xD, xTFT: res.xTFT };
  }
  const payoffs = getIteratedPDPayoffs(curr, params);
  return {
    ...curr,
    ...payoffs,
  };
}

export function getIteratedPDDiagnosis(params, state) {
  const { T, R, P, S, m } = params;
  const rounds = Math.max(1, Math.round(m));
  const matrix = getIteratedPDPayoffMatrix(params);
  const { uC, uD, uTFT, uAvg } = getIteratedPDPayoffs(state, params);

  const violations = [];
  if (!(T > R)) violations.push('Se rompió T > R (traicionar ya no tienta más que cooperar).');
  if (!(R > P)) violations.push('Se rompió R > P (la cooperación mutua no supera al castigo mutuo).');
  if (!(P > S)) violations.push('Se rompió P > S (el castigo mutuo no supera al pago del ingenuo).');
  const orderValid = T > R && R > P && P > S;

  const noAlternationValid = 2 * R > T + S;
  if (!noAlternationValid) {
    violations.push('Se rompió 2R > T + S (turnarse para explotar daría más que cooperar siempre).');
  }

  const mCrit = R > P ? (T - P) / (R - P) : Infinity;
  const isBistable = R > P && rounds > mCrit;

  let xTFTStar = null;
  if (isBistable) {
    const denom = rounds * (R - P) - T + 2 * P - S;
    if (Math.abs(denom) > 1e-9) {
      const rawStar = (P - S) / denom;
      xTFTStar = clamp(rawStar, 0, 1);
    }
  }

  return {
    matrix,
    uC,
    uD,
    uTFT,
    uAvg,
    orderValid,
    noAlternationValid,
    isStrictPD: orderValid && noAlternationValid,
    violations,
    mCrit,
    isBistable,
    xTFTStar,
  };
}

// Resta proporcional a las otras dos estrategias para mantener xC + xD + xTFT = 1
export function injectMutationPD(state, targetKey, delta = 0.05) {
  const keys = ['xC', 'xD', 'xTFT'];
  const others = keys.filter((k) => k !== targetKey);
  const otherSum = state[others[0]] + state[others[1]];
  const actualDelta = Math.min(delta, otherSum);

  if (actualDelta <= 1e-9 || otherSum <= 1e-9) {
    return {
      xC: targetKey === 'xC' ? 1 : 0,
      xD: targetKey === 'xD' ? 1 : 0,
      xTFT: targetKey === 'xTFT' ? 1 : 0,
    };
  }

  const next = {
    [targetKey]: state[targetKey] + actualDelta,
    [others[0]]: Math.max(0, state[others[0]] - actualDelta * (state[others[0]] / otherSum)),
    [others[1]]: Math.max(0, state[others[1]] - actualDelta * (state[others[1]] / otherSum)),
  };

  return normalizePDState(next.xC, next.xD, next.xTFT);
}

// Ajuste vinculado de 3 sliders para que siempre sumen 100% (1.0)
export function adjustLinkedPDProportions(state, changedKey, rawNewVal) {
  const newVal = clamp(rawNewVal, 0, 1);
  const remaining = 1 - newVal;
  const keys = ['xC', 'xD', 'xTFT'];
  const others = keys.filter((k) => k !== changedKey);
  const otherSum = state[others[0]] + state[others[1]];

  const next = { [changedKey]: newVal };
  if (otherSum <= 1e-9) {
    next[others[0]] = remaining / 2;
    next[others[1]] = remaining / 2;
  } else {
    next[others[0]] = remaining * (state[others[0]] / otherSum);
    next[others[1]] = remaining * (state[others[1]] / otherSum);
  }
  return normalizePDState(next.xC, next.xD, next.xTFT);
}

// ----------------------------------------------------------------------------
// ASIGNACIÓN EXACTA DE 50 AGENTES EN LA ARENA VIVA
// Garantiza conteos fieles a Math.round(prop * 50) y suma exacta = 50
// ----------------------------------------------------------------------------

export function allocateHawkDoveAgents(p, total = TOTAL_AGENTS) {
  const countA = clamp(Math.round(p * total), 0, total);
  const countB = total - countA;
  return { A: countA, B: countB };
}

export function allocatePDAgents(state, total = TOTAL_AGENTS) {
  const entries = [
    { key: 'C', exact: clamp(state.xC, 0, 1) * total },
    { key: 'D', exact: clamp(state.xD, 0, 1) * total },
    { key: 'TFT', exact: clamp(state.xTFT, 0, 1) * total },
  ];

  let sumFloored = 0;
  const items = entries.map((e) => {
    const floored = Math.floor(e.exact + 1e-9);
    sumFloored += floored;
    return {
      key: e.key,
      count: floored,
      remainder: e.exact - floored,
    };
  });

  let leftover = total - sumFloored;
  items.sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < items.length && leftover > 0; i++) {
    items[i].count += 1;
    leftover -= 1;
  }

  const result = { C: 0, D: 0, TFT: 0 };
  items.forEach((it) => {
    result[it.key] = it.count;
  });
  return result;
}

// ----------------------------------------------------------------------------
// SIMULADOR DE DUELO 1 VS. 1 (PARA LA CÁMARA DE DUELO Y PAREJAS EN ARENA)
// ----------------------------------------------------------------------------

export function simulateHawkDove1v1(leftStrat, rightStrat, { V, C }) {
  if (leftStrat === 'A' && rightStrat === 'A') {
    const pay = (V - C) / 2;
    return {
      outcome: 'clash',
      leftPayoff: pay,
      rightPayoff: pay,
      headline: '¡Choque frontal por el recurso!',
      detail: `Ambos pelean por V=${V} y sufren el costo C=${C}. Cada uno obtiene (${V} - ${C}) / 2 = ${formatNum(pay)}.`,
    };
  }
  if (leftStrat === 'A' && rightStrat === 'B') {
    return {
      outcome: 'left_wins',
      leftPayoff: V,
      rightPayoff: 0,
      headline: 'Intimidación sin pelea',
      detail: `El jugador izquierdo acapara todo el recurso (+${V}) mientras el derecho cede pacíficamente (0) para evitar daños.`,
    };
  }
  if (leftStrat === 'B' && rightStrat === 'A') {
    return {
      outcome: 'right_wins',
      leftPayoff: 0,
      rightPayoff: V,
      headline: 'Retirada prudente ante agresión',
      detail: `El jugador izquierdo cede (0) y el jugador derecho captura la totalidad del recurso (+${V}).`,
    };
  }
  const half = V / 2;
  return {
    outcome: 'share',
    leftPayoff: half,
    rightPayoff: half,
    headline: 'Reparto pacífico y equitativo',
    detail: `Ambos cooperan sin conflicto y dividen el recurso a la mitad (+${formatNum(half)} cada uno).`,
  };
}

export function simulateIteratedPD1v1(leftStrat, rightStrat, { T, R, P, S, m }) {
  const roundsCount = Math.max(1, Math.round(m));
  const rounds = [];
  let leftCum = 0;
  let rightCum = 0;
  let prevLeftMove = 'COOP';
  let prevRightMove = 'COOP';

  const decideMove = (strat, roundIndex, opponentPrevMove) => {
    if (strat === 'C') return 'COOP';
    if (strat === 'D') return 'DEFECT';
    // Tit-for-Tat: coopera en Ronda 1, luego imita la jugada previa del rival
    return roundIndex === 0 ? 'COOP' : opponentPrevMove;
  };

  for (let r = 0; r < roundsCount; r++) {
    const leftMove = decideMove(leftStrat, r, prevRightMove);
    const rightMove = decideMove(rightStrat, r, prevLeftMove);

    let leftGain = 0;
    let rightGain = 0;
    if (leftMove === 'COOP' && rightMove === 'COOP') {
      leftGain = R;
      rightGain = R;
    } else if (leftMove === 'COOP' && rightMove === 'DEFECT') {
      leftGain = S;
      rightGain = T;
    } else if (leftMove === 'DEFECT' && rightMove === 'COOP') {
      leftGain = T;
      rightGain = S;
    } else {
      leftGain = P;
      rightGain = P;
    }

    leftCum += leftGain;
    rightCum += rightGain;

    rounds.push({
      round: r + 1,
      leftMove,
      rightMove,
      leftGain,
      rightGain,
      leftCum,
      rightCum,
      leftRetaliated: leftStrat === 'TFT' && r > 0 && leftMove === 'DEFECT',
      rightRetaliated: rightStrat === 'TFT' && r > 0 && rightMove === 'DEFECT',
    });

    prevLeftMove = leftMove;
    prevRightMove = rightMove;
  }

  return {
    rounds,
    leftTotal: leftCum,
    rightTotal: rightCum,
    leftAvg: leftCum / roundsCount,
    rightAvg: rightCum / roundsCount,
  };
}

export function formatNum(n, decimals = 2) {
  if (typeof n !== 'number' || Number.isNaN(n)) return '0';
  if (Number.isInteger(n)) return String(n);
  const fixed = n.toFixed(decimals);
  return fixed.replace(/\.?0+$/, '');
}

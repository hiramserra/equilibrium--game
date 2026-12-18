import { formatNum } from '../engine/replicator';

// ============================================================================
// ESCENARIOS NARRATIVOS Y GENERADOR DEL NARRADOR EN VIVO (100% ESPAÑOL)
// ============================================================================

export const HAWK_DOVE_SCENARIOS = [
  {
    id: 'biologia',
    title: 'Biología (Clásico)',
    resourceLabel: 'Territorio / Alimento',
    conflictLabel: 'Lesión física en pelea',
    strategies: {
      A: {
        key: 'A',
        name: 'Halcón',
        shortName: 'Halcón',
        color: '#EF4444',
        fillLight: '#FECACA',
        stroke: '#991B1B',
        badge: '⚡',
        motif: 'hawk',
        desc: 'Ataca siempre hasta que el rival huye o estalla una pelea costosa.',
      },
      B: {
        key: 'B',
        name: 'Paloma',
        shortName: 'Paloma',
        color: '#0EA5E9',
        fillLight: '#BAE6FD',
        stroke: '#075985',
        badge: '🕊️',
        motif: 'dove',
        desc: 'Comparte pacíficamente con sus pares y se retira sin pelear ante agresores.',
      },
    },
  },
  {
    id: 'economia',
    title: 'Economía Industrial',
    resourceLabel: 'Rentas del mercado',
    conflictLabel: 'Destrucción de márgenes',
    strategies: {
      A: {
        key: 'A',
        name: 'Guerra de Precios',
        shortName: 'Guerra Precios',
        color: '#EF4444',
        fillLight: '#FECACA',
        stroke: '#991B1B',
        badge: '📉',
        motif: 'hawk',
        desc: 'Recorta precios agresivamente para expulsar competidores aunque hunda la industria.',
      },
      B: {
        key: 'B',
        name: 'Cooperación de Mercado',
        shortName: 'Coop. Mercado',
        color: '#0EA5E9',
        fillLight: '#BAE6FD',
        stroke: '#075985',
        badge: '⚖️',
        motif: 'dove',
        desc: 'Mantiene precios estables y cede cuota antes que entrar en pérdidas destructivas.',
      },
    },
  },
  {
    id: 'politica',
    title: 'Ciencia Política',
    resourceLabel: 'Poder / Capital electoral',
    conflictLabel: 'Crisis de gobernabilidad',
    strategies: {
      A: {
        key: 'A',
        name: 'Partido Polarizador',
        shortName: 'Polarizador',
        color: '#EF4444',
        fillLight: '#FECACA',
        stroke: '#991B1B',
        badge: '🔥',
        motif: 'hawk',
        desc: 'Escala la confrontación total para dominar la agenda pública.',
      },
      B: {
        key: 'B',
        name: 'Partido Moderado',
        shortName: 'Moderado',
        color: '#0EA5E9',
        fillLight: '#BAE6FD',
        stroke: '#075985',
        badge: '🏛️',
        motif: 'dove',
        desc: 'Busca acuerdos institucionales y evita choques que paralicen al Estado.',
      },
    },
  },
  {
    id: 'instituciones',
    title: 'Instituciones',
    resourceLabel: 'Renta pública / Contratos',
    conflictLabel: 'Sanción penal y litigio',
    strategies: {
      A: {
        key: 'A',
        name: 'Corrupción / Evasión',
        shortName: 'Corrupción',
        color: '#EF4444',
        fillLight: '#FECACA',
        stroke: '#991B1B',
        badge: '💼',
        motif: 'hawk',
        desc: 'Captura rentas ilegales desplazando a actores honestos, arriesgando sanciones.',
      },
      B: {
        key: 'B',
        name: 'Cumplimiento Normativo',
        shortName: 'Cumplimiento',
        color: '#0EA5E9',
        fillLight: '#BAE6FD',
        stroke: '#075985',
        badge: '🛡️',
        motif: 'dove',
        desc: 'Respeta las reglas institucionales y reparte beneficios de forma transparente.',
      },
    },
  },
];

export const ITERATED_PD_SCENARIOS = [
  {
    id: 'clasico',
    title: 'Clásico (Teoría de Juegos)',
    strategies: {
      C: {
        key: 'C',
        name: 'Siempre Cooperar',
        shortName: 'Cooperar (C)',
        color: '#10B981',
        fillLight: '#A7F3D0',
        stroke: '#065F46',
        badge: '💚',
        motif: 'coop',
        desc: 'Confía incondicionalmente en todas las rondas, incluso si lo traicionan.',
      },
      D: {
        key: 'D',
        name: 'Siempre Traicionar',
        shortName: 'Traicionar (D)',
        color: '#DC2626',
        fillLight: '#FECACA',
        stroke: '#7F1D1D',
        badge: '🗡️',
        motif: 'defect',
        desc: 'Explota a los cooperadores buscando siempre la ganancia inmediata.',
      },
      TFT: {
        key: 'TFT',
        name: 'Tit-for-Tat (Ojo por Ojo)',
        shortName: 'Tit-for-Tat',
        color: '#4F46E5',
        fillLight: '#C7D2FE',
        stroke: '#312E81',
        badge: '🪞',
        motif: 'tft',
        desc: 'Inicia cooperando y luego replica exactamente la jugada previa del oponente.',
      },
    },
  },
  {
    id: 'comercio',
    title: 'Comercio Internacional',
    strategies: {
      C: {
        key: 'C',
        name: 'Libre Comercio Incondicional',
        shortName: 'Libre Comercio',
        color: '#10B981',
        fillLight: '#A7F3D0',
        stroke: '#065F46',
        badge: '🌐',
        motif: 'coop',
        desc: 'Mantiene aranceles cero sin importar si el socio levanta barreras.',
      },
      D: {
        key: 'D',
        name: 'Proteccionismo',
        shortName: 'Proteccionismo',
        color: '#DC2626',
        fillLight: '#FECACA',
        stroke: '#7F1D1D',
        badge: '🚧',
        motif: 'defect',
        desc: 'Impone aranceles unilaterales para extraer ventaja comercial a corto plazo.',
      },
      TFT: {
        key: 'TFT',
        name: 'Reciprocidad Comercial',
        shortName: 'Reciprocidad',
        color: '#4F46E5',
        fillLight: '#C7D2FE',
        stroke: '#312E81',
        badge: '⚖️',
        motif: 'tft',
        desc: 'Abre fronteras al inicio, pero responde arancel por arancel ante abusos.',
      },
    },
  },
  {
    id: 'fiscalidad',
    title: 'Fiscalidad y Bienes Públicos',
    strategies: {
      C: {
        key: 'C',
        name: 'Contribuyente Incondicional',
        shortName: 'Contribuyente',
        color: '#10B981',
        fillLight: '#A7F3D0',
        stroke: '#065F46',
        badge: '🏦',
        motif: 'coop',
        desc: 'Paga sus impuestos siempre aunque otros parasiten el bien público.',
      },
      D: {
        key: 'D',
        name: 'Evasor Fiscal',
        shortName: 'Evasor Fiscal',
        color: '#DC2626',
        fillLight: '#FECACA',
        stroke: '#7F1D1D',
        badge: '🕵️',
        motif: 'defect',
        desc: 'Disfruta los bienes públicos sin aportar, explotando a los cumplidores.',
      },
      TFT: {
        key: 'TFT',
        name: 'Cumplidor Condicional',
        shortName: 'Condicional',
        color: '#4F46E5',
        fillLight: '#C7D2FE',
        stroke: '#312E81',
        badge: '🔍',
        motif: 'tft',
        desc: 'Coopera cuando percibe reciprocidad cívica y cierra el grifo ante oportunistas.',
      },
    },
  },
  {
    id: 'coaliciones',
    title: 'Coaliciones Políticas',
    strategies: {
      C: {
        key: 'C',
        name: 'Aliado Leal',
        shortName: 'Aliado Leal',
        color: '#10B981',
        fillLight: '#A7F3D0',
        stroke: '#065F46',
        badge: '🤝',
        motif: 'coop',
        desc: 'Vota siempre con el pacto aunque sus socios incumplan compromisos.',
      },
      D: {
        key: 'D',
        name: 'Oportunista',
        shortName: 'Oportunista',
        color: '#DC2626',
        fillLight: '#FECACA',
        stroke: '#7F1D1D',
        badge: '🎭',
        motif: 'defect',
        desc: 'Rompe acuerdos legislativos cada vez que obtiene rédito unilateral.',
      },
      TFT: {
        key: 'TFT',
        name: 'Coalición Recíproca',
        shortName: 'Recíproca',
        color: '#4F46E5',
        fillLight: '#C7D2FE',
        stroke: '#312E81',
        badge: '🧭',
        motif: 'tft',
        desc: 'Honra los acuerdos desde el día uno, pero castiga de inmediato cualquier traición.',
      },
    },
  },
];

// Genera una narración viva de 2 líneas claras en español natural
export function generateLiveNarration({
  motor,
  scenario,
  generation,
  hdParams,
  hdState,
  hdDiag,
  pdParams,
  pdState,
  pdDiag,
}) {
  if (motor === 'hawk_dove') {
    const nameA = scenario.strategies.A.name;
    const nameB = scenario.strategies.B.name;
    const pctA = (hdState.p * 100).toFixed(1);
    const pctB = ((1 - hdState.p) * 100).toFixed(1);
    const starPct = (hdDiag.pStar * 100).toFixed(1);

    let line1 = '';
    if (hdDiag.isPureA) {
      line1 = `Como el valor del recurso (V=${hdParams.V}) supera o iguala el costo del conflicto (C=${hdParams.C}), pelear siempre resulta rentable: ${nameA} es un EEE puro (100%).`;
    } else {
      line1 = `Con costo de pelea alto (C=${hdParams.C} > V=${hdParams.V}), ningún extremo puede dominar solo: el equilibrio teórico mixto se ubica en p* = V/C = ${starPct}% ${nameA}.`;
    }

    let line2 = '';
    const diff = hdDiag.uA - hdDiag.uB;
    if (hdState.p <= 0.001 || hdState.p >= 0.999) {
      line2 = `Gen ${generation}: Población monomórfica (${pctA}% ${nameA}). Sin mutantes de la otra estrategia, la selección natural no tiene variación sobre la cual actuar.`;
    } else if (Math.abs(diff) < 0.05) {
      line2 = `Gen ${generation}: ¡Equilibrio alcanzado! ${nameA} (${pctA}%) y ${nameB} (${pctB}%) obtienen casi el mismo pago esperado (${formatNum(hdDiag.uA)} vs ${formatNum(hdDiag.uB)}).`;
    } else if (diff > 0) {
      line2 = `Gen ${generation}: ${nameA} rinde más que ${nameB} (${formatNum(hdDiag.uA)} > ${formatNum(hdDiag.uB)}) porque aún hay suficientes pacíficos a quienes intimidar; su proporción crece (${pctA}%).`;
    } else {
      line2 = `Gen ${generation}: Hay demasiados choques destructivos entre ${nameA}; hoy ${nameB} obtiene mejor pago (${formatNum(hdDiag.uB)} > ${formatNum(hdDiag.uA)}) y recupera terreno (${pctB}%).`;
    }

    return { line1, line2 };
  }

  // Motor 2: Dilema del Prisionero Iterado
  const sC = scenario.strategies.C.name;
  const sD = scenario.strategies.D.name;
  const sT = scenario.strategies.TFT.name;
  const pctC = (pdState.xC * 100).toFixed(1);
  const pctD = (pdState.xD * 100).toFixed(1);
  const pctT = (pdState.xTFT * 100).toFixed(1);

  let line1 = '';
  if (!pdDiag.isStrictPD) {
    line1 = `Atención: los pagos actuales alteran los axiomas clásicos del Dilema del Prisionero, modificando los incentivos teóricos de cooperación y traición.`;
  } else if (!pdDiag.isBistable) {
    line1 = `Horizonte corto (m=${pdParams.m} ≤ ${formatNum(pdDiag.mCrit)}): la sombra del futuro es insuficiente para amortizar la traición inicial y ${sD} es el único EEE global.`;
  } else {
    const threshPct = pdDiag.xTFTStar !== null ? (pdDiag.xTFTStar * 100).toFixed(1) : '—';
    line1 = `Sistema biestable (m=${pdParams.m} rondas): si ${sT} supera el umbral crítico x* = ${threshPct}% (sin exceso de ingenuos), la reciprocidad derrota a ${sD}.`;
  }

  let line2 = '';
  const maxU = Math.max(pdDiag.uC, pdDiag.uD, pdDiag.uTFT);
  if (pdState.xD >= 0.995) {
    line2 = `Gen ${generation}: ${sD} domina al 100% (pago mutuo P=${pdParams.P}). Prueba subir las rondas m e inyectar mutantes de ${sT} para observar si logran cooperar.`;
  } else if (pdState.xC > 0.35 && pdState.xD > 0.02 && pdDiag.uD > pdDiag.uTFT) {
    line2 = `Gen ${generation}: ¡Trampa de los ingenuos activa! ${sD} (${pctD}%) se alimenta de ${sC} (${pctC}%) ganando ${formatNum(pdDiag.uD)} por ronda y arrastrando a ${sT} (${pctT}%).`;
  } else if (Math.abs(maxU - pdDiag.uTFT) < 1e-6 && pdDiag.uTFT > pdDiag.uD + 0.02) {
    line2 = `Gen ${generation}: La reciprocidad triunfa: ${sT} lidera en pago promedio (${formatNum(pdDiag.uTFT)}) protegiéndose de ${sD} y expandiéndose hasta ${pctT}%.`;
  } else if (Math.abs(maxU - pdDiag.uD) < 1e-6 && pdDiag.uD > pdDiag.uTFT + 0.02) {
    line2 = `Gen ${generation}: ${sD} obtiene el mayor pago esperado (${formatNum(pdDiag.uD)}) y avanza (${pctD}%), mientras los cooperadores retroceden.`;
  } else {
    line2 = `Gen ${generation}: Convivencia cooperativa entre ${sT} (${pctT}%) y ${sC} (${pctC}%) con pago cercano a R=${pdParams.R}, manteniendo a ${sD} en ${pctD}%.`;
  }

  return { line1, line2 };
}

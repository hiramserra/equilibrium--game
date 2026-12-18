// ============================================================================
// MODO RETO — DISEÑADOR DE POLÍTICAS PÚBLICAS (5 NIVELES PROGRESIVOS)
// Persistencia 100% local en localStorage (costo $0, sin backend)
// ============================================================================

const STORAGE_KEY = 'eee_simulador_retos_completados_v1';

export const MIN_CHALLENGE_GENERATIONS = 50;

export function loadCompletedChallenges() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCompletedChallenge(levelId) {
  try {
    const current = loadCompletedChallenges();
    if (!current.includes(levelId)) {
      const updated = [...current, levelId];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    }
    return current;
  } catch {
    return [levelId];
  }
}

export function clearCompletedChallenges() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignorar en modo privado restringido
  }
}

export const CHALLENGES = [
  {
    id: 1,
    motor: 'hawk_dove',
    scenarioId: 'instituciones',
    title: 'Nivel 1 — Pacificar el conflicto',
    subtitle: 'Halcón vs. Paloma · Diseño de sanciones',
    brief:
      'El 80% de los actores opera con estrategias agresivas (V = 6). Solo puedes ajustar el Costo del conflicto (C: multas y sanciones) para estabilizar la sociedad con al menos 60% de Palomas.',
    policyHint: 'Pista teórica: en equilibrio mixto p* = V / C. ¿Qué valor de C deja a los Halcones en 40% o menos?',
    initialHD: { V: 6, C: 8, p0: 0.8 },
    editableParams: ['C'],
    lockDuringRun: false,
    allowManualMutations: false,
    bounds: {
      C: { min: 1, max: 30, step: 1 },
    },
    goalSummary: 'Lograr ≥ 60% Palomas tras al menos 50 generaciones',
    evaluate: ({ generation, hdState }) => {
      const doves = 1 - hdState.p;
      const metNow = doves >= 0.5999; // tolerancia numérica para C=15 exacto (60.0%)
      return {
        ready: generation >= MIN_CHALLENGE_GENERATIONS,
        passed: generation >= MIN_CHALLENGE_GENERATIONS && metNow,
        failedEarly: false,
        metricLabel: `Palomas actuales: ${(doves * 100).toFixed(1)}% (Meta: ≥ 60%)`,
        metNow,
        winMessage:
          '¡Política exitosa! Al elevar el costo de confrontación (C ≥ 15), el equilibrio mixto p* = V/C redujo la agresión por debajo del 40%.',
        failMessage:
          'Aún hay demasiados Halcones en la generación 50. Incrementa más el costo C (sanciones) para volver incosteables los choques.',
      };
    },
  },
  {
    id: 2,
    motor: 'hawk_dove',
    scenarioId: 'biologia',
    title: 'Nivel 2 — Resistir invasión mutante',
    subtitle: 'Halcón vs. Paloma · Resiliencia evolutiva',
    brief:
      'La población inicia 100% Palomas. En la generación 10 surgirá automáticamente una invasión mutante de +5% Halcones. Calibra V y C ANTES de iniciar para que los Halcones nunca superen el 25%.',
    policyHint: 'Recuerda: una vez que inicies la corrida, V y C quedarán fijos para poner a prueba tu diseño institucional.',
    initialHD: { V: 8, C: 12, p0: 0.0 },
    editableParams: ['V', 'C'],
    lockDuringRun: true, // Calibrar antes de iniciar
    allowManualMutations: false,
    scheduledEvent: {
      generation: 10,
      type: 'inject_hawk',
      amount: 0.05,
      bannerText: '¡Invasión Mutante! (+5% Halcones en Gen 10)',
    },
    bounds: {
      V: { min: 1, max: 20, step: 1 },
      C: { min: 1, max: 30, step: 1 },
    },
    goalSummary: 'Que los Halcones NUNCA superen el 25% entre Gen 0 y Gen 50',
    evaluate: ({ generation, maxHawkShare }) => {
      const breached = maxHawkShare > 0.2501;
      return {
        ready: generation >= MIN_CHALLENGE_GENERATIONS,
        passed: generation >= MIN_CHALLENGE_GENERATIONS && !breached,
        failedEarly: breached,
        metricLabel: `Pico máximo de Halcones: ${(maxHawkShare * 100).toFixed(1)}% (Límite: ≤ 25%)`,
        metNow: !breached,
        winMessage:
          '¡Invasión contenida! Con V/C ≤ 0.25, los mutantes agresivos chocaron rápido entre sí y quedaron acotados en una minoría estable.',
        failMessage:
          '¡Los Halcones superaron el 25%! Reinicia y calibra una relación V/C menor o igual a 0.25 antes de iniciar.',
      };
    },
  },
  {
    id: 3,
    motor: 'hawk_dove',
    scenarioId: 'economia',
    title: 'Nivel 3 — Destruir el equilibrio mixto',
    subtitle: 'Halcón vs. Paloma · Dominancia pura (EEE 100%)',
    brief:
      'La estrategia agresiva arranca con apenas 10% del mercado. Configura V y C para eliminar cualquier convivencia mixta y llevar a la Estrategia A a un EEE puro (100%).',
    policyHint: '¿Qué condición entre el premio V y el costo C hace que pelear tenga ventaja incluso cuando casi todos pelean?',
    initialHD: { V: 4, C: 10, p0: 0.1 },
    editableParams: ['V', 'C'],
    lockDuringRun: false,
    allowManualMutations: false,
    bounds: {
      V: { min: 1, max: 20, step: 1 },
      C: { min: 1, max: 30, step: 1 },
    },
    goalSummary: 'Alcanzar EEE puro (100% Estrategia A, ≥ 99.5%) en Gen ≥ 50',
    evaluate: ({ generation, hdState }) => {
      const pureReached = hdState.p >= 0.995;
      return {
        ready: generation >= MIN_CHALLENGE_GENERATIONS,
        passed: generation >= MIN_CHALLENGE_GENERATIONS && pureReached,
        failedEarly: false,
        metricLabel: `Dominio Estrategia A: ${(hdState.p * 100).toFixed(1)}% (Meta: 100% EEE puro)`,
        metNow: pureReached,
        winMessage:
          '¡Equilibrio mixto destruido! Cuando V ≥ C, incluso chocar contra otro agresor deja pago no negativo ((V-C)/2 ≥ 0), haciendo de A un EEE puro.',
        failMessage:
          'La población quedó atrapada en un equilibrio mixto porque C sigue siendo mayor que V (o la ventaja es muy lenta). Haz que V ≥ C con margen suficiente.',
      };
    },
  },
  {
    id: 4,
    motor: 'iterated_pd',
    scenarioId: 'comercio',
    title: 'Nivel 4 — La sombra del futuro',
    subtitle: 'Dilema del Prisionero Iterado · Horizonte de interacción',
    brief:
      'Inicias en un mundo hostil: 80% Siempre Traicionar, 20% Tit-for-Tat y 0% Siempre Cooperar (T=5, R=3, P=1, S=0). Solo puedes modificar las rondas por encuentro (m) para que la reciprocidad supere el 90%.',
    policyHint: 'Observa el umbral crítico x* en la gráfica: al alargar m, el umbral baja hasta quedar por debajo del 20% inicial.',
    initialPD: { T: 5, R: 3, P: 1, S: 0, m: 2, xC: 0.0, xD: 0.8, xTFT: 0.2 },
    editableParams: ['m'],
    lockDuringRun: false,
    allowManualMutations: false,
    bounds: {
      m: { min: 1, max: 20, step: 1 },
    },
    goalSummary: 'Lograr que Tit-for-Tat supere el 90% tras 50 generaciones',
    evaluate: ({ generation, pdState }) => {
      const metNow = pdState.xTFT >= 0.9;
      return {
        ready: generation >= MIN_CHALLENGE_GENERATIONS,
        passed: generation >= MIN_CHALLENGE_GENERATIONS && metNow,
        failedEarly: false,
        metricLabel: `Población Recíproca (TFT): ${(pdState.xTFT * 100).toFixed(1)}% (Meta: > 90%)`,
        metNow,
        winMessage:
          '¡La sombra del futuro funcionó! Con m ≥ 5 rondas, el umbral crítico cae a 14.3% (< 20% inicial) y la cooperación recíproca conquista la población.',
        failMessage:
          'Con pocas rondas (m ≤ 4), la traición en la Ronda 1 rinde demasiado y Tit-for-Tat no logra despegar. Aumenta m a 5 o más.',
      };
    },
  },
  {
    id: 5,
    motor: 'iterated_pd',
    scenarioId: 'fiscalidad',
    title: 'Nivel 5 — La trampa de los ingenuos',
    subtitle: 'Dilema del Prisionero Iterado · Reforma institucional',
    brief:
      'Hay 70% de cooperadores incondicionales, 25% Tit-for-Tat y solo 5% de traidores (T=5, R=3, P=1, S=0, m=4). Sin reforma, ese 5% explota a los ingenuos y colapsa la sociedad. Ajusta m, P o T (manteniendo T > R > P > S) para conservar > 85% de cooperación total.',
    policyHint: 'Puedes reducir la tentación T (auditorías), elevar el costo entre oportunistas o ampliar la repetición de encuentros m.',
    initialPD: { T: 5, R: 3, P: 1, S: 0, m: 4, xC: 0.7, xD: 0.05, xTFT: 0.25 },
    editableParams: ['T', 'P', 'm'],
    lockDuringRun: false,
    allowManualMutations: false,
    bounds: {
      T: { min: 3.5, max: 6.0, step: 0.5 },
      P: { min: 0.5, max: 2.5, step: 0.5 },
      m: { min: 1, max: 12, step: 1 },
    },
    goalSummary: 'Mantener (Siempre Cooperar + Tit-for-Tat) > 85% en Gen ≥ 50',
    evaluate: ({ generation, pdState }) => {
      const coopTotal = pdState.xC + pdState.xTFT;
      const metNow = coopTotal > 0.85;
      return {
        ready: generation >= MIN_CHALLENGE_GENERATIONS,
        passed: generation >= MIN_CHALLENGE_GENERATIONS && metNow,
        failedEarly: false,
        metricLabel: `Cooperación total (C + TFT): ${(coopTotal * 100).toFixed(1)}% (Meta: > 85%)`,
        metNow,
        winMessage:
          '¡Sociedad protegida! Tu reforma frenó el festín de los oportunistas sobre los ingenuos antes de que arrastraran a los cooperadores condicionales.',
        failMessage:
          'Los oportunistas explotaron al 70% de ingenuos, crecieron como bola de nieve y destruyeron la cooperación. Reduce T o aumenta las rondas m.',
      };
    },
  },
];

import React, { useEffect, useRef } from 'react';
import {
  TOTAL_AGENTS,
  formatNum,
  simulateHawkDove1v1,
  simulateIteratedPD1v1,
} from '../engine/replicator';

// ============================================================================
// LA ARENA VIVA 2D — 50 AGENTES ANIMADOS A 60 FPS (ESTILO NICKY CASE)
// Ciclo visual por generación: Fase 1 (Encuentro) -> Fase 2 (Duelo) -> Fase 3 (Evolución)
// ============================================================================

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const lerp = (a, b, t) => a + (b - a) * t;

function buildCountsList(countsObj) {
  const list = [];
  Object.entries(countsObj).forEach(([strat, count]) => {
    for (let i = 0; i < count; i++) {
      list.push(strat);
    }
  });
  while (list.length < TOTAL_AGENTS) {
    const fallback = Object.keys(countsObj)[0] || 'A';
    list.push(fallback);
  }
  return list.slice(0, TOTAL_AGENTS);
}

// Dibuja un personaje ("peep") estilo Nicky Case con expresión y gafas/insignia
function drawPeep(ctx, { x, y, radius, stratKey, stratMeta, mood, scale = 1, isMutant = false, time = 0 }) {
  if (!stratMeta) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Halo pulsante si es mutante reciente
  if (isMutant) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 8);
    const haloR = radius + 6 + pulse * 5;
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(250, 204, 21, ${0.28 + pulse * 0.22})`;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#D97706';
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Sombra de piso suave
  ctx.beginPath();
  ctx.ellipse(0, radius + 3, radius * 0.82, 3.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(30, 41, 59, 0.14)';
  ctx.fill();

  // Cuerpo circular principal
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = stratMeta.color;
  ctx.fill();

  // Brillo superior editorial
  ctx.beginPath();
  ctx.arc(-radius * 0.28, -radius * 0.28, radius * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.fill();

  // Contorno tinta
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#1E293B';
  ctx.stroke();

  // Rostro y personalidad por estrategia
  const isAggressive = stratKey === 'A' || stratKey === 'D';
  const isTFT = stratKey === 'TFT';
  const eyeY = -1.5;
  const eyeDX = 4.6;

  if (isTFT) {
    // Gafas redondas icónicas de Tit-for-Tat (memoria y reciprocidad)
    ctx.fillStyle = '#FFFDF8';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.6;

    ctx.beginPath();
    ctx.arc(-eyeDX, eyeY, 4.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(eyeDX, eyeY, 4.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Puente de las gafas
    ctx.beginPath();
    ctx.moveTo(-eyeDX + 4.1, eyeY);
    ctx.lineTo(eyeDX - 4.1, eyeY);
    ctx.stroke();

    // Pupilas atentas
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(-eyeDX + 0.5, eyeY, 1.6, 0, Math.PI * 2);
    ctx.arc(eyeDX + 0.5, eyeY, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Ojos expresivos
    ctx.fillStyle = '#FFFDF8';
    ctx.beginPath();
    ctx.arc(-eyeDX, eyeY, 2.7, 0, Math.PI * 2);
    ctx.arc(eyeDX, eyeY, 2.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(-eyeDX + 0.4, eyeY + 0.2, 1.5, 0, Math.PI * 2);
    ctx.arc(eyeDX + 0.4, eyeY + 0.2, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Cejas si es agresivo/traidor
    if (isAggressive) {
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-eyeDX - 2.8, eyeY - 4.2);
      ctx.lineTo(-eyeDX + 2.2, eyeY - 2.2);
      ctx.moveTo(eyeDX + 2.8, eyeY - 4.2);
      ctx.lineTo(eyeDX - 2.2, eyeY - 2.2);
      ctx.stroke();
    }
  }

  // Boca reactiva al estado del duelo
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (mood === 'hurt' || mood === 'retreat') {
    ctx.arc(0, 6.8, 3.2, Math.PI * 1.15, Math.PI * 1.85);
  } else if (isAggressive) {
    // Sonrisa pícara / mueca agresiva
    ctx.moveTo(-3.5, 5.2);
    ctx.quadraticCurveTo(0, 7.2, 4.2, 3.8);
  } else {
    // Sonrisa cooperativa amable
    ctx.arc(0, 3.6, 3.6, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();

  // Mini medalla / insignia de escenario arriba a la derecha
  ctx.beginPath();
  ctx.arc(radius * 0.74, -radius * 0.72, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF8';
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#1E293B';
  ctx.stroke();

  ctx.font = '9px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stratMeta.badge || '•', radius * 0.74, -radius * 0.7);

  // Etiqueta temporal "¡Mutante!"
  if (isMutant) {
    ctx.font = 'bold 9.5px system-ui, sans-serif';
    const tagW = 54;
    const tagH = 14;
    const tagY = -radius - 15;
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-tagW / 2, tagY - tagH / 2, tagW, tagH, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.fillText('¡Mutante!', 0, tagY + 0.5);
  }

  ctx.restore();
}

export default function ArenaCanvas({
  motor,
  scenario,
  generation,
  counts,
  phaseState,
  hdParams,
  pdParams,
  mutationSignal,
  invasionBanner,
  onFeaturedPairChange,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const sizeRef = useRef({ width: 680, height: 430 });

  // Estado mutable interno para animación continua a 60 FPS sin re-renderizar React
  const agentsRef = useRef([]);
  const cycleRef = useRef({
    cycleId: -1,
    pairs: [],
    highlightedPairs: [],
    conversions: [],
  });
  const lastMutationIdRef = useRef(null);

  // Mantener referencias frescas a props dentro del loop requestAnimationFrame
  const latestPropsRef = useRef({
    motor,
    scenario,
    generation,
    counts,
    phaseState,
    hdParams,
    pdParams,
  });
  latestPropsRef.current = {
    motor,
    scenario,
    generation,
    counts,
    phaseState,
    hdParams,
    pdParams,
  };

  // Inicializar o sincronizar los 50 agentes cuando está en reposo (idle) o cambia motor/reset
  useEffect(() => {
    const { width, height } = sizeRef.current;
    const padX = 48;
    const padY = 54;
    const targetList = buildCountsList(counts);

    if (agentsRef.current.length !== TOTAL_AGENTS) {
      agentsRef.current = targetList.map((strat, idx) => {
        const col = idx % 10;
        const row = Math.floor(idx / 10);
        const cellW = (width - padX * 2) / 10;
        const cellH = (height - padY * 2) / 5;
        const x = padX + cellW * (col + 0.5) + (Math.random() - 0.5) * 14;
        const y = padY + cellH * (row + 0.5) + (Math.random() - 0.5) * 14;
        return {
          id: idx,
          strategy: strat,
          x,
          y,
          homeX: x,
          homeY: y,
          startX: x,
          startY: y,
          targetX: x,
          targetY: y,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          seed: Math.random() * Math.PI * 2,
          mutantUntil: 0,
        };
      });
      return;
    }

    // Si no estamos en medio de una transición de Fase 3, sincronizar conteos exactos
    if (phaseState.phase === 'idle') {
      const currentCounts = {};
      agentsRef.current.forEach((a) => {
        currentCounts[a.strategy] = (currentCounts[a.strategy] || 0) + 1;
      });

      const validKeys = Object.keys(counts);
      const hasInvalidKey = agentsRef.current.some((a) => !validKeys.includes(a.strategy));

      if (hasInvalidKey) {
        // Cambio de motor: reasignar estrategias limpiamente
        targetList.forEach((s, idx) => {
          agentsRef.current[idx].strategy = s;
          agentsRef.current[idx].mutantUntil = 0;
        });
      } else {
        // Ajustar solo la diferencia exacta (útil en Reiniciar o Inyectar Mutación)
        const deficit = [];
        const surplus = [];
        validKeys.forEach((k) => {
          const cur = currentCounts[k] || 0;
          const tar = counts[k] || 0;
          if (tar > cur) {
            for (let i = 0; i < tar - cur; i++) deficit.push(k);
          } else if (cur > tar) {
            for (let i = 0; i < cur - tar; i++) surplus.push(k);
          }
        });

        let dIdx = 0;
        if (deficit.length > 0) {
          for (let i = agentsRef.current.length - 1; i >= 0 && dIdx < deficit.length; i--) {
            const ag = agentsRef.current[i];
            const sPos = surplus.indexOf(ag.strategy);
            if (sPos !== -1) {
              surplus.splice(sPos, 1);
              ag.strategy = deficit[dIdx++];
            }
          }
        }
      }
    }
  }, [counts, motor, phaseState.phase]);

  // Marcar visualmente los agentes mutantes cuando el usuario inyecta +5% o hay invasión
  useEffect(() => {
    if (!mutationSignal || mutationSignal.id === lastMutationIdRef.current) return;
    lastMutationIdRef.current = mutationSignal.id;

    const { strategyKey, count = 3 } = mutationSignal;
    const now = performance.now();
    const candidates = agentsRef.current.filter((a) => a.strategy === strategyKey);
    // Marcar los últimos `count` agentes de esa estrategia con halo "¡Mutante!"
    const chosen = candidates.slice(-Math.max(1, count));
    chosen.forEach((ag) => {
      ag.mutantUntil = now + 6500;
    });
  }, [mutationSignal]);

  // Configurar emparejamientos, duelos destacados y conversiones al iniciar cada ciclo generacional
  useEffect(() => {
    if (phaseState.phase === 'idle') return;
    if (cycleRef.current.cycleId === phaseState.cycleId) return;

    const { width, height } = sizeRef.current;
    const agents = agentsRef.current;

    // Completar cualquier conversión pendiente del ciclo previo (ej. en velocidad Rápida)
    if (cycleRef.current.conversions?.length) {
      cycleRef.current.conversions.forEach((conv) => {
        if (!conv.applied && agents[conv.loserId]) {
          agents[conv.loserId].strategy = conv.toStrat;
          conv.applied = true;
        }
      });
    }

    // Reconciliar conteos exactos con `counts` actual al arrancar el nuevo ciclo
    const activeCounts = latestPropsRef.current.counts;
    if (activeCounts && agents.length === TOTAL_AGENTS) {
      const curCounts = {};
      agents.forEach((a) => {
        curCounts[a.strategy] = (curCounts[a.strategy] || 0) + 1;
      });
      const validKeys = Object.keys(activeCounts);
      const deficit = [];
      const surplus = [];
      validKeys.forEach((k) => {
        const cur = curCounts[k] || 0;
        const tar = activeCounts[k] || 0;
        if (tar > cur) {
          for (let i = 0; i < tar - cur; i++) deficit.push(k);
        } else if (cur > tar) {
          for (let i = 0; i < cur - tar; i++) surplus.push(k);
        }
      });
      let dIdx = 0;
      for (let i = agents.length - 1; i >= 0 && dIdx < deficit.length; i--) {
        const sPos = surplus.indexOf(agents[i].strategy);
        if (sPos !== -1) {
          surplus.splice(sPos, 1);
          agents[i].strategy = deficit[dIdx++];
        }
      }
    }

    cycleRef.current.cycleId = phaseState.cycleId;

    // 1. Mezclar índices aleatoriamente para formar 25 parejas en una cuadrícula 5x5 holgada
    const indices = Array.from({ length: TOTAL_AGENTS }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    const padX = 58;
    const padY = 58;
    const usableW = Math.max(320, width - padX * 2);
    const usableH = Math.max(260, height - padY * 2);
    const cols = 5;
    const rows = 5;
    const cellW = usableW / cols;
    const cellH = usableH / rows;

    const pairs = [];
    for (let p = 0; p < 25; p++) {
      const idxL = indices[p * 2];
      const idxR = indices[p * 2 + 1];
      const c = p % cols;
      const r = Math.floor(p / cols);
      const jitterX = ((p * 17) % 9) - 4;
      const jitterY = ((p * 23) % 9) - 4;
      const centerX = padX + cellW * (c + 0.5) + jitterX;
      const centerY = padY + cellH * (r + 0.5) + jitterY;
      const sep = Math.min(20, cellW * 0.21);

      const agL = agents[idxL];
      const agR = agents[idxR];
      agL.startX = agL.x;
      agL.startY = agL.y;
      agL.targetX = centerX - sep;
      agL.targetY = centerY;

      agR.startX = agR.x;
      agR.startY = agR.y;
      agR.targetX = centerX + sep;
      agR.targetY = centerY;

      pairs.push({
        pairIndex: p,
        leftId: idxL,
        rightId: idxR,
        centerX,
        centerY,
        col: c,
        row: r,
      });
    }

    // 2. Seleccionar 7 parejas bien distribuidas espacialmente para micro-animaciones y pagos flotantes
    const preferredSlots = [0, 2, 4, 6, 8, 12, 16, 18, 21, 23];
    const highlightedPairs = [];
    // Priorizar parejas con estrategias distintas para riqueza didáctica
    const mixedSlots = preferredSlots.filter((s) => {
      const pr = pairs[s];
      return pr && agents[pr.leftId].strategy !== agents[pr.rightId].strategy;
    });
    const sameSlots = preferredSlots.filter((s) => !mixedSlots.includes(s));
    const orderedSlots = [...mixedSlots, ...sameSlots].slice(0, 7);

    orderedSlots.forEach((slotIdx) => {
      const pr = pairs[slotIdx];
      if (!pr) return;
      const stratL = agents[pr.leftId].strategy;
      const stratR = agents[pr.rightId].strategy;

      if (motor === 'hawk_dove') {
        const res = simulateHawkDove1v1(stratL, stratR, hdParams);
        highlightedPairs.push({
          ...pr,
          stratL,
          stratR,
          kind: 'hd',
          outcome: res.outcome,
          leftPayoff: res.leftPayoff,
          rightPayoff: res.rightPayoff,
        });
      } else {
        const res = simulateIteratedPD1v1(stratL, stratR, pdParams);
        const iconFor = (s, opp) => {
          if (s === 'C') return '🤝';
          if (s === 'D') return '🗡️';
          return opp === 'D' && pdParams.m > 1 ? '🪞' : '🤝';
        };
        highlightedPairs.push({
          ...pr,
          stratL,
          stratR,
          kind: 'pd',
          leftIcon: iconFor(stratL, stratR),
          rightIcon: iconFor(stratR, stratL),
          leftPayoff: res.leftAvg,
          rightPayoff: res.rightAvg,
        });
      }
    });

    // Notificar un duelo destacado real a la Cámara de Duelo (si está en modo Automático)
    if (highlightedPairs.length > 0 && onFeaturedPairChange) {
      const feat = highlightedPairs[0];
      onFeaturedPairChange({ left: feat.stratL, right: feat.stratR });
    }

    // 3. Pre-calcular conversiones exactas para Fase 3 (quién pierde agentes y quién convierte)
    const conversions = [];
    if (phaseState.nextCounts) {
      const curByStrat = {};
      agents.forEach((a, idx) => {
        if (!curByStrat[a.strategy]) curByStrat[a.strategy] = [];
        curByStrat[a.strategy].push(idx);
      });

      const losingIds = [];
      const gainingStrats = [];
      Object.keys(phaseState.nextCounts).forEach((k) => {
        const curList = curByStrat[k] || [];
        const targetCount = phaseState.nextCounts[k] || 0;
        if (curList.length > targetCount) {
          const diff = curList.length - targetCount;
          // Preferir no eliminar mutantes recién marcados salvo que sea inevitable
          const sorted = [...curList].sort((i1, i2) => agents[i1].mutantUntil - agents[i2].mutantUntil);
          losingIds.push(...sorted.slice(0, diff));
        } else if (targetCount > curList.length) {
          const diff = targetCount - curList.length;
          for (let d = 0; d < diff; d++) gainingStrats.push(k);
        }
      });

      losingIds.forEach((loserId, i) => {
        const newStrat = gainingStrats[i];
        if (!newStrat) return;
        const loser = agents[loserId];
        // Buscar el agente ganador más cercano de `newStrat` para emitir la onda expansiva
        const winners = curByStrat[newStrat] || [];
        let bestWinnerId = winners[0] ?? loserId;
        let bestDist = Infinity;
        winners.forEach((wId) => {
          const w = agents[wId];
          const dx = w.targetX - loser.targetX;
          const dy = w.targetY - loser.targetY;
          const d2 = dx * dx + dy * dy;
          if (d2 < bestDist) {
            bestDist = d2;
            bestWinnerId = wId;
          }
        });

        conversions.push({
          loserId,
          winnerId: bestWinnerId,
          fromStrat: loser.strategy,
          toStrat: newStrat,
          applied: false,
        });
      });
    }

    cycleRef.current.pairs = pairs;
    cycleRef.current.highlightedPairs = highlightedPairs;
    cycleRef.current.conversions = conversions;
  }, [phaseState.cycleId, phaseState.phase, phaseState.nextCounts, motor, hdParams, pdParams, onFeaturedPairChange]);

  // Observador de tamaño responsivo y nitidez HiDPI
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(410, Math.floor(rect.height));
      sizeRef.current = { width: w, height: h };
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  // Loop principal de renderizado a 60 FPS con limpieza estricta al desmontar
  useEffect(() => {
    let rafId = null;

    const render = (nowMs) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const { width, height } = sizeRef.current;
      const dpr = window.devicePixelRatio || 1;
      const timeSec = nowMs / 1000;

      const { scenario: curScenario, phaseState: pState } = latestPropsRef.current;
      const agents = agentsRef.current;
      const { pairs, highlightedPairs, conversions } = cycleRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Fondo cálido tipo cuaderno interactivo
      ctx.fillStyle = '#FCF9F2';
      ctx.fillRect(0, 0, width, height);

      // Retícula sutil de laboratorio
      ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
      for (let gx = 24; gx < width; gx += 28) {
        for (let gy = 24; gy < height; gy += 28) {
          ctx.fillRect(gx, gy, 1.5, 1.5);
        }
      }

      const phase = pState.phase;
      const prog = pState.progress || 0;

      // Actualizar posiciones según la fase activa
      if (phase === 'idle') {
        const margin = 32;
        agents.forEach((ag) => {
          ag.x += ag.vx;
          ag.y += ag.vy;
          if (ag.x < margin || ag.x > width - margin) ag.vx *= -1;
          if (ag.y < margin + 10 || ag.y > height - margin) ag.vy *= -1;
          ag.x = Math.max(margin, Math.min(width - margin, ag.x));
          ag.y = Math.max(margin + 10, Math.min(height - margin, ag.y));
        });
      } else if (phase === 'phase1') {
        const t = easeInOutCubic(prog);
        agents.forEach((ag) => {
          ag.x = lerp(ag.startX, ag.targetX, t);
          ag.y = lerp(ag.startY, ag.targetY, t);
        });
      } else if (phase === 'phase2' || phase === 'phase3') {
        agents.forEach((ag) => {
          ag.x = ag.targetX;
          ag.y = ag.targetY;
        });
      }

      // CAPA 1: Líneas punteadas de emparejamiento en Fase 1 y Fase 2
      if ((phase === 'phase1' && prog > 0.35) || phase === 'phase2') {
        const lineAlpha = phase === 'phase1' ? (prog - 0.35) / 0.65 : 0.85;
        ctx.save();
        ctx.strokeStyle = `rgba(71, 85, 105, ${0.45 * lineAlpha})`;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        pairs.forEach((pr) => {
          const aL = agents[pr.leftId];
          const aR = agents[pr.rightId];
          if (!aL || !aR) return;
          ctx.beginPath();
          ctx.moveTo(aL.x, aL.y);
          ctx.lineTo(aR.x, aR.y);
          ctx.stroke();
        });
        ctx.restore();
      }

      // CAPA 2: Ondas expansivas de conversión en Fase 3
      const scaleByAgent = {};
      const moodByAgent = {};

      if (phase === 'phase3') {
        conversions.forEach((conv) => {
          const winner = agents[conv.winnerId];
          const loser = agents[conv.loserId];
          if (!winner || !loser) return;
          const winMeta = curScenario.strategies[conv.toStrat];
          const waveColor = winMeta ? winMeta.color : '#4F46E5';

          // Onda expansiva desde el ganador
          const waveRadius = 14 + prog * 54;
          const waveAlpha = Math.max(0, 1 - prog);
          ctx.save();
          ctx.beginPath();
          ctx.arc(winner.x, winner.y, waveRadius, 0, Math.PI * 2);
          ctx.strokeStyle = waveColor;
          ctx.globalAlpha = waveAlpha * 0.75;
          ctx.lineWidth = 3;
          ctx.stroke();

          // Haz conector de conversión hacia el agente perdedor
          if (winner.id !== loser.id) {
            const beamX = lerp(winner.x, loser.x, Math.min(1, prog * 1.35));
            const beamY = lerp(winner.y, loser.y, Math.min(1, prog * 1.35));
            ctx.beginPath();
            ctx.moveTo(winner.x, winner.y);
            ctx.lineTo(beamX, beamY);
            ctx.strokeStyle = waveColor;
            ctx.globalAlpha = waveAlpha * 0.6;
            ctx.lineWidth = 2.4;
            ctx.setLineDash([5, 3]);
            ctx.stroke();
          }
          ctx.restore();

          // Encogimiento del perdedor y rebote al convertirse a mitad de Fase 3
          if (prog < 0.52) {
            scaleByAgent[conv.loserId] = Math.max(0.25, 1 - (prog / 0.52) * 0.75);
            moodByAgent[conv.loserId] = 'hurt';
          } else {
            if (!conv.applied) {
              loser.strategy = conv.toStrat;
              conv.applied = true;
            }
            const tPop = (prog - 0.52) / 0.48;
            scaleByAgent[conv.loserId] =
              tPop < 0.6 ? lerp(0.25, 1.22, tPop / 0.6) : lerp(1.22, 1.0, (tPop - 0.6) / 0.4);
          }
        });
      }

      // Micro-movimientos durante el duelo en Fase 2
      const offsetByAgent = {};
      if (phase === 'phase2') {
        const bump = Math.sin(prog * Math.PI);
        highlightedPairs.forEach((hp) => {
          if (hp.kind === 'hd') {
            if (hp.outcome === 'clash') {
              const shake = Math.sin(prog * Math.PI * 10) * 3.2;
              offsetByAgent[hp.leftId] = { dx: 4 * bump + shake, dy: 0 };
              offsetByAgent[hp.rightId] = { dx: -4 * bump - shake, dy: 0 };
              moodByAgent[hp.leftId] = 'hurt';
              moodByAgent[hp.rightId] = 'hurt';
            } else if (hp.outcome === 'left_wins') {
              offsetByAgent[hp.leftId] = { dx: 7 * bump, dy: 0 };
              offsetByAgent[hp.rightId] = { dx: 7 * bump, dy: 0 };
              moodByAgent[hp.rightId] = 'retreat';
            } else if (hp.outcome === 'right_wins') {
              offsetByAgent[hp.leftId] = { dx: -7 * bump, dy: 0 };
              offsetByAgent[hp.rightId] = { dx: -7 * bump, dy: 0 };
              moodByAgent[hp.leftId] = 'retreat';
            } else {
              offsetByAgent[hp.leftId] = { dx: 3 * bump, dy: 0 };
              offsetByAgent[hp.rightId] = { dx: -3 * bump, dy: 0 };
            }
          } else {
            offsetByAgent[hp.leftId] = { dx: 3 * bump, dy: 0 };
            offsetByAgent[hp.rightId] = { dx: -3 * bump, dy: 0 };
          }
        });
      }

      // CAPA 3: Dibujar los 50 agentes
      agents.forEach((ag) => {
        const stratMeta = curScenario.strategies[ag.strategy];
        const bob = Math.sin(timeSec * 3.1 + ag.seed) * 1.4;
        const off = offsetByAgent[ag.id] || { dx: 0, dy: 0 };
        const sc = scaleByAgent[ag.id] ?? 1;
        const isMutant = ag.mutantUntil > nowMs;

        drawPeep(ctx, {
          x: ag.x + off.dx,
          y: ag.y + bob + off.dy,
          radius: 13.5,
          stratKey: ag.strategy,
          stratMeta,
          mood: moodByAgent[ag.id] || 'normal',
          scale: sc,
          isMutant,
          time: timeSec,
        });
      });

      // CAPA 4: Íconos de duelo y pagos flotantes en Fase 2 sobre las parejas destacadas
      if (phase === 'phase2') {
        const floatY = prog * 22;
        const alpha = prog < 0.15 ? prog / 0.15 : prog > 0.82 ? (1 - prog) / 0.18 : 1;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const drawFloatingPill = (px, py, text, isNegative, isZero) => {
          ctx.font = 'bold 11px system-ui, sans-serif';
          const metrics = ctx.measureText(text);
          const pw = Math.max(26, metrics.width + 10);
          const ph = 17;
          ctx.fillStyle = isNegative ? '#FEE2E2' : isZero ? '#F1F5F9' : '#DCFCE7';
          ctx.strokeStyle = isNegative ? '#991B1B' : isZero ? '#475569' : '#166534';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(px - pw / 2, py - ph / 2, pw, ph, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isNegative ? '#B91C1C' : isZero ? '#334155' : '#15803D';
          ctx.fillText(text, px, py + 0.5);
        };

        highlightedPairs.forEach((hp) => {
          const aL = agents[hp.leftId];
          const aR = agents[hp.rightId];
          if (!aL || !aR) return;

          if (hp.kind === 'hd') {
            ctx.font = '15px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
            if (hp.outcome === 'clash') {
              ctx.fillText('💥', hp.centerX, hp.centerY - 16 - floatY * 0.4);
            } else if (hp.outcome === 'share') {
              ctx.fillText('🤝', hp.centerX, hp.centerY - 16 - floatY * 0.4);
            } else if (hp.outcome === 'left_wins') {
              ctx.fillText('🏳️', aR.x + 6, aR.y - 17 - floatY * 0.3);
            } else if (hp.outcome === 'right_wins') {
              ctx.fillText('🏳️', aL.x - 6, aL.y - 17 - floatY * 0.3);
            }

            const fmtPay = (v) => (v > 0 ? `+${formatNum(v)}` : formatNum(v));
            drawFloatingPill(
              aL.x - 4,
              aL.y - 24 - floatY,
              fmtPay(hp.leftPayoff),
              hp.leftPayoff < 0,
              hp.leftPayoff === 0
            );
            drawFloatingPill(
              aR.x + 4,
              aR.y - 24 - floatY,
              fmtPay(hp.rightPayoff),
              hp.rightPayoff < 0,
              hp.rightPayoff === 0
            );
          } else {
            // Dilema del Prisionero Iterado: globito de comportamiento + pago promedio
            const fmtPay = (v) => (v > 0 ? `+${formatNum(v, 1)}` : formatNum(v, 1));
            drawFloatingPill(
              aL.x - 6,
              aL.y - 24 - floatY,
              `${hp.leftIcon} ${fmtPay(hp.leftPayoff)}`,
              hp.leftPayoff <= 0,
              false
            );
            drawFloatingPill(
              aR.x + 6,
              aR.y - 24 - floatY,
              `${hp.rightIcon} ${fmtPay(hp.rightPayoff)}`,
              hp.rightPayoff <= 0,
              false
            );
          }
        });

        ctx.restore();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const phasesMeta = [
    { id: 'phase1', label: 'Fase 1: Encuentro' },
    { id: 'phase2', label: 'Fase 2: Duelo' },
    { id: 'phase3', label: 'Fase 3: Evolución' },
  ];

  const stratEntries = Object.values(scenario.strategies);

  return (
    <div className="editorial-card flex flex-col overflow-hidden">
      {/* Cabecera de la Arena Viva + Indicador de las 3 Fases */}
      <div className="border-b-2 border-slate-800 bg-[#F5EFE2] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-md border border-slate-800 bg-amber-200 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-slate-900">
                Arena Viva · 50 Agentes
              </span>
              <span className="text-sm font-extrabold text-slate-900">
                Generación {generation}
              </span>
            </div>
          </div>

          {/* Barra indicadora de las 3 fases */}
          <div className="flex items-center gap-1.5 text-xs font-bold">
            {phasesMeta.map((ph, idx) => {
              const isActive = phaseState.phase === ph.id;
              return (
                <React.Fragment key={ph.id}>
                  <div
                    className={`relative overflow-hidden rounded-lg border px-2.5 py-1 transition-all ${
                      isActive
                        ? 'border-slate-900 bg-amber-300 text-slate-950 shadow-editorial-sm'
                        : 'border-slate-400/70 bg-white/70 text-slate-600'
                    }`}
                  >
                    {isActive && (
                      <span
                        className="absolute inset-y-0 left-0 bg-amber-400/55 transition-none"
                        style={{ width: `${Math.round((phaseState.progress || 0) * 100)}%` }}
                      />
                    )}
                    <span className="relative z-10">{ph.label}</span>
                  </div>
                  {idx < phasesMeta.length - 1 && (
                    <span className="text-slate-400" aria-hidden="true">
                      →
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Censo exacto de los 50 agentes en vivo */}
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {stratEntries.map((st) => {
            const count = counts[st.key] ?? 0;
            const pct = ((count / TOTAL_AGENTS) * 100).toFixed(0);
            return (
              <div
                key={st.key}
                className="flex items-center gap-1.5 rounded-full border border-slate-800 bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-800"
              >
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full border border-slate-900"
                  style={{ backgroundColor: st.color }}
                />
                <span>{st.badge}</span>
                <span>{st.shortName}:</span>
                <span className="font-extrabold text-slate-950">{count}</span>
                <span className="text-slate-500">({pct}%)</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Alerta visual de Invasión Mutante (Nivel 2 o inyección manual) */}
      {invasionBanner && (
        <div className="animate-pulse border-b-2 border-slate-800 bg-amber-300 px-4 py-1.5 text-center text-xs font-extrabold tracking-wide text-slate-950">
          ⚡ {invasionBanner}
        </div>
      )}

      {/* Lienzo Canvas 2D (mínimo 410px de alto) */}
      <div ref={containerRef} className="relative min-h-[415px] w-full flex-1 bg-[#FCF9F2]">
        <canvas ref={canvasRef} className="block h-full w-full" />
        {phaseState.phase === 'idle' && (
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-slate-800/80 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm">
            Pulsa <strong className="text-slate-950">Iniciar</strong> o{' '}
            <strong className="text-slate-950">+1 Gen</strong> para ver el encuentro, duelo y conversión
          </div>
        )}
      </div>
    </div>
  );
}

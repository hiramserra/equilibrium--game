import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import ChallengeBanner from './components/ChallengeBanner';
import ControlPanel from './components/ControlPanel';
import ArenaCanvas from './components/ArenaCanvas';
import DuelSpotlight from './components/DuelSpotlight';
import TimeSeriesChart from './components/TimeSeriesChart';
import SimplexTriangle from './components/SimplexTriangle';
import PayoffMatrixAndNarrator from './components/PayoffMatrixAndNarrator';
import {
  adjustLinkedPDProportions,
  advanceHawkDoveGeneration,
  advanceIteratedPDGeneration,
  allocateHawkDoveAgents,
  allocatePDAgents,
  getHawkDoveDiagnosis,
  getIteratedPDDiagnosis,
  injectMutationHawkDove,
  injectMutationPD,
  TOTAL_AGENTS,
} from './engine/replicator';
import {
  generateLiveNarration,
  HAWK_DOVE_SCENARIOS,
  ITERATED_PD_SCENARIOS,
} from './data/scenarios';
import {
  CHALLENGES,
  loadCompletedChallenges,
  MIN_CHALLENGE_GENERATIONS,
  saveCompletedChallenge,
} from './data/challenges';
import { soundEngine } from './audio/soundEngine';

const DEFAULT_HD_PARAMS = { V: 4, C: 6, p0: 0.5 };
const DEFAULT_PD_PARAMS = { T: 5, R: 3, P: 1, S: 0, m: 10 };
const DEFAULT_PD_INITIAL = { xC: 0.3, xD: 0.4, xTFT: 0.3 };

const SPEED_DURATION_MS = {
  slow: 3300,
  normal: 1650,
  fast: 420,
};

export default function App() {
  // Modo global y progreso en localStorage
  const [appMode, setAppMode] = useState('sandbox');
  const [completedChallenges, setCompletedChallenges] = useState(() =>
    loadCompletedChallenges()
  );
  const [activeChallengeId, setActiveChallengeId] = useState(1);
  const [challengeResult, setChallengeResult] = useState(null);
  const [maxHawkShare, setMaxHawkShare] = useState(DEFAULT_HD_PARAMS.p0);

  // Audio
  const [muted, setMuted] = useState(() => soundEngine.muted);

  // Selección de motor y escenario en Modo Laboratorio
  const [sandboxMotor, setSandboxMotor] = useState('hawk_dove');
  const [sandboxHDScenarioId, setSandboxHDScenarioId] = useState('biologia');
  const [sandboxPDScenarioId, setSandboxPDScenarioId] = useState('clasico');

  // Parámetros y estado vivo de ambos motores
  const [hdParams, setHdParams] = useState(DEFAULT_HD_PARAMS);
  const [hdState, setHdState] = useState({ p: DEFAULT_HD_PARAMS.p0 });

  const [pdParams, setPdParams] = useState(DEFAULT_PD_PARAMS);
  const [pdInitial, setPdInitial] = useState(DEFAULT_PD_INITIAL);
  const [pdState, setPdState] = useState(DEFAULT_PD_INITIAL);

  // Reloj de generaciones y ciclo visual de 3 fases
  const [generation, setGeneration] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isStepping, setIsStepping] = useState(false);
  const [speed, setSpeed] = useState('normal');
  const [phaseState, setPhaseState] = useState({
    phase: 'idle',
    progress: 0,
    cycleId: 0,
    nextCounts: null,
  });

  // Historial para gráficas
  const [history, setHistory] = useState([
    { gen: 0, A: DEFAULT_HD_PARAMS.p0, B: 1 - DEFAULT_HD_PARAMS.p0 },
  ]);

  // Señales visuales hacia Arena Viva y Cámara de Duelo
  const [mutationSignal, setMutationSignal] = useState(null);
  const [invasionBanner, setInvasionBanner] = useState('');
  const [featuredPair, setFeaturedPair] = useState(null);
  const [selectedPair, setSelectedPair] = useState({ left: 'A', right: 'B' });

  const bannerTimeoutRef = useRef(null);
  const cycleIdCounterRef = useRef(1);

  const activeChallenge = useMemo(
    () => CHALLENGES.find((c) => c.id === activeChallengeId) || CHALLENGES[0],
    [activeChallengeId]
  );

  const motor = appMode === 'challenge' ? activeChallenge.motor : sandboxMotor;

  const scenarioId = useMemo(() => {
    if (appMode === 'challenge') return activeChallenge.scenarioId;
    return motor === 'hawk_dove' ? sandboxHDScenarioId : sandboxPDScenarioId;
  }, [appMode, activeChallenge, motor, sandboxHDScenarioId, sandboxPDScenarioId]);

  const scenario = useMemo(() => {
    const list = motor === 'hawk_dove' ? HAWK_DOVE_SCENARIOS : ITERATED_PD_SCENARIOS;
    return list.find((s) => s.id === scenarioId) || list[0];
  }, [motor, scenarioId]);

  // Diagnósticos matemáticos en tiempo real
  const hdDiag = useMemo(
    () => getHawkDoveDiagnosis(hdParams.V, hdParams.C, hdState.p),
    [hdParams.V, hdParams.C, hdState.p]
  );

  const pdDiag = useMemo(
    () => getIteratedPDDiagnosis(pdParams, pdState),
    [pdParams, pdState]
  );

  // Conteo exacto de los 50 agentes en la Arena Viva
  const counts = useMemo(() => {
    if (motor === 'hawk_dove') {
      return allocateHawkDoveAgents(hdState.p, TOTAL_AGENTS);
    }
    return allocatePDAgents(pdState, TOTAL_AGENTS);
  }, [motor, hdState.p, pdState]);

  // Narración dinámica de 2 líneas
  const narration = useMemo(
    () =>
      generateLiveNarration({
        motor,
        scenario,
        generation,
        hdParams,
        hdState,
        hdDiag,
        pdParams,
        pdState,
        pdDiag,
      }),
    [motor, scenario, generation, hdParams, hdState, hdDiag, pdParams, pdState, pdDiag]
  );

  // Evaluación en vivo del Modo Reto
  const challengeEvaluation = useMemo(() => {
    if (appMode !== 'challenge') return null;
    return activeChallenge.evaluate({
      generation,
      hdState,
      pdState,
      maxHawkShare,
    });
  }, [appMode, activeChallenge, generation, hdState, pdState, maxHawkShare]);

  const triggerBanner = useCallback((text, durationMs = 4500) => {
    if (bannerTimeoutRef.current) {
      window.clearTimeout(bannerTimeoutRef.current);
    }
    setInvasionBanner(text);
    bannerTimeoutRef.current = window.setTimeout(() => {
      setInvasionBanner('');
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (bannerTimeoutRef.current) window.clearTimeout(bannerTimeoutRef.current);
    };
  }, []);

  // Función auxiliar para reiniciar corrida con parámetros dados
  const resetSimulationState = useCallback(
    (targetMotor, nextHDParams, nextPDParams, nextPDInit) => {
      setIsRunning(false);
      setIsStepping(false);
      setGeneration(0);
      setChallengeResult(null);
      setInvasionBanner('');
      setPhaseState({
        phase: 'idle',
        progress: 0,
        cycleId: ++cycleIdCounterRef.current,
        nextCounts: null,
      });

      if (targetMotor === 'hawk_dove') {
        const p0 = nextHDParams.p0;
        setHdState({ p: p0 });
        setMaxHawkShare(p0);
        setHistory([{ gen: 0, A: p0, B: 1 - p0 }]);
        setSelectedPair({ left: 'A', right: 'B' });
      } else {
        const init = {
          xC: nextPDInit.xC,
          xD: nextPDInit.xD,
          xTFT: nextPDInit.xTFT,
        };
        setPdState(init);
        setHistory([{ gen: 0, C: init.xC, D: init.xD, TFT: init.xTFT }]);
        setSelectedPair({ left: 'TFT', right: 'D' });
      }
    },
    []
  );

  // Cargar configuración de un nivel del Modo Reto
  const loadChallengeLevel = useCallback(
    (levelId) => {
      const ch = CHALLENGES.find((c) => c.id === levelId) || CHALLENGES[0];
      setActiveChallengeId(ch.id);
      if (ch.motor === 'hawk_dove') {
        const nextHD = { ...ch.initialHD };
        setHdParams(nextHD);
        resetSimulationState('hawk_dove', nextHD, pdParams, pdInitial);
      } else {
        const { T, R, P, S, m, xC, xD, xTFT } = ch.initialPD;
        const nextPD = { T, R, P, S, m };
        const nextInit = { xC, xD, xTFT };
        setPdParams(nextPD);
        setPdInitial(nextInit);
        resetSimulationState('iterated_pd', hdParams, nextPD, nextInit);
      }
    },
    [hdParams, pdInitial, pdParams, resetSimulationState]
  );

  // Cambio entre Modo Laboratorio y Modo Reto
  const handleChangeAppMode = (nextMode) => {
    soundEngine.playClick();
    if (nextMode === appMode) return;
    setAppMode(nextMode);
    if (nextMode === 'challenge') {
      loadChallengeLevel(activeChallengeId);
    } else {
      const nextHD = DEFAULT_HD_PARAMS;
      const nextPD = DEFAULT_PD_PARAMS;
      const nextInit = DEFAULT_PD_INITIAL;
      setHdParams(nextHD);
      setPdParams(nextPD);
      setPdInitial(nextInit);
      resetSimulationState(sandboxMotor, nextHD, nextPD, nextInit);
    }
  };

  // Cambio de motor en Modo Laboratorio
  const handleChangeMotor = (nextMotor) => {
    if (appMode === 'challenge' || nextMotor === sandboxMotor) return;
    soundEngine.playClick();
    setSandboxMotor(nextMotor);
    resetSimulationState(nextMotor, hdParams, pdParams, pdInitial);
  };

  const handleChangeScenario = (nextScenarioId) => {
    soundEngine.playClick();
    if (motor === 'hawk_dove') {
      setSandboxHDScenarioId(nextScenarioId);
    } else {
      setSandboxPDScenarioId(nextScenarioId);
    }
  };

  const handleReset = () => {
    soundEngine.playClick();
    if (appMode === 'challenge') {
      // Conservar los sliders ajustados por el usuario en el reto, reiniciando población a Gen 0
      if (activeChallenge.motor === 'hawk_dove') {
        const nextHD = { ...hdParams, p0: activeChallenge.initialHD.p0 };
        setHdParams(nextHD);
        resetSimulationState('hawk_dove', nextHD, pdParams, pdInitial);
      } else {
        const init = {
          xC: activeChallenge.initialPD.xC,
          xD: activeChallenge.initialPD.xD,
          xTFT: activeChallenge.initialPD.xTFT,
        };
        setPdInitial(init);
        resetSimulationState('iterated_pd', hdParams, pdParams, init);
      }
    } else {
      resetSimulationState(motor, hdParams, pdParams, pdInitial);
    }
  };

  // Edición de parámetros en caliente
  const handleChangeHDParam = (key, val) => {
    setHdParams((prev) => ({ ...prev, [key]: val }));
  };

  const handleChangeHDP0 = (newP0) => {
    setHdParams((prev) => ({ ...prev, p0: newP0 }));
    if (generation === 0 && !isRunning && !isStepping) {
      setHdState({ p: newP0 });
      setMaxHawkShare(newP0);
      setHistory([{ gen: 0, A: newP0, B: 1 - newP0 }]);
    }
  };

  const handleChangePDParam = (key, val) => {
    setPdParams((prev) => ({ ...prev, [key]: val }));
  };

  const handleChangePDInitial = (changedKey, newVal) => {
    const adjusted = adjustLinkedPDProportions(pdInitial, changedKey, newVal);
    setPdInitial(adjusted);
    if (generation === 0 && !isRunning && !isStepping) {
      setPdState(adjusted);
      setHistory([{ gen: 0, C: adjusted.xC, D: adjusted.xD, TFT: adjusted.xTFT }]);
    }
  };

  // Inyección manual de mutación (+5%) en Modo Laboratorio
  const handleInjectMutation = (targetKey, stratBadgeKey) => {
    if (appMode === 'challenge') return;
    soundEngine.playMutationPulse();

    if (motor === 'hawk_dove') {
      const nextP = injectMutationHawkDove(hdState.p, targetKey, 0.05);
      setHdState({ p: nextP });
      if (generation === 0) {
        setHdParams((prev) => ({ ...prev, p0: nextP }));
      }
      setHistory((prev) => {
        const copy = [...prev];
        if (copy.length > 0) {
          copy[copy.length - 1] = {
            ...copy[copy.length - 1],
            A: nextP,
            B: 1 - nextP,
            mutantEvent: true,
          };
        }
        return copy;
      });
      setMutationSignal({
        id: Date.now() + Math.random(),
        strategyKey: targetKey,
        count: 3,
      });
      triggerBanner(`¡Mutación inyectada! +5% ${scenario.strategies[targetKey].shortName}`, 3200);
    } else {
      const nextPD = injectMutationPD(pdState, targetKey, 0.05);
      setPdState(nextPD);
      if (generation === 0) {
        setPdInitial(nextPD);
      }
      setHistory((prev) => {
        const copy = [...prev];
        if (copy.length > 0) {
          copy[copy.length - 1] = {
            ...copy[copy.length - 1],
            C: nextPD.xC,
            D: nextPD.xD,
            TFT: nextPD.xTFT,
            mutantEvent: true,
          };
        }
        return copy;
      });
      setMutationSignal({
        id: Date.now() + Math.random(),
        strategyKey: stratBadgeKey,
        count: 3,
      });
      triggerBanner(
        `¡Mutación inyectada! +5% ${scenario.strategies[stratBadgeKey].shortName}`,
        3200
      );
    }
  };

  // Referencia fresca a todo el estado vivo para el loop requestAnimationFrame del reloj de fases
  const liveRef = useRef({});
  liveRef.current = {
    appMode,
    activeChallenge,
    challengeResult,
    motor,
    hdParams,
    hdState,
    pdParams,
    pdState,
    generation,
    maxHawkShare,
    speed,
    isRunning,
    isStepping,
  };

  // RELOJ MAESTRO DE 3 FASES POR GENERACIÓN (Encuentro -> Duelo -> Evolución)
  useEffect(() => {
    if (!isRunning && !isStepping) return;

    let rafId = null;
    let activeCycle = null;

    const createNextCycle = (startMs) => {
      const snap = liveRef.current;
      const nextGen = snap.generation + 1;

      if (snap.motor === 'hawk_dove') {
        // Revisar si hay evento programado en este paso (ej. Nivel 2 Gen 10: +5% Halcones)
        let baseP = snap.hdState.p;
        let triggeredScheduledInvasion = false;
        let bannerTxt = '';

        if (
          snap.appMode === 'challenge' &&
          snap.activeChallenge?.scheduledEvent &&
          snap.activeChallenge.scheduledEvent.generation === nextGen
        ) {
          baseP = injectMutationHawkDove(
            baseP,
            'A',
            snap.activeChallenge.scheduledEvent.amount
          );
          triggeredScheduledInvasion = true;
          bannerTxt = snap.activeChallenge.scheduledEvent.bannerText;
        }

        const stepped = triggeredScheduledInvasion
          ? { p: baseP }
          : advanceHawkDoveGeneration(baseP, snap.hdParams.V, snap.hdParams.C);

        const prevCounts = allocateHawkDoveAgents(snap.hdState.p, TOTAL_AGENTS);
        const nextCounts = allocateHawkDoveAgents(stepped.p, TOTAL_AGENTS);
        const changedCount = Math.abs(nextCounts.A - prevCounts.A);

        return {
          cycleId: ++cycleIdCounterRef.current,
          startMs,
          nextGen,
          motor: 'hawk_dove',
          nextHDState: { p: stepped.p },
          nextCounts,
          changedCount,
          triggeredScheduledInvasion,
          bannerTxt,
          soundPhase2Played: false,
          soundPhase3Played: false,
        };
      }

      // Motor 2: Dilema del Prisionero Iterado
      const steppedPD = advanceIteratedPDGeneration(snap.pdState, snap.pdParams);
      const nextPDState = {
        xC: steppedPD.xC,
        xD: steppedPD.xD,
        xTFT: steppedPD.xTFT,
      };
      const prevCounts = allocatePDAgents(snap.pdState, TOTAL_AGENTS);
      const nextCounts = allocatePDAgents(nextPDState, TOTAL_AGENTS);
      const changedCount =
        (Math.abs(nextCounts.C - prevCounts.C) +
          Math.abs(nextCounts.D - prevCounts.D) +
          Math.abs(nextCounts.TFT - prevCounts.TFT)) /
        2;

      return {
        cycleId: ++cycleIdCounterRef.current,
        startMs,
        nextGen,
        motor: 'iterated_pd',
        nextPDState,
        nextCounts,
        changedCount,
        triggeredScheduledInvasion: false,
        bannerTxt: '',
        soundPhase2Played: false,
        soundPhase3Played: false,
      };
    };

    const tick = (nowMs) => {
      const snap = liveRef.current;
      if (!snap.isRunning && !snap.isStepping) return;

      if (!activeCycle) {
        activeCycle = createNextCycle(nowMs);
      }

      // Si es paso manual (+1 Gen), asegurar duración visible incluso si estaba en Rápida
      const effectiveSpeed =
        snap.isStepping && snap.speed === 'fast' ? 'normal' : snap.speed;
      const duration = SPEED_DURATION_MS[effectiveSpeed] || 1650;
      const elapsed = nowMs - activeCycle.startMs;
      const overall = Math.min(1, elapsed / duration);

      if (overall < 0.34) {
        const p = overall / 0.34;
        setPhaseState({
          phase: 'phase1',
          progress: p,
          cycleId: activeCycle.cycleId,
          nextCounts: activeCycle.nextCounts,
        });
      } else if (overall < 0.68) {
        const p = (overall - 0.34) / 0.34;
        if (!activeCycle.soundPhase2Played && effectiveSpeed !== 'fast') {
          activeCycle.soundPhase2Played = true;
          if (activeCycle.motor === 'hawk_dove') {
            if (snap.hdState.p > 0.45) soundEngine.playConflictHit();
            else soundEngine.playCoopChime();
          } else {
            if (snap.pdState.xD > 0.45) soundEngine.playConflictHit();
            else soundEngine.playCoopChime();
          }
        }
        setPhaseState({
          phase: 'phase2',
          progress: p,
          cycleId: activeCycle.cycleId,
          nextCounts: activeCycle.nextCounts,
        });
      } else if (overall < 1) {
        const p = (overall - 0.68) / 0.32;
        if (
          !activeCycle.soundPhase3Played &&
          effectiveSpeed !== 'fast' &&
          activeCycle.changedCount > 0
        ) {
          activeCycle.soundPhase3Played = true;
          soundEngine.playConversionPop();
        }
        setPhaseState({
          phase: 'phase3',
          progress: p,
          cycleId: activeCycle.cycleId,
          nextCounts: activeCycle.nextCounts,
        });
      } else {
        // Fin del ciclo de 3 fases -> Confirmar Generación t + 1
        // Capturar valores inmutables antes de limpiar activeCycle (evita leer null en updaters de React)
        const finishedCycle = activeCycle;
        const committedGen = finishedCycle.nextGen;
        const wasInvasion = Boolean(finishedCycle.triggeredScheduledInvasion);
        const invasionText = finishedCycle.bannerTxt;
        const finishedCycleId = finishedCycle.cycleId;

        let updatedMaxHawk = snap.maxHawkShare;
        let finalHDState = snap.hdState;
        let finalPDState = snap.pdState;

        if (finishedCycle.motor === 'hawk_dove') {
          finalHDState = finishedCycle.nextHDState;
          updatedMaxHawk = Math.max(snap.maxHawkShare, finalHDState.p);
          const nextHistoryPoint = {
            gen: committedGen,
            A: finalHDState.p,
            B: 1 - finalHDState.p,
            mutantEvent: wasInvasion,
          };
          setHdState(finalHDState);
          setMaxHawkShare(updatedMaxHawk);
          setHistory((prev) => [...prev, nextHistoryPoint]);

          if (wasInvasion) {
            soundEngine.playInvasionAlarm();
            triggerBanner(invasionText, 5000);
            setMutationSignal({
              id: Date.now() + Math.random(),
              strategyKey: 'A',
              count: 3,
            });
          }
        } else {
          finalPDState = finishedCycle.nextPDState;
          const nextHistoryPoint = {
            gen: committedGen,
            C: finalPDState.xC,
            D: finalPDState.xD,
            TFT: finalPDState.xTFT,
          };
          setPdState(finalPDState);
          setHistory((prev) => [...prev, nextHistoryPoint]);
        }

        setGeneration(committedGen);

        // Sincronizar liveRef de inmediato para que el siguiente frame continuo nunca lea estado anterior
        liveRef.current = {
          ...snap,
          generation: committedGen,
          hdState: finalHDState,
          pdState: finalPDState,
          maxHawkShare: updatedMaxHawk,
        };

        // Validar victoria/derrota automáticamente en Modo Reto al cumplir 50 generaciones
        let shouldStopForChallenge = false;
        if (
          snap.appMode === 'challenge' &&
          !snap.challengeResult &&
          committedGen >= MIN_CHALLENGE_GENERATIONS
        ) {
          const evalRes = snap.activeChallenge.evaluate({
            generation: committedGen,
            hdState: finalHDState,
            pdState: finalPDState,
            maxHawkShare: updatedMaxHawk,
          });
          if (evalRes.passed) {
            soundEngine.playVictoryFanfare();
            const updatedCompleted = saveCompletedChallenge(snap.activeChallenge.id);
            setCompletedChallenges(updatedCompleted);
            const winObj = { status: 'won', message: evalRes.winMessage };
            setChallengeResult(winObj);
            liveRef.current.challengeResult = winObj;
          } else {
            soundEngine.playFailTone();
            const failObj = { status: 'failed', message: evalRes.failMessage };
            setChallengeResult(failObj);
            liveRef.current.challengeResult = failObj;
          }
          shouldStopForChallenge = true;
        }

        if (snap.isStepping || shouldStopForChallenge) {
          setIsStepping(false);
          if (shouldStopForChallenge) setIsRunning(false);
          liveRef.current.isStepping = false;
          if (shouldStopForChallenge) liveRef.current.isRunning = false;
          setPhaseState({
            phase: 'idle',
            progress: 0,
            cycleId: finishedCycleId,
            nextCounts: null,
          });
          return;
        }

        // Si continúa en modo continuo, iniciar de inmediato la siguiente generación
        activeCycle = null;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isRunning, isStepping, triggerBanner]);

  const handleToggleRun = () => {
    soundEngine.playClick();
    setIsStepping(false);
    setIsRunning((prev) => {
      const next = !prev;
      if (!next) {
        setPhaseState((ps) => ({ ...ps, phase: 'idle', progress: 0, nextCounts: null }));
      }
      return next;
    });
  };

  const handleStepOneGen = () => {
    if (isRunning || isStepping) return;
    soundEngine.playClick();
    setIsStepping(true);
  };

  const handleToggleMute = () => {
    const nextMuted = soundEngine.setMuted(!muted);
    setMuted(nextMuted);
    if (!nextMuted) soundEngine.playClick();
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        appMode={appMode}
        onChangeMode={handleChangeAppMode}
        completedChallenges={completedChallenges}
        muted={muted}
        onToggleMute={handleToggleMute}
      />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-4">
        {/* Panel Superior del Modo Reto */}
        {appMode === 'challenge' && challengeEvaluation && (
          <ChallengeBanner
            activeChallenge={activeChallenge}
            onSelectChallenge={(id) => {
              soundEngine.playClick();
              loadChallengeLevel(id);
            }}
            completedChallenges={completedChallenges}
            generation={generation}
            evaluation={challengeEvaluation}
            challengeResult={challengeResult}
            onRetryChallenge={handleReset}
          />
        )}

        {/* Layout Principal: Controles a la izquierda + Escenario Visual y Analítico a la derecha */}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4 xl:col-span-3">
            <ControlPanel
              appMode={appMode}
              activeChallenge={activeChallenge}
              motor={motor}
              onChangeMotor={handleChangeMotor}
              scenarioId={scenarioId}
              onChangeScenario={handleChangeScenario}
              scenario={scenario}
              isRunning={isRunning}
              onToggleRun={handleToggleRun}
              onStepOneGen={handleStepOneGen}
              onReset={handleReset}
              speed={speed}
              onChangeSpeed={(sp) => {
                soundEngine.playClick();
                setSpeed(sp);
              }}
              generation={generation}
              isStepping={isStepping}
              hdParams={hdParams}
              onChangeHDParam={handleChangeHDParam}
              onChangeHDP0={handleChangeHDP0}
              pdParams={pdParams}
              onChangePDParam={handleChangePDParam}
              pdInitial={pdInitial}
              onChangePDInitial={handleChangePDInitial}
              pdDiag={pdDiag}
              onInjectMutation={handleInjectMutation}
            />
          </div>

          <div className="flex flex-col gap-4 lg:col-span-8 xl:col-span-9">
            {/* Fila Superior Crítica: Arena Viva 2D + Cámara de Duelo 1 vs. 1 */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="xl:col-span-7">
                <ArenaCanvas
                  motor={motor}
                  scenario={scenario}
                  generation={generation}
                  counts={counts}
                  phaseState={phaseState}
                  hdParams={hdParams}
                  pdParams={pdParams}
                  mutationSignal={mutationSignal}
                  invasionBanner={invasionBanner}
                  onFeaturedPairChange={setFeaturedPair}
                />
              </div>

              <div className="xl:col-span-5">
                <DuelSpotlight
                  motor={motor}
                  scenario={scenario}
                  hdParams={hdParams}
                  pdParams={pdParams}
                  featuredPair={featuredPair}
                  selectedPair={selectedPair}
                  onSelectPair={setSelectedPair}
                />
              </div>
            </div>

            {/* Fila Inferior: Respaldo Analítico en Tiempo Real */}
            {motor === 'hawk_dove' ? (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                <div className="xl:col-span-6">
                  <TimeSeriesChart
                    motor={motor}
                    scenario={scenario}
                    history={history}
                    hdDiag={hdDiag}
                    pdDiag={pdDiag}
                  />
                </div>
                <div className="xl:col-span-6">
                  <PayoffMatrixAndNarrator
                    motor={motor}
                    scenario={scenario}
                    hdDiag={hdDiag}
                    pdDiag={pdDiag}
                    pdParams={pdParams}
                    narration={narration}
                    selectedPair={selectedPair}
                    onSelectPair={setSelectedPair}
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                <div className="xl:col-span-7">
                  <TimeSeriesChart
                    motor={motor}
                    scenario={scenario}
                    history={history}
                    hdDiag={hdDiag}
                    pdDiag={pdDiag}
                  />
                </div>
                <div className="xl:col-span-5">
                  <SimplexTriangle
                    scenario={scenario}
                    history={history}
                    pdState={pdState}
                    pdDiag={pdDiag}
                  />
                </div>
                <div className="xl:col-span-12">
                  <PayoffMatrixAndNarrator
                    motor={motor}
                    scenario={scenario}
                    hdDiag={hdDiag}
                    pdDiag={pdDiag}
                    pdParams={pdParams}
                    narration={narration}
                    selectedPair={selectedPair}
                    onSelectPair={setSelectedPair}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="mt-4 border-t-2 border-slate-800 bg-[#FFFDF8] py-3 text-center text-xs font-medium text-slate-600">
        Simulador Interactivo de Teoría de Juegos Evolutiva (EEE) · Ecuación del Replicador ·
        100% Estático y Gratuito para GitHub Pages
      </footer>
    </div>
  );
}

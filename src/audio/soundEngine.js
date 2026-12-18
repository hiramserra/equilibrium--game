// ============================================================================
// SINTETIZADOR PROCEDURAL NATIVO (WEB AUDIO API) — COSTO $0, SIN ARCHIVOS MP3
// ============================================================================

const MUTE_STORAGE_KEY = 'eee_simulador_audio_muted_v1';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = this.loadMuted();
  }

  loadMuted() {
    try {
      return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, String(this.muted));
    } catch {
      // Ignorar errores de almacenamiento
    }
    return this.muted;
  }

  ensureContext() {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.1, type = 'sine', volume = 0.06, delay = 0, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.015);
  }

  playClick() {
    this.playTone(520, 0.045, 'triangle', 0.04, 0, 640);
  }

  playCoopChime() {
    this.playTone(523.25, 0.09, 'sine', 0.035, 0);
    this.playTone(659.25, 0.11, 'sine', 0.035, 0.045);
  }

  playConflictHit() {
    this.playTone(170, 0.11, 'sawtooth', 0.035, 0, 75);
  }

  playConversionPop() {
    this.playTone(390, 0.08, 'triangle', 0.03, 0, 580);
  }

  playMutationPulse() {
    this.playTone(330, 0.1, 'sine', 0.055, 0, 520);
    this.playTone(520, 0.14, 'triangle', 0.055, 0.08, 780);
  }

  playInvasionAlarm() {
    this.playTone(440, 0.12, 'sawtooth', 0.05, 0, 300);
    this.playTone(440, 0.14, 'sawtooth', 0.05, 0.14, 260);
  }

  playVictoryFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'triangle', 0.06, idx * 0.09);
    });
  }

  playFailTone() {
    this.playTone(310, 0.16, 'sawtooth', 0.045, 0, 240);
    this.playTone(235, 0.24, 'sawtooth', 0.045, 0.15, 165);
  }
}

export const soundEngine = new SoundEngine();

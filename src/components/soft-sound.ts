// Soft generated sound for the journey — WebAudio only, no audio files.
// Default OFF (autoplay policy and courtesy): nothing is created or played
// until the visitor explicitly enables it in the top bar. The choice is
// persisted. Everything is deliberately very quiet: a gentle landing
// whoosh + chime when a stop becomes active, a soft tick on controls, and
// a faint plane hum tied to scroll velocity while sliding.

const STORAGE_KEY = 'pam-sound';

let enabled = false;
let context: AudioContext | null = null;
let master: GainNode | null = null;
let humOscillator: OscillatorNode | null = null;
let humFilter: BiquadFilterNode | null = null;
let humGain: GainNode | null = null;
let lastWhooshAt = 0;
let lastLandAt = 0;

export function soundEnabled(): boolean {
  return enabled;
}

export function storedSoundPreference(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!context) {
    const Ctor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
    master = context.createGain();
    master.gain.value = 0.9;
    master.connect(context.destination);
  }
  if (context.state === 'suspended') void context.resume().catch(() => undefined);
  return context;
}

function stopHum() {
  if (context && humGain) {
    humGain.gain.setTargetAtTime(0, context.currentTime, 0.12);
  }
}

export function setSoundEnabled(next: boolean): boolean {
  enabled = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
  } catch {
    // Private mode: the toggle still works for this visit.
  }
  if (next) {
    // Created/resumed inside the click handler, so autoplay policy is happy.
    if (!ensureContext()) {
      enabled = false;
      return false;
    }
    chime(0.028);
  } else {
    stopHum();
  }
  return enabled;
}

/** Restore a saved "on" preference. Browsers still require a gesture before
 *  audio can start, so the context resumes on the first interaction. */
export function restoreSoundPreference(): boolean {
  if (!storedSoundPreference()) return false;
  enabled = true;
  const resume = () => {
    ensureContext();
    window.removeEventListener('pointerdown', resume);
    window.removeEventListener('keydown', resume);
  };
  window.addEventListener('pointerdown', resume, { passive: true });
  window.addEventListener('keydown', resume);
  return true;
}

function noiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * seconds)), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function chime(volume: number) {
  const ctx = context;
  if (!ctx || !master || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  // Two soft sine partials, like a distant cabin chime.
  [880, 1318.5].forEach((frequency, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const start = now + index * 0.09;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume / (index + 1), start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
    osc.connect(gain).connect(master as GainNode);
    osc.start(start);
    osc.stop(start + 1);
  });
}

/** Touchdown: a soft filtered-noise whoosh settling into the chime. */
export function playLanding() {
  if (!enabled) return;
  const ctx = ensureContext();
  if (!ctx || !master || ctx.state !== 'running') return;
  const now = performance.now();
  if (now - lastLandAt < 900) return;
  lastLandAt = now;
  const start = ctx.currentTime;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx, 0.7);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.8;
  filter.frequency.setValueAtTime(1400, start);
  filter.frequency.exponentialRampToValueAtTime(320, start + 0.55);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(0.035, start + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
  source.connect(filter).connect(gain).connect(master);
  source.start(start);
  source.stop(start + 0.7);
  window.setTimeout(() => chime(0.02), 180);
}

/** Brief airy whoosh on a fast slide; throttled so it never nags. */
export function playWhoosh(intensity: number) {
  if (!enabled) return;
  const ctx = ensureContext();
  if (!ctx || !master || ctx.state !== 'running') return;
  const now = performance.now();
  if (now - lastWhooshAt < 1600) return;
  lastWhooshAt = now;
  const start = ctx.currentTime;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx, 0.5);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.1;
  filter.frequency.setValueAtTime(500, start);
  filter.frequency.exponentialRampToValueAtTime(1500, start + 0.22);
  filter.frequency.exponentialRampToValueAtTime(420, start + 0.48);
  const gain = ctx.createGain();
  const peak = Math.min(0.012 + intensity * 0.02, 0.032);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.16);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
  source.connect(filter).connect(gain).connect(master);
  source.start(start);
  source.stop(start + 0.55);
}

/** Soft tick for theme / model controls. */
export function playTick() {
  if (!enabled) return;
  const ctx = ensureContext();
  if (!ctx || !master || ctx.state !== 'running') return;
  const start = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1240, start);
  osc.frequency.exponentialRampToValueAtTime(880, start + 0.07);
  gain.gain.setValueAtTime(0.016, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
  osc.connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + 0.1);
}

/** Faint cabin hum while sliding; gain follows scroll velocity, capped low. */
export function updateHum(velocity: number) {
  if (!enabled) return;
  const ctx = ensureContext();
  if (!ctx || !master || ctx.state !== 'running') return;
  if (!humOscillator) {
    humOscillator = ctx.createOscillator();
    humOscillator.type = 'sawtooth';
    humOscillator.frequency.value = 72;
    humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 240;
    humGain = ctx.createGain();
    humGain.gain.value = 0;
    humOscillator.connect(humFilter).connect(humGain).connect(master);
    humOscillator.start();
  }
  const speed = Math.min(Math.abs(velocity) / 42, 1);
  const target = speed < 0.06 ? 0 : 0.004 + speed * 0.009;
  humGain?.gain.setTargetAtTime(target, ctx.currentTime, 0.18);
  humOscillator.frequency.setTargetAtTime(68 + speed * 26, ctx.currentTime, 0.25);
}

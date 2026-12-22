/// Strictly opt-in Web Audio API synthesizer for the Case Board.
/// Never initializes AudioContext until the user explicitly toggles sound ON.

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let ambientGain: GainNode | null = null;
let ambientStarted = false;

const AMBIENT_IDLE_LEVEL = 0.022;
const AMBIENT_DUCK_LEVEL = 0.006;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.2);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buf;
  return buf;
}

/**
 * Starts or updates the very quiet filtered low ambient room tone.
 * Ducks smoothly whenever a Storyboard or terminal typewriter is active.
 */
export function setAmbientRoomTone(enabled: boolean, ducked: boolean): void {
  if (!enabled) {
    if (ambientGain && audioCtx) {
      const now = audioCtx.currentTime;
      ambientGain.gain.cancelScheduledValues(now);
      ambientGain.gain.setTargetAtTime(0.0001, now, 0.12);
    }
    return;
  }

  const ctx = getContext();
  if (!ctx) return;

  if (!ambientStarted) {
    ambientStarted = true;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);

    // Subtle filtered low tungsten/room hum
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(62, ctx.currentTime);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.42, ctx.currentTime);

    const hum = ctx.createOscillator();
    hum.type = 'triangle';
    hum.frequency.setValueAtTime(124, ctx.currentTime);

    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.setValueAtTime(180, ctx.currentTime);

    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.14, ctx.currentTime);

    osc.connect(oscGain);
    oscGain.connect(gain);
    hum.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    hum.start();
    ambientGain = gain;
  }

  if (ambientGain) {
    const now = ctx.currentTime;
    const target = ducked ? AMBIENT_DUCK_LEVEL : AMBIENT_IDLE_LEVEL;
    ambientGain.gain.cancelScheduledValues(now);
    ambientGain.gain.setTargetAtTime(target, now, 0.22);
  }
}

export function playLightSwitch(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(1400, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.025);

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.036);
}

export function playPaperRustle(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1350, now);
  filter.Q.setValueAtTime(1.8, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.14);
}

let lastTick = 0;

export function playKeyTick(enabled: boolean): void {
  if (!enabled) return;
  const nowMs = performance.now();
  if (nowMs - lastTick < 42) return;
  lastTick = nowMs;

  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(680 + Math.random() * 140, now);
  osc.frequency.exponentialRampToValueAtTime(180, now + 0.012);

  gain.gain.setValueAtTime(0.015, now);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.015);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.018);
}

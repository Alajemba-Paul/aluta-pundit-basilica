/// Strictly opt-in Web Audio API + HTMLAudio room-tone manager for the Case Board.
/// Never initializes AudioContext until the user explicitly toggles sound ON.
/// Automatically suspends audio when the tab is hidden, blurred, or unloaded.

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

// Ambient room tone (prefers /audio/room-tone.mp3; falls back to soft low-passed noise bed)
let mp3Audio: HTMLAudioElement | null = null;
let mp3Checked = false;
let mp3Available = false;

let ambientGain: GainNode | null = null;
let ambientSource: AudioBufferSourceNode | null = null;
let isSoundEnabled = false;
let isDucked = false;
let listenersBound = false;

const MP3_IDLE_VOL = 0.16;
const MP3_DUCK_VOL = 0.05;
const NOISE_IDLE_GAIN = 0.028;
const NOISE_DUCK_GAIN = 0.009;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  // Pink-ish / brown-ish smoothed noise for warm rain / room tone bed
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  noiseBuffer = buf;
  return buf;
}

function getShortBurstBuffer(ctx: AudioContext): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * 0.18);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function pauseAllAudio(): void {
  if (mp3Audio && !mp3Audio.paused) {
    mp3Audio.pause();
  }
  if (ambientGain && audioCtx) {
    const now = audioCtx.currentTime;
    ambientGain.gain.cancelScheduledValues(now);
    ambientGain.gain.setTargetAtTime(0.0001, now, 0.06);
  }
  if (audioCtx && audioCtx.state === 'running') {
    void audioCtx.suspend().catch(() => {});
  }
}

function resumeIfAllowed(): void {
  if (!isSoundEnabled) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  applyAmbientState();
}

function bindLifecycleListeners(): void {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  const onVisibility = () => {
    if (document.hidden) {
      pauseAllAudio();
    } else {
      resumeIfAllowed();
    }
  };

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('blur', pauseAllAudio);
  window.addEventListener('pagehide', pauseAllAudio);
  window.addEventListener('focus', resumeIfAllowed);
}

function ensureNoiseBed(ctx: AudioContext): void {
  if (ambientSource && ambientGain) return;

  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  src.loop = true;

  // Heavy low-pass + gentle high-pass => soft distant rain / warm noir room air (zero harsh hum)
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(340, ctx.currentTime);
  lowpass.Q.setValueAtTime(0.6, ctx.currentTime);

  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.setValueAtTime(75, ctx.currentTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);

  src.connect(highpass);
  highpass.connect(lowpass);
  lowpass.connect(gain);
  gain.connect(ctx.destination);
  src.start();

  ambientSource = src;
  ambientGain = gain;
}

function checkMp3AndStart(): void {
  if (mp3Checked) return;
  mp3Checked = true;

  if (typeof window === 'undefined') return;
  fetch('/audio/room-tone.mp3', { method: 'HEAD' })
    .then((res) => {
      if (res.ok && res.headers.get('content-type')?.includes('audio')) {
        mp3Available = true;
        const el = new Audio('/audio/room-tone.mp3');
        el.loop = true;
        el.preload = 'auto';
        el.volume = isDucked ? MP3_DUCK_VOL : MP3_IDLE_VOL;
        mp3Audio = el;
        if (isSoundEnabled && !document.hidden) {
          void el.play().catch(() => {
            mp3Available = false;
            applyAmbientState();
          });
        }
      } else {
        mp3Available = false;
        applyAmbientState();
      }
    })
    .catch(() => {
      mp3Available = false;
      applyAmbientState();
    });
}

function applyAmbientState(): void {
  if (!isSoundEnabled || (typeof document !== 'undefined' && document.hidden)) {
    pauseAllAudio();
    return;
  }

  if (!mp3Checked) {
    checkMp3AndStart();
  }

  if (mp3Available && mp3Audio) {
    // Mute synthesized bed when real MP3 is active
    if (ambientGain && audioCtx) {
      ambientGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.15);
    }
    mp3Audio.volume = isDucked ? MP3_DUCK_VOL : MP3_IDLE_VOL;
    if (mp3Audio.paused) {
      void mp3Audio.play().catch(() => {});
    }
    return;
  }

  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
  ensureNoiseBed(ctx);
  if (ambientGain) {
    const now = ctx.currentTime;
    const target = isDucked ? NOISE_DUCK_GAIN : NOISE_IDLE_GAIN;
    ambientGain.gain.cancelScheduledValues(now);
    ambientGain.gain.setTargetAtTime(target, now, 0.28);
  }
}

export function setAmbientRoomTone(enabled: boolean, ducked: boolean): void {
  bindLifecycleListeners();
  isSoundEnabled = enabled;
  isDucked = ducked;
  applyAmbientState();
}

export function playLightSwitch(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(1400, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.025);

  gain.gain.setValueAtTime(0.075, now);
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
  if (ctx.state === 'suspended') void ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = getShortBurstBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1350, now);
  filter.Q.setValueAtTime(1.8, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.04, now + 0.02);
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
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(680 + Math.random() * 140, now);
  osc.frequency.exponentialRampToValueAtTime(180, now + 0.012);

  gain.gain.setValueAtTime(0.014, now);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.015);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.018);
}

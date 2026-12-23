/// 3-track HTML5 <audio loop preload="none"> ambient switcher
/// + subtle, short tactile Web Audio SFX (key tick, paper rustle, pull-chain click).
/// Zero continuous synthesized hum or harsh oscillator drones.
/// Pauses immediately on visibilitychange (hidden), blur, and pagehide.

export type AudioTrack = 'off' | 'cinematic' | 'lofi' | 'afrophonk';

export const AUDIO_TRACKS: {
  id: AudioTrack;
  label: string;
  src?: string;
}[] = [
  { id: 'off', label: 'OFF' },
  { id: 'cinematic', label: 'CINEMATIC', src: '/audio/cinematic.mp3' },
  { id: 'lofi', label: 'LO-FI', src: '/audio/lofi.mp3' },
  { id: 'afrophonk', label: 'AFROPHONK', src: '/audio/afrophonk.mp3' },
];

export function nextAudioTrack(current: AudioTrack): AudioTrack {
  const idx = AUDIO_TRACKS.findIndex((t) => t.id === current);
  return AUDIO_TRACKS[(idx + 1) % AUDIO_TRACKS.length].id;
}

export function getAudioTrackLabel(track: AudioTrack): string {
  return AUDIO_TRACKS.find((t) => t.id === track)?.label ?? 'OFF';
}

const IDLE_VOLUME = 0.28;
const DUCK_VOLUME = 0.1;

let activeTrack: AudioTrack = 'off';
let duckedState = false;
let audioEl: HTMLAudioElement | null = null;
let loadedSrc = '';
const missingSrcs = new Set<string>();
const notifiedMissingSrcs = new Set<string>();
let fadeTimer: number | null = null;
let listenersBound = false;
let missingTrackHandler: ((track: AudioTrack, src: string) => void) | null = null;

// Tactile SFX context (strictly one-shot short clicks/ticks — NO continuous drone)
let sfxCtx: AudioContext | null = null;
let rustleBuf: AudioBuffer | null = null;
let lastTickMs = 0;

function getSfxContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (typeof document !== 'undefined' && document.hidden) return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sfxCtx) {
    sfxCtx = new Ctor();
  }
  if (sfxCtx.state === 'suspended') {
    void sfxCtx.resume().catch(() => {});
  }
  return sfxCtx;
}

function getRustleBuffer(ctx: AudioContext): AudioBuffer {
  if (rustleBuf && rustleBuf.sampleRate === ctx.sampleRate) return rustleBuf;
  const len = Math.floor(ctx.sampleRate * 0.14);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  rustleBuf = buf;
  return buf;
}

function stopFade() {
  if (fadeTimer !== null) {
    window.clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

function fadeVolumeTo(target: number) {
  if (!audioEl) return;
  stopFade();
  const el = audioEl;
  const clampedTarget = Math.max(0, Math.min(1, target));
  fadeTimer = window.setInterval(() => {
    const diff = clampedTarget - el.volume;
    if (Math.abs(diff) <= 0.015) {
      el.volume = clampedTarget;
      stopFade();
      return;
    }
    el.volume = Math.max(0, Math.min(1, el.volume + diff * 0.28));
  }, 45);
}

function pauseAll() {
  stopFade();
  if (audioEl && !audioEl.paused) {
    audioEl.pause();
  }
  if (sfxCtx && sfxCtx.state === 'running') {
    void sfxCtx.suspend().catch(() => {});
  }
}

function resumeIfAllowed() {
  if (activeTrack === 'off') return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const meta = AUDIO_TRACKS.find((t) => t.id === activeTrack);
  if (!meta?.src || missingSrcs.has(meta.src)) return;
  if (!audioEl) return;
  audioEl.volume = duckedState ? DUCK_VOLUME : IDLE_VOLUME;
  void audioEl.play().catch(() => {
    // Missing file or autoplay policy — remain quiet.
  });
}

function bindLifecycleListeners() {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  const onVisibility = () => {
    if (document.hidden) {
      pauseAll();
    } else {
      resumeIfAllowed();
    }
  };

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('blur', pauseAll);
  window.addEventListener('pagehide', pauseAll);
  window.addEventListener('focus', resumeIfAllowed);
}

function notifyMissing(track: AudioTrack, src: string) {
  if (!missingTrackHandler || notifiedMissingSrcs.has(src)) return;
  notifiedMissingSrcs.add(src);
  missingTrackHandler(track, src);
}

export function setAudioState(
  track: AudioTrack,
  ducked: boolean,
  onMissingTrack?: (track: AudioTrack, src: string) => void,
): void {
  bindLifecycleListeners();
  activeTrack = track;
  duckedState = ducked;
  if (onMissingTrack) missingTrackHandler = onMissingTrack;

  if (typeof window === 'undefined') return;

  if (track === 'off' || (typeof document !== 'undefined' && document.hidden)) {
    pauseAll();
    return;
  }

  const meta = AUDIO_TRACKS.find((t) => t.id === track);
  if (!meta?.src) {
    pauseAll();
    return;
  }

  if (missingSrcs.has(meta.src)) {
    if (audioEl && !audioEl.paused) audioEl.pause();
    notifyMissing(track, meta.src);
    return;
  }

  if (!audioEl) {
    audioEl = new Audio();
    audioEl.loop = true;
    audioEl.preload = 'none';
    audioEl.addEventListener('error', () => {
      if (loadedSrc) {
        missingSrcs.add(loadedSrc);
        notifyMissing(activeTrack, loadedSrc);
      }
      stopFade();
      if (audioEl && !audioEl.paused) audioEl.pause();
    });
  }

  const targetVol = ducked ? DUCK_VOLUME : IDLE_VOLUME;

  if (loadedSrc !== meta.src) {
    loadedSrc = meta.src;
    audioEl.src = meta.src;
    audioEl.volume = targetVol;
    void audioEl.play().catch(() => {
      // Missing file or blocked autoplay; keep tactile SFX working cleanly.
    });
    return;
  }

  if (audioEl.paused) {
    audioEl.volume = targetVol;
    void audioEl.play().catch(() => {});
  } else {
    fadeVolumeTo(targetVol);
  }
}

export function stopAudio(): void {
  activeTrack = 'off';
  pauseAll();
}

/** Crisp short pull-chain click (only when sound track is not OFF). */
export function playLightSwitch(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getSfxContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1150, now);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.022);

  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.028);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.032);
}

/** Gentle paper rustle when lifting a pinned dossier. */
export function playPaperRustle(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getSfxContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = getRustleBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1400, now);
  filter.Q.setValueAtTime(1.6, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.035, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.13);
}

/** Soft, throttled mechanical typewriter tick during CRT reveal. */
export function playKeyTick(enabled: boolean): void {
  if (!enabled) return;
  const nowMs = performance.now();
  if (nowMs - lastTickMs < 46) return;
  lastTickMs = nowMs;

  const ctx = getSfxContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(620 + Math.random() * 140, now);
  osc.frequency.exponentialRampToValueAtTime(170, now + 0.014);

  gain.gain.setValueAtTime(0.022, now);
  gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.018);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.02);
}

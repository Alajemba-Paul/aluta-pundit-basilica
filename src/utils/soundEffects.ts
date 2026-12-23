/// 3-track HTML5 <audio loop preload="none"> ambient switcher.
/// Zero raw Web Audio oscillators or harsh noise synthesis.
/// Gracefully handles missing .mp3 files without throwing console errors.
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
let missingSrcs = new Set<string>();
let fadeTimer: number | null = null;
let listenersBound = false;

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

function pauseElement() {
  stopFade();
  if (audioEl && !audioEl.paused) {
    audioEl.pause();
  }
}

function resumeIfAllowed() {
  if (activeTrack === 'off') return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const meta = AUDIO_TRACKS.find((t) => t.id === activeTrack);
  if (!meta?.src || missingSrcs.has(meta.src)) return;
  if (!audioEl) return;
  const target = duckedState ? DUCK_VOLUME : IDLE_VOLUME;
  audioEl.volume = target;
  void audioEl.play().catch(() => {
    // Browser autoplay policies or missing audio file — stay silent cleanly.
  });
}

function bindLifecycleListeners() {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  const onVisibility = () => {
    if (document.hidden) {
      pauseElement();
    } else {
      resumeIfAllowed();
    }
  };

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('blur', pauseElement);
  window.addEventListener('pagehide', pauseElement);
  window.addEventListener('focus', resumeIfAllowed);
}

export function setAudioState(track: AudioTrack, ducked: boolean): void {
  bindLifecycleListeners();
  activeTrack = track;
  duckedState = ducked;

  if (typeof window === 'undefined') return;

  if (track === 'off' || (typeof document !== 'undefined' && document.hidden)) {
    pauseElement();
    return;
  }

  const meta = AUDIO_TRACKS.find((t) => t.id === track);
  if (!meta?.src || missingSrcs.has(meta.src)) {
    pauseElement();
    return;
  }

  if (!audioEl) {
    audioEl = new Audio();
    audioEl.loop = true;
    audioEl.preload = 'none';
    audioEl.addEventListener('error', () => {
      if (loadedSrc) {
        missingSrcs.add(loadedSrc);
      }
      pauseElement();
    });
  }

  const targetVol = ducked ? DUCK_VOLUME : IDLE_VOLUME;

  if (loadedSrc !== meta.src) {
    loadedSrc = meta.src;
    audioEl.src = meta.src;
    audioEl.volume = targetVol;
    void audioEl.play().catch(() => {
      // Missing file or blocked play — stay silent without harsh fallback noise.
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
  pauseElement();
}

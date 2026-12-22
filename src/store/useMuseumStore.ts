import { create } from 'zustand';
import {
  FALLBACK_GUESTBOOK_ENTRIES,
  type Exhibit,
  type GuestbookEntry,
  type WingId,
} from '../data/museumData';

export type LightingTheme = 'candlelit-dark' | 'sunlit-travertine';
export type ViewMode = '3d' | '2d';

interface LightboxState {
  src: string;
  caption?: string;
}

interface PointerImpulse {
  x: number;
  y: number;
  timestamp: number;
}

interface MuseumState {
  activeWing: WingId;
  theme: LightingTheme;
  viewMode: ViewMode;
  selectedExhibit: Exhibit | null;
  guestbookOpen: boolean;
  guestbookEntries: GuestbookEntry[];
  guestbookMode: 'live' | 'local-preview';
  guestbookLoaded: boolean;
  newlySignedId: string | number | null;
  lightbox: LightboxState | null;
  toastMessage: string | null;
  sceneReady: boolean;
  introComplete: boolean;
  firstPointerImpulse: PointerImpulse | null;

  setActiveWing: (wing: WingId) => void;
  toggleTheme: () => void;
  toggleViewMode: () => void;
  selectExhibit: (exhibit: Exhibit | null) => void;
  setGuestbookOpen: (open: boolean) => void;
  loadGuestbook: () => Promise<void>;
  prependGuestbookEntry: (entry: GuestbookEntry, mode?: 'live' | 'local-preview') => void;
  openLightbox: (src: string, caption?: string) => void;
  closeLightbox: () => void;
  showToast: (message: string) => void;
  setSceneReady: (ready: boolean) => void;
  completeIntro: () => void;
  triggerFirstPointerImpulse: (x: number, y: number) => void;
}

let toastTimer: number | undefined;
let newSignTimer: number | undefined;

export const useMuseumStore = create<MuseumState>((set, get) => ({
  activeWing: 'home',
  theme: 'candlelit-dark',
  viewMode: '3d',
  selectedExhibit: null,
  guestbookOpen: false,
  guestbookEntries: FALLBACK_GUESTBOOK_ENTRIES,
  guestbookMode: 'local-preview',
  guestbookLoaded: false,
  newlySignedId: null,
  lightbox: null,
  toastMessage: null,
  sceneReady: false,
  introComplete: false,
  firstPointerImpulse: null,

  setActiveWing: (wing) => set({ activeWing: wing, introComplete: true }),
  toggleTheme: () =>
    set((s) => ({
      theme: s.theme === 'candlelit-dark' ? 'sunlit-travertine' : 'candlelit-dark',
    })),
  toggleViewMode: () =>
    set((s) => ({ viewMode: s.viewMode === '3d' ? '2d' : '3d', introComplete: true })),
  selectExhibit: (selectedExhibit) => set({ selectedExhibit }),
  setGuestbookOpen: (guestbookOpen) => set({ guestbookOpen }),

  loadGuestbook: async () => {
    if (get().guestbookLoaded) return;
    try {
      const res = await fetch('/api/guestbook', { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('Guestbook API unavailable');
      const data = (await res.json()) as { entries?: GuestbookEntry[] };
      if (Array.isArray(data.entries)) {
        set({
          guestbookEntries: data.entries.length > 0 ? data.entries : FALLBACK_GUESTBOOK_ENTRIES,
          guestbookMode: 'live',
          guestbookLoaded: true,
        });
        return;
      }
    } catch {
      // Graceful fallback for local preview / unbound D1
    }
    try {
      const saved = localStorage.getItem('ptp_guestbook_local');
      if (saved) {
        const parsed = JSON.parse(saved) as GuestbookEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          set({ guestbookEntries: parsed, guestbookMode: 'local-preview', guestbookLoaded: true });
          return;
        }
      }
    } catch {
      // ignore storage errors
    }
    set({ guestbookLoaded: true, guestbookMode: 'local-preview' });
  },

  prependGuestbookEntry: (entry, mode) => {
    if (newSignTimer) window.clearTimeout(newSignTimer);
    set((s) => {
      const next = [entry, ...s.guestbookEntries];
      const nextMode = mode ?? s.guestbookMode;
      if (nextMode === 'local-preview') {
        try {
          localStorage.setItem('ptp_guestbook_local', JSON.stringify(next));
        } catch {
          // ignore
        }
      }
      return { guestbookEntries: next, guestbookMode: nextMode, newlySignedId: entry.id };
    });
    newSignTimer = window.setTimeout(() => set({ newlySignedId: null }), 2600);
  },

  openLightbox: (src, caption) => set({ lightbox: { src, caption } }),
  closeLightbox: () => set({ lightbox: null }),
  showToast: (message) => {
    if (toastTimer) window.clearTimeout(toastTimer);
    set({ toastMessage: message });
    toastTimer = window.setTimeout(() => {
      set({ toastMessage: null });
    }, 2800);
  },
  setSceneReady: (sceneReady) => set({ sceneReady }),
  completeIntro: () => set({ introComplete: true }),
  triggerFirstPointerImpulse: (x, y) => {
    if (get().firstPointerImpulse) return;
    set({ firstPointerImpulse: { x, y, timestamp: performance.now() } });
  },
}));

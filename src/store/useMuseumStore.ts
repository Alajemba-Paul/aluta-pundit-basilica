import { create } from 'zustand';
import type { Exhibit, WingId } from '../data/museumData';

export type LightingTheme = 'golden-hour' | 'candlelit-dark';
export type ViewMode = '3d' | '2d';

interface LightboxState {
  src: string;
  caption?: string;
}

interface MuseumState {
  activeWing: WingId;
  hasEntered: boolean;
  theme: LightingTheme;
  viewMode: ViewMode;
  selectedExhibit: Exhibit | null;
  lightbox: LightboxState | null;
  toastMessage: string | null;
  sceneReady: boolean;

  setActiveWing: (wing: WingId) => void;
  enterBasilica: () => void;
  toggleTheme: () => void;
  setTheme: (theme: LightingTheme) => void;
  toggleViewMode: () => void;
  setViewMode: (mode: ViewMode) => void;
  selectExhibit: (exhibit: Exhibit | null) => void;
  openLightbox: (src: string, caption?: string) => void;
  closeLightbox: () => void;
  showToast: (message: string) => void;
  clearToast: () => void;
  setSceneReady: (ready: boolean) => void;
}

let toastTimer: number | undefined;

export const useMuseumStore = create<MuseumState>((set) => ({
  activeWing: 'nave',
  hasEntered: false,
  theme: 'golden-hour',
  viewMode: '3d',
  selectedExhibit: null,
  lightbox: null,
  toastMessage: null,
  sceneReady: false,

  setActiveWing: (wing) => set({ activeWing: wing, hasEntered: true }),
  enterBasilica: () => set({ hasEntered: true, activeWing: 'ventures' }),
  toggleTheme: () =>
    set((s) => ({
      theme: s.theme === 'golden-hour' ? 'candlelit-dark' : 'golden-hour',
    })),
  setTheme: (theme) => set({ theme }),
  toggleViewMode: () =>
    set((s) => ({ viewMode: s.viewMode === '3d' ? '2d' : '3d' })),
  setViewMode: (viewMode) => set({ viewMode }),
  selectExhibit: (selectedExhibit) => set({ selectedExhibit }),
  openLightbox: (src, caption) => set({ lightbox: { src, caption } }),
  closeLightbox: () => set({ lightbox: null }),
  showToast: (message) => {
    if (toastTimer) window.clearTimeout(toastTimer);
    set({ toastMessage: message });
    toastTimer = window.setTimeout(() => {
      set({ toastMessage: null });
    }, 2600);
  },
  clearToast: () => {
    if (toastTimer) window.clearTimeout(toastTimer);
    set({ toastMessage: null });
  },
  setSceneReady: (sceneReady) => set({ sceneReady }),
}));

// src/store/controlsStore.ts
import { create } from "zustand";

export type ZoomState = {
  playing: boolean;
  speed: number;
  direction: 1 | -1;
  togglePlay: () => void;
  setSpeed: (v: number) => void;
  reverse: () => void;
  reset: () => void;
};

export const useZoomControls = create<ZoomState>((set) => ({
  playing: true,
  speed: 0.6,
  direction: 1,
  togglePlay: () => set((s) => ({ playing: !s.playing })),
  setSpeed: (v) => set({ speed: v }),
  reverse: () => set((s) => ({ direction: s.direction === 1 ? -1 : 1 })),
  reset: () => window.dispatchEvent(new CustomEvent("zoom-reset")),
}));

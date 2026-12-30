import { create } from 'zustand';
import { defaultInput, type ProjectInput } from './types';
import { LAYERS, type Layer } from './drawing/Sheet';
export type Tab = 'inputs' | 'results' | 'drawings' | 'export' | 'projects';
interface State {
  input: ProjectInput; tab: Tab; dark: boolean; layers: Set<Layer>;
  set: (patch: Partial<ProjectInput>) => void; setTab: (t: Tab) => void;
  toggleDark: () => void; toggleLayer: (l: Layer) => void; load: (i: ProjectInput) => void;
}
export const useStore = create<State>((set) => ({
  input: defaultInput, tab: 'inputs', dark: false, layers: new Set(LAYERS),
  set: (patch) => set((s) => ({ input: { ...s.input, ...patch } })),
  setTab: (tab) => set({ tab }), toggleDark: () => set((s) => ({ dark: !s.dark })),
  toggleLayer: (l) => set((s) => { const n = new Set(s.layers); n.has(l) ? n.delete(l) : n.add(l); return { layers: n }; }),
  load: (input) => set({ input, tab: 'drawings' }),
}));
export const TEMPLATES: { name: string; patch: Partial<ProjectInput> }[] = [
  { name: '8-person 1.0 m/s', patch: { ratedLoadKg: 630, speedMs: 1.0, carW: 1100, carD: 1400, shaftW: 1600, shaftD: 1700, doorW: 800, wheelchair: false } },
  { name: '13-person 1.6 m/s', patch: { ratedLoadKg: 1000, speedMs: 1.6, carW: 1600, carD: 1400, shaftW: 2100, shaftD: 1700, doorW: 900, pitDepthMm: 1800, overheadMm: 4200, wheelchair: true } },
  { name: '21-person hospital 1.0 m/s', patch: { elevatorType: 'hospital', ratedLoadKg: 1600, speedMs: 1.0, carW: 1400, carD: 2400, shaftW: 1900, shaftD: 2700, doorW: 1100, wheelchair: true } },
];

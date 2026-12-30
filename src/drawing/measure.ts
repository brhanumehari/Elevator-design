import type { ProjectInput, Results } from '../types';
/** mm represented by one SVG viewBox unit on each sheet, mirroring the scale
 *  formulas in Plan.tsx / Section.tsx / DetailSheets.tsx. Null = not to scale. */
export function mmPerUnit(sheet: string, inp: ProjectInput, r: Results): number | null {
  const wt = inp.wallThicknessMm;
  switch (sheet) {
    case 'Plan typical': case 'Plan pit': case 'Plan top': {
      const s = Math.min(520 / (inp.shaftW + 2 * wt), 400 / (inp.shaftD + 2 * wt));
      return 1 / s;
    }
    case 'Section A-A': return 1 / Math.min(430 / (inp.shaftD + 2 * wt), 440 / r.totalShaftHeightMm);
    case 'Section B-B': return 1 / Math.min(430 / (inp.shaftW + 2 * wt), 440 / r.totalShaftHeightMm);
    case 'Car': return 1 / Math.min(240 / inp.carW, 300 / inp.carH, 240 / inp.carD);
    case 'Landing door': return 1 / Math.min(360 / (inp.doorW + 500), 360 / (inp.doorH + 500));
    case 'Pit detail': return 1 / Math.min(460 / inp.shaftD, 340 / (inp.pitDepthMm + 900));
    case "Builder's work": return 1 / Math.min(420 / (inp.shaftW + 600), 330 / (inp.shaftD + 600));
    default: return null; // GA/Data, Machine room (mixed) — measure disabled
  }
}
export const distMm = (a: { x: number; y: number }, b: { x: number; y: number }, mmPer: number) =>
  Math.hypot(b.x - a.x, b.y - a.y) * mmPer;

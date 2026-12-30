import type { ReactNode } from 'react';
import { DISCLAIMER, type ProjectInput } from '../types';
export const LAYERS = ['WALL', 'STEEL', 'MECH', 'DIM', 'TEXT', 'HIDDEN', 'CENTER'] as const;
export type Layer = typeof LAYERS[number];
export function Sheet({ inp, title, sheetNo, scale, override, children }: {
  inp: ProjectInput; title: string; sheetNo: string; scale: string; override?: boolean; children: ReactNode;
}) {
  return (
    <svg viewBox="0 0 840 594" className="sheet" role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="820" height="574" fill="white" stroke="#111" strokeWidth="2" />
      <rect x="22" y="22" width="796" height="512" fill="none" stroke="#111" strokeWidth="0.7" />
      {children}
      {override && <text x="420" y="70" textAnchor="middle" fontSize="22" fontWeight="700" fill="#c00" opacity="0.75">OVERRIDE — FAILED RULES PRESENT</text>}
      <g data-layer="TEXT" fontFamily="sans-serif" fill="#111">
        <rect x="22" y="534" width="796" height="50" fill="none" stroke="#111" />
        <text x="30" y="552" fontSize="13" fontWeight="700">{title}</text>
        <text x="30" y="572" fontSize="10">{inp.projectName} · {inp.client} · {inp.location}</text>
        <text x="430" y="552" fontSize="10">Drawn: {inp.drawnBy || '—'}  Date: {inp.date}  Rev: {inp.revision}</text>
        <text x="430" y="572" fontSize="10">Scale: {scale}  Sheet: {sheetNo}  Units: {inp.units}</text>
        <text x="812" y="552" fontSize="9" textAnchor="end" fill="#c00">{DISCLAIMER}</text>
        <text x="812" y="572" fontSize="9" textAnchor="end">VERIFY all standard values</text>
      </g>
    </svg>
  );
}
export function DimH({ x1, x2, y, label }: { x1: number; x2: number; y: number; label: string }) {
  return <g data-layer="DIM" stroke="#06c" fill="#06c" fontFamily="sans-serif">
    <line x1={x1} y1={y} x2={x2} y2={y} strokeWidth="0.8" />
    <line x1={x1} y1={y - 5} x2={x1} y2={y + 5} /><line x1={x2} y1={y - 5} x2={x2} y2={y + 5} />
    <text x={(x1 + x2) / 2} y={y - 4} textAnchor="middle" fontSize="12" stroke="none">{label}</text></g>;
}
export function DimV({ y1, y2, x, label }: { y1: number; y2: number; x: number; label: string }) {
  return <g data-layer="DIM" stroke="#06c" fill="#06c" fontFamily="sans-serif">
    <line x1={x} y1={y1} x2={x} y2={y2} strokeWidth="0.8" />
    <line x1={x - 5} y1={y1} x2={x + 5} y2={y1} /><line x1={x - 5} y1={y2} x2={x + 5} y2={y2} />
    <text x={x - 6} y={(y1 + y2) / 2} textAnchor="middle" fontSize="12" stroke="none"
      transform={`rotate(-90 ${x - 6} ${(y1 + y2) / 2})`}>{label}</text></g>;
}
export const fmt = (mm: number, units: 'mm' | 'inch') =>
  units === 'mm' ? `${Math.round(mm)}` : `${(mm / 25.4).toFixed(1)}"`;

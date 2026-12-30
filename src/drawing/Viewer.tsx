import { useRef, useState, type ReactNode, type PointerEvent } from 'react';
import { distMm } from './measure';

type Pt = { x: number; y: number };
/** Pinch-zoom + pan (Pointer Events, works touch/mouse) and tap-to-measure.
 *  Measure taps are converted into SVG viewBox coordinates (840x594). */
export function Viewer({ children, mmPer, measure, innerRef }: {
  children: ReactNode; mmPer: number | null; measure: boolean;
  innerRef: React.RefObject<HTMLDivElement>;
}) {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState<Pt>({ x: 0, y: 0 });
  const [pts, setPts] = useState<Pt[]>([]);
  const pointers = useRef(new Map<number, Pt>());
  const last = useRef<{ d: number; mid: Pt } | null>(null);
  const moved = useRef(0);

  const toSvg = (e: PointerEvent): Pt | null => {
    const el = innerRef.current?.querySelector('svg');
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * 840, y: ((e.clientY - rect.top) / rect.height) * 594 };
  };
  const onDown = (e: PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved.current = 0; last.current = null;
  };
  const onMove = (e: PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    const prev = pointers.current.get(e.pointerId)!;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved.current += Math.abs(e.clientX - prev.x) + Math.abs(e.clientY - prev.y);
    const ps = [...pointers.current.values()];
    if (ps.length === 1 && !measure) {
      setPan((p) => ({ x: p.x + e.clientX - prev.x, y: p.y + e.clientY - prev.y }));
    } else if (ps.length === 2) {
      const d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      const mid = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 };
      if (last.current) {
        setScale((s) => Math.min(6, Math.max(0.6, s * (d / last.current!.d))));
        setPan((p) => ({ x: p.x + mid.x - last.current!.mid.x, y: p.y + mid.y - last.current!.mid.y }));
      }
      last.current = { d, mid };
    }
  };
  const onUp = (e: PointerEvent) => {
    pointers.current.delete(e.pointerId); last.current = null;
    if (measure && moved.current < 8) {
      const p = toSvg(e);
      if (p) setPts((prev) => (prev.length >= 2 ? [p] : [...prev, p]));
    }
  };
  const reset = () => { setScale(1); setPan({ x: 0, y: 0 }); setPts([]); };
  const measured = pts.length === 2 && mmPer ? distMm(pts[0], pts[1], mmPer) : null;

  return (
    <div>
      <div className="row">
        <button onClick={() => setScale((s) => Math.min(6, s * 1.25))}>＋ Zoom</button>
        <button onClick={() => setScale((s) => Math.max(0.6, s / 1.25))}>－</button>
        <button onClick={reset}>Reset view</button>
        <span className="note">{measure
          ? (mmPer ? 'Tap two points to measure' : 'Measure not available on this sheet')
          : 'Pinch to zoom · drag to pan'}</span>
        {measured !== null && <strong>≈ {Math.round(measured)} mm</strong>}
      </div>
      <div className="viewer" style={{ touchAction: 'none', overflow: 'hidden', position: 'relative' }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div ref={innerRef} style={{ transform: `translate(${pan.x}px,${pan.y}px) scale(${scale})`, transformOrigin: 'top left' }}>
          {children}
        </div>
        {pts.length > 0 && (
          <svg viewBox="0 0 840 594" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', transform: `translate(${pan.x}px,${pan.y}px) scale(${scale})`, transformOrigin: 'top left' }}>
            {pts.length === 2 && <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y} stroke="#c00" strokeWidth="2" />}
            {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="7" fill="#c00" />)}
          </svg>)}
      </div>
    </div>
  );
}

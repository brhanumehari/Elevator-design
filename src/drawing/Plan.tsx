import type { ProjectInput, Results } from '../types';
import { Sheet, DimH, DimV, fmt, type Layer } from './Sheet';

/** Parametric shaft plan. level: typical | pit | top. All coords derived from mm inputs. */
export function Plan({ inp, r, level = 'typical', layers, override }: {
  inp: ProjectInput; r: Results; level?: 'typical' | 'pit' | 'top'; layers: Set<Layer>; override?: boolean;
}) {
  const show = (l: Layer) => layers.has(l);
  const W = inp.shaftW + 2 * inp.wallThicknessMm, D = inp.shaftD + 2 * inp.wallThicknessMm;
  const s = Math.min(520 / W, 400 / D); // px per mm
  const ox = 420 - (W * s) / 2, oy = 275 - (D * s) / 2;
  const X = (mm: number) => ox + mm * s, Y = (mm: number) => oy + mm * s;
  const wt = inp.wallThicknessMm;
  const carX = wt + (inp.shaftW - inp.carW) / 2;
  const carY = wt + 200; // door-side zone (VERIFY manufacturer)
  const doorX = wt + (inp.shaftW - inp.doorW) / 2;
  const cwtX = inp.cwtPosition === 'rear' ? wt + (inp.shaftW - r.cwtW) / 2 : wt + inp.shaftW - r.cwtD - 80;
  const cwtY = inp.cwtPosition === 'rear' ? wt + inp.shaftD - r.cwtD - 60 : wt + (inp.shaftD - r.cwtW) / 2;
  const title = level === 'pit' ? 'PLAN — PIT LEVEL' : level === 'top' ? 'PLAN — TOP FLOOR' : 'PLAN — TYPICAL FLOOR';
  return (
    <Sheet inp={inp} title={title} sheetNo={level === 'pit' ? 'A-102' : level === 'top' ? 'A-103' : 'A-101'}
      scale="NTS (parametric)" override={override}>
      <defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="#888" strokeWidth="1" /></pattern></defs>
      {show('WALL') && <g data-layer="WALL">
        <rect x={X(0)} y={Y(0)} width={W * s} height={D * s} fill="url(#hatch)" stroke="#111" strokeWidth="2.5" />
        <rect x={X(wt)} y={Y(wt)} width={inp.shaftW * s} height={inp.shaftD * s} fill="white" stroke="#111" strokeWidth="1.5" />
        {/* landing opening */}
        <rect x={X(doorX)} y={Y(0)} width={inp.doorW * s} height={wt * s} fill="white" />
        {inp.throughCar && <rect x={X(doorX)} y={Y(wt + inp.shaftD)} width={inp.doorW * s} height={wt * s} fill="white" />}
      </g>}
      {show('CENTER') && <g data-layer="CENTER" stroke="#c0c" strokeDasharray="14 4 3 4">
        <line x1={X(W / 2)} y1={Y(-150)} x2={X(W / 2)} y2={Y(D + 150)} />
        <line x1={X(-150)} y1={Y(D / 2)} x2={X(W + 150)} y2={Y(D / 2)} /></g>}
      {level !== 'pit' && show('MECH') && <g data-layer="MECH">
        <rect x={X(carX)} y={Y(carY)} width={inp.carW * s} height={inp.carD * s} fill="#eaf4ff" stroke="#111" strokeWidth="2" />
        <rect x={X(carX + 40)} y={Y(carY + 40)} width={(inp.carW - 80) * s} height={(inp.carD - 80) * s} fill="none" stroke="#555" />
        <text x={X(carX + inp.carW / 2)} y={Y(carY + inp.carD / 2)} textAnchor="middle" fontSize="14" fontFamily="sans-serif">
          CAR {fmt(inp.carW, inp.units)}×{fmt(inp.carD, inp.units)}</text>
        <text x={X(carX + inp.carW / 2)} y={Y(carY + inp.carD / 2) + 18} textAnchor="middle" fontSize="11" fontFamily="sans-serif">
          {inp.ratedLoadKg} kg / {r.persons} pers.</text>
        {/* COP + handrail */}
        <rect x={X(carX + inp.carW - 160)} y={Y(carY + 60)} width={90 * s} height={28 * s} fill="#333" />
        <line x1={X(carX + 60)} y1={Y(carY + inp.carD - 70)} x2={X(carX + inp.carW - 60)} y2={Y(carY + inp.carD - 70)} stroke="#333" strokeWidth="3" />
      </g>}
      {show('MECH') && <g data-layer="MECH">
        <rect x={X(cwtX)} y={Y(cwtY)} width={(inp.cwtPosition === 'rear' ? r.cwtW : r.cwtD) * s}
          height={(inp.cwtPosition === 'rear' ? r.cwtD : r.cwtW) * s} fill="#ffe9c9" stroke="#111" strokeWidth="1.5" />
        <text x={X(cwtX + (inp.cwtPosition === 'rear' ? r.cwtW : r.cwtD) / 2)} y={Y(cwtY) - 4}
          textAnchor="middle" fontSize="11" fontFamily="sans-serif">CWT</text>
      </g>}
      {show('STEEL') && <g data-layer="STEEL" fill="#111">
        {[carX - 70, carX + inp.carW + 20].map((x, i) => (
          <g key={i}><rect x={X(x)} y={Y(carY + inp.carD / 2 - 45)} width={50 * s} height={90 * s} />
            <rect x={X(x - 120)} y={Y(carY + inp.carD / 2 - 12)} width={120 * s} height={24 * s} fill="#666" /></g>))}
        {level === 'pit' && <g fill="#c60">
          <rect x={X(carX + 150)} y={Y(carY + inp.carD / 2 - 90)} width={180 * s} height={180 * s} />
          <rect x={X(carX + inp.carW - 330)} y={Y(carY + inp.carD / 2 - 90)} width={180 * s} height={180 * s} />
          <text x={X(W / 2)} y={Y(carY + inp.carD / 2)} textAnchor="middle" fontSize="13" fill="#111" fontFamily="sans-serif">
            BUFFERS · stroke {r.bufferStrokeMm} · ladder/drain/light (VERIFY)</text></g>}
      </g>}
      {show('MECH') && level !== 'pit' && <g data-layer="MECH" stroke="#111" strokeWidth="3">
        {inp.doorType === 'center'
          ? <><line x1={X(doorX)} y1={Y(wt - 40)} x2={X(doorX + inp.doorW / 2)} y2={Y(wt - 40)} />
              <line x1={X(doorX + inp.doorW / 2)} y1={Y(wt - 70)} x2={X(doorX + inp.doorW)} y2={Y(wt - 70)} /></>
          : <line x1={X(doorX)} y1={Y(wt - 40)} x2={X(doorX + inp.doorW)} y2={Y(wt - 40)} />}
      </g>}
      {show('DIM') && <>
        <DimH x1={X(wt)} x2={X(wt + inp.shaftW)} y={Y(-260)} label={`SHAFT ${fmt(inp.shaftW, inp.units)}`} />
        <DimH x1={X(doorX)} x2={X(doorX + inp.doorW)} y={Y(-110)} label={`DOOR ${fmt(inp.doorW, inp.units)}`} />
        <DimV y1={Y(wt)} y2={Y(wt + inp.shaftD)} x={X(-260)} label={`SHAFT ${fmt(inp.shaftD, inp.units)}`} />
        <DimH x1={X(carX)} x2={X(carX + inp.carW)} y={Y(D + 190)} label={`CAR ${fmt(inp.carW, inp.units)}`} />
      </>}
      {show('TEXT') && <g data-layer="TEXT" fontFamily="sans-serif" fontSize="11" fill="#111">
        <text x="40" y="52">Rails: {r.railSize} · CWT {inp.cwtPosition} · Wall {inp.wallThicknessMm} (VERIFY)</text>
        <text x="800" y="52" textAnchor="end">N ↑ (confirm orientation)</text>
        <text x="40" y="520">Legend: hatch=wall · blue=car · amber=counterweight · black=rails/brackets</text>
      </g>}
    </Sheet>
  );
}

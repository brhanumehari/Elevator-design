import type { ProjectInput, Results } from '../types';
import { Sheet, DimH, DimV, fmt, type Layer } from './Sheet';

/** Vertical section. axis 'A' = along depth (door left, CWT right); 'B' = across width. */
export function Section({ inp, r, axis, layers, override }: {
  inp: ProjectInput; r: Results; axis: 'A' | 'B'; layers: Set<Layer>; override?: boolean;
}) {
  const show = (l: Layer) => layers.has(l);
  const horiz = axis === 'A' ? inp.shaftD : inp.shaftW;
  const carH = axis === 'A' ? inp.carD : inp.carW;
  const totalH = r.totalShaftHeightMm;
  const s = Math.min(430 / (horiz + 2 * inp.wallThicknessMm), 440 / totalH);
  const ox = 420 - ((horiz + 2 * inp.wallThicknessMm) * s) / 2;
  const topY = 55;
  const X = (mm: number) => ox + mm * s;
  const Z = (mmFromPitFloor: number) => topY + (totalH - mmFromPitFloor) * s; // z=0 pit floor
  const wt = inp.wallThicknessMm;
  const zPitTop = inp.pitDepthMm;                       // ±0.000 lowest landing
  const zTopLanding = inp.pitDepthMm + r.travelMm;
  const carZ = zPitTop;                                  // car shown at lowest landing
  const carX = wt + (horiz - carH) / 2 + (axis === 'A' ? -80 : 0);
  const floors = Array.from({ length: inp.stops }, (_, i) => zPitTop + i * inp.floorHeightMm);
  return (
    <Sheet inp={inp} title={axis === 'A' ? 'SECTION A–A (THROUGH DEPTH)' : 'SECTION B–B (THROUGH WIDTH)'}
      sheetNo={axis === 'A' ? 'A-201' : 'A-202'} scale="NTS (parametric)" override={override}>
      <defs><pattern id={`hatch${axis}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="#888" /></pattern></defs>
      {show('WALL') && <g data-layer="WALL">
        <rect x={X(0)} y={Z(totalH)} width={wt * s} height={totalH * s} fill={`url(#hatch${axis})`} stroke="#111" />
        <rect x={X(wt + horiz)} y={Z(totalH)} width={wt * s} height={totalH * s} fill={`url(#hatch${axis})`} stroke="#111" />
        <rect x={X(0)} y={Z(totalH)} width={(horiz + 2 * wt) * s} height={Math.max(6, wt * s * 0.6)} fill={`url(#hatch${axis})`} stroke="#111" />
        <rect x={X(0)} y={Z(0) - 4} width={(horiz + 2 * wt) * s} height="8" fill="#999" stroke="#111" />
        {floors.map((z, i) => <g key={i}>
          <rect x={X(0)} y={Z(z) - 3} width={wt * s} height="6" fill="white" stroke="#111" />
          <text x={X(-60)} y={Z(z) + 4} textAnchor="end" fontSize="11" fontFamily="sans-serif">
            {i === 0 ? '±0.000' : `+${((z - zPitTop) / 1000).toFixed(3)}`} L{i + 1}</text></g>)}
      </g>}
      {show('MECH') && <g data-layer="MECH">
        <rect x={X(carX)} y={Z(carZ + inp.carH)} width={carH * s} height={inp.carH * s} fill="#eaf4ff" stroke="#111" strokeWidth="2" />
        <text x={X(carX + carH / 2)} y={Z(carZ + inp.carH / 2)} textAnchor="middle" fontSize="13" fontFamily="sans-serif">
          CAR {inp.ratedLoadKg}kg</text>
        {/* counterweight at top of travel */}
        <rect x={X(wt + horiz - 260)} y={Z(zTopLanding + 400)} width={200 * s} height={2200 * s} fill="#ffe9c9" stroke="#111" />
        <text x={X(wt + horiz - 160)} y={Z(zTopLanding + 400) - 5} textAnchor="middle" fontSize="11" fontFamily="sans-serif">CWT</text>
        {/* machine */}
        <circle cx={X(wt + horiz / 2)} cy={Z(totalH - 350)} r={Math.max(10, 280 * s)} fill="none" stroke="#111" strokeWidth="2" />
        <text x={X(wt + horiz / 2)} y={Z(totalH - 350) - Math.max(14, 320 * s)} textAnchor="middle" fontSize="11" fontFamily="sans-serif">
          {inp.drive === 'hydraulic' ? 'HYDRAULIC UNIT (VERIFY)' : inp.drive === 'traction-mrl' ? 'MRL MACHINE (VERIFY)' : 'MACHINE / MR ABOVE (VERIFY)'}</text>
        {/* ropes */}
        <line x1={X(carX + carH / 2)} y1={Z(carZ + inp.carH)} x2={X(wt + horiz / 2)} y2={Z(totalH - 350)} stroke="#333" strokeDasharray="4 3" />
        <line x1={X(wt + horiz - 160)} y1={Z(zTopLanding + 400)} x2={X(wt + horiz / 2)} y2={Z(totalH - 350)} stroke="#333" strokeDasharray="4 3" />
        {/* buffers */}
        <rect x={X(carX + 150)} y={Z(r.bufferStrokeMm + 250)} width={180 * s} height={(r.bufferStrokeMm + 250) * s} fill="#c60" />
        <text x={X(carX + 240)} y={Z(0) + 18} textAnchor="middle" fontSize="10" fontFamily="sans-serif">BUFFER</text>
      </g>}
      {show('STEEL') && <g data-layer="STEEL" stroke="#111" strokeWidth="2.5">
        <line x1={X(carX - 60)} y1={Z(0)} x2={X(carX - 60)} y2={Z(totalH - 200)} />
        <line x1={X(carX + carH + 60)} y1={Z(0)} x2={X(carX + carH + 60)} y2={Z(totalH - 200)} /></g>}
      {show('DIM') && <>
        <DimV y1={Z(zPitTop)} y2={Z(0)} x={X(horiz + 2 * wt + 420)} label={`PIT ${fmt(inp.pitDepthMm, inp.units)}`} />
        <DimV y1={Z(zTopLanding)} y2={Z(zPitTop)} x={X(horiz + 2 * wt + 420)} label={`TRAVEL ${fmt(r.travelMm, inp.units)}`} />
        <DimV y1={Z(totalH)} y2={Z(zTopLanding)} x={X(horiz + 2 * wt + 420)} label={`O/H ${fmt(inp.overheadMm, inp.units)}`} />
        <DimH x1={X(wt)} x2={X(wt + horiz)} y={Z(0) + 34} label={`${axis === 'A' ? 'SHAFT DEPTH' : 'SHAFT WIDTH'} ${fmt(horiz, inp.units)}`} />
      </>}
      {show('TEXT') && <g data-layer="TEXT" fontFamily="sans-serif" fontSize="11" fill="#111">
        <text x="40" y="52">{inp.stops} stops · floor-to-floor {inp.floorHeightMm} · speed {inp.speedMs} m/s</text>
        <text x="40" y="520">Pit reaction ≈ {r.pitReactionKn} kN · beam ≈ {r.machineBeamReactionKn} kN · hook ≈ {r.hookLoadKn} kN (preliminary, VERIFY)</text>
      </g>}
    </Sheet>
  );
}

import type { ProjectInput, Results } from '../types';
import { Sheet, DimH, DimV, fmt, type Layer } from './Sheet';

type P = { inp: ProjectInput; r: Results; layers: Set<Layer>; override?: boolean };
const T = ({ x, y, children, size = 12, anchor = 'middle' }: any) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontFamily="sans-serif" fill="#111">{children}</text>);

/** Car plan + front/side/rear elevations, COP, handrail, ceiling/lighting notes. */
export function CarSheet({ inp, r, layers, override }: P) {
  const s = Math.min(240 / inp.carW, 300 / inp.carH, 240 / inp.carD);
  const fw = inp.carW * s, fh = inp.carH * s, dw = inp.carD * s;
  const doorW = inp.doorW * s;
  return <Sheet inp={inp} title="CAR — PLAN & ELEVATIONS" sheetNo="A-301" scale="NTS (parametric)" override={override}>
    {layers.has('MECH') && <g data-layer="MECH">
      {/* front elevation */}
      <rect x={70} y={110} width={fw} height={fh} fill="#eaf4ff" stroke="#111" strokeWidth="2" />
      <rect x={70 + (fw - doorW) / 2} y={110 + fh - inp.doorH * s} width={doorW} height={inp.doorH * s} fill="white" stroke="#111" />
      {inp.doorType === 'center' && <line x1={70 + fw / 2} y1={110 + fh - inp.doorH * s} x2={70 + fw / 2} y2={110 + fh} stroke="#111" />}
      <rect x={70 + fw - 34} y={110 + fh * 0.42} width="20" height="64" fill="#333" />
      <T x={70 + fw / 2} y={96}>FRONT · COP →</T>
      {/* side elevation */}
      <rect x={380} y={110} width={dw} height={fh} fill="#eaf4ff" stroke="#111" strokeWidth="2" />
      <line x1={380 + 12} y1={110 + fh * 0.62} x2={380 + dw - 12} y2={110 + fh * 0.62} stroke="#333" strokeWidth="4" />
      <T x={380 + dw / 2} y={96}>SIDE · handrail</T>
      {/* rear elevation */}
      <rect x={620} y={110} width={fw * 0.72} height={fh} fill="#f2f2f2" stroke="#111" strokeWidth="2" />
      <line x1={632} y1={110 + fh * 0.62} x2={608 + fw * 0.72} y2={110 + fh * 0.62} stroke="#333" strokeWidth="4" />
      {inp.throughCar && <rect x={620 + (fw * 0.72 - doorW * 0.72) / 2} y={110 + fh - inp.doorH * s} width={doorW * 0.72} height={inp.doorH * s} fill="white" stroke="#111" />}
      <T x={620 + fw * 0.36} y={96}>REAR{inp.throughCar ? ' · 2nd entrance' : ''}</T>
      {/* plan */}
      <rect x={70} y={440 - inp.carD * s * 0.45} width={fw} height={inp.carD * s * 0.45} fill="#eaf4ff" stroke="#111" strokeWidth="2" />
      <T x={70 + fw / 2} y={432 - inp.carD * s * 0.45}>PLAN {fmt(inp.carW, inp.units)}×{fmt(inp.carD, inp.units)}</T>
    </g>}
    {layers.has('DIM') && <>
      <DimH x1={70} x2={70 + fw} y={126 + fh} label={`CAR W ${fmt(inp.carW, inp.units)}`} />
      <DimV y1={110} y2={110 + fh} x={52} label={`CAR H ${fmt(inp.carH, inp.units)}`} />
      <DimH x1={70 + (fw - doorW) / 2} x2={70 + (fw + doorW) / 2} y={150 + fh} label={`DOOR ${fmt(inp.doorW, inp.units)}`} />
    </>}
    {layers.has('TEXT') && <g data-layer="TEXT">
      <T x={420} y={505} size={11}>{inp.ratedLoadKg} kg / {r.persons} pers. · area {r.carAreaM2.toFixed(2)} m² · finish: {inp.interiorFinish} · COP height, mirror, lighting, ventilation, alarm/intercom: VERIFY</T>
      <T x={420} y={523} size={11}>{inp.wheelchair ? 'Wheelchair accessible layout (VERIFY turning/entry)' : 'Not specified as wheelchair accessible'}{inp.fireService ? ' · fire-service car (VERIFY)' : ''}</T>
    </g>}
  </Sheet>;
}

/** Landing door elevation + hoistway entrance detail (frame, sill, header). */
export function LandingDoor({ inp, r, layers, override }: P) {
  const s = Math.min(360 / (inp.doorW + 500), 360 / (inp.doorH + 500));
  const dw = inp.doorW * s, dh = inp.doorH * s, x = 250 - dw / 2, y = 430 - dh;
  const panels = Math.max(1, inp.doorPanels);
  return <Sheet inp={inp} title="LANDING DOOR & ENTRANCE DETAIL" sheetNo="A-302" scale="NTS (parametric)" override={override}>
    {layers.has('WALL') && <g data-layer="WALL">
      <rect x={x - 130} y={y - 90} width={dw + 260} height={dh + 90} fill="#eee" stroke="#111" />
      <rect x={x - 26} y={y - 42} width={dw + 52} height={dh + 42} fill="white" stroke="#111" strokeWidth="2" />
    </g>}
    {layers.has('MECH') && <g data-layer="MECH">
      {Array.from({ length: panels }, (_, i) => (
        <rect key={i} x={x + (dw / panels) * i} y={y} width={dw / panels} height={dh} fill="#dfe9f2" stroke="#111" strokeWidth="1.5" />))}
      <rect x={x - 40} y={430} width={dw + 80} height="10" fill="#888" stroke="#111" />
      <rect x={x + dw + 52} y={y + dh * 0.42} width="22" height="58" fill="#333" />
      <circle cx={x + dw / 2} cy={y - 62} r="13" fill="none" stroke="#111" />
      <T x={x + dw / 2} y={y - 58} size={11}>▲▼</T>
    </g>}
    {/* entrance section detail, right side */}
    {layers.has('STEEL') && <g data-layer="STEEL" stroke="#111">
      <rect x={600} y={120} width="34" height="310" fill="#ddd" />
      <rect x={634} y={120} width="16" height="310" fill="#9db3c4" />
      <rect x={600} y={430} width="150" height="12" fill="#888" />
      <rect x={580} y={96} width="170" height="24" fill="#bbb" />
      <T x={675} y={84}>DETAIL: header / frame / sill</T>
      <T x={675} y={468} size={11}>sill + landing floor finish (VERIFY level/fire rating)</T>
    </g>}
    {layers.has('DIM') && <>
      <DimH x1={x} x2={x + dw} y={462} label={`CLEAR OPENING ${fmt(inp.doorW, inp.units)}`} />
      <DimV y1={y} y2={430} x={x - 150} label={`CLEAR H ${fmt(inp.doorH, inp.units)}`} />
      <DimH x1={x} x2={x + dw / panels} y={486} label={`PANEL ≈${r.doorPanelW}`} />
    </>}
    {layers.has('TEXT') && <g data-layer="TEXT">
      <T x={420} y={518} size={11}>{inp.doorType} · {panels} panel(s) · wall opening, frame fixing, fire rating, unlocking device, signage: VERIFY with manufacturer + authority</T>
    </g>}
  </Sheet>;
}

/** Machine room / MRL machine layout, beam + hook loads. */
export function MachineRoom({ inp, r, layers, override }: P) {
  const mrl = inp.drive === 'traction-mrl';
  const W = mrl ? inp.shaftW : inp.machineRoomW, D = mrl ? inp.shaftD : inp.machineRoomD;
  const s = Math.min(500 / W, 340 / D), w = W * s, d = D * s, x = 420 - w / 2, y = 285 - d / 2;
  return <Sheet inp={inp} title={mrl ? 'MACHINE (MRL, IN SHAFT) & BEAM LOADS' : inp.drive === 'hydraulic' ? 'HYDRAULIC UNIT ROOM & LOADS' : 'MACHINE ROOM LAYOUT & LOADS'}
    sheetNo="A-401" scale="NTS (parametric)" override={override}>
    {layers.has('WALL') && <g data-layer="WALL"><rect x={x} y={y} width={w} height={d} fill="white" stroke="#111" strokeWidth="2.5" />
      {!mrl && <rect x={x + w - 70} y={y + d - 6} width="64" height="12" fill="white" stroke="#111" />}</g>}
    {layers.has('MECH') && <g data-layer="MECH">
      <rect x={x + w * 0.34} y={y + d * 0.30} width={w * 0.32} height={d * 0.34} fill="#ffe9c9" stroke="#111" strokeWidth="2" />
      <circle cx={x + w / 2} cy={y + d * 0.47} r={Math.min(w, d) * 0.11} fill="none" stroke="#111" strokeWidth="2" />
      <T x={x + w / 2} y={y + d * 0.30 - 8}>{inp.drive === 'hydraulic' ? 'POWER UNIT' : 'MACHINE'}</T>
      <rect x={x + 18} y={y + 18} width={w * 0.22} height={d * 0.42} fill="#eaf4ff" stroke="#111" />
      <T x={x + 18 + w * 0.11} y={y + 14} size={11}>CONTROLLER</T>
      <rect x={x + w * 0.30} y={y + d * 0.78} width={w * 0.40} height="12" fill="#666" />
      <T x={x + w / 2} y={y + d * 0.78 + 30} size={11}>MACHINE BEAM / SUPPORT (VERIFY)</T>
      <circle cx={x + w / 2} cy={y + 26} r="9" fill="none" stroke="#c00" strokeWidth="2" />
      <T x={x + w / 2} y={y + 48} size={11}>HOOK ≈{r.hookLoadKn} kN</T>
    </g>}
    {layers.has('DIM') && <>
      <DimH x1={x} x2={x + w} y={y - 26} label={`${mrl ? 'SHAFT' : 'ROOM'} W ${fmt(W, inp.units)}`} />
      <DimV y1={y} y2={y + d} x={x - 26} label={`D ${fmt(D, inp.units)}`} />
    </>}
    {layers.has('TEXT') && <g data-layer="TEXT">
      <T x={420} y={492} size={12}>Beam reaction ≈{r.machineBeamReactionKn} kN · hook ≈{r.hookLoadKn} kN · pit ≈{r.pitReactionKn} kN — preliminary, VERIFY</T>
      <T x={420} y={512} size={11}>Working clearances, access, ventilation, lighting, trap/hook position, floor loading: VERIFY</T>
    </g>}
  </Sheet>;
}

/** Pit detail: buffers, ladder, drain, light/switch, refuge. */
export function PitDetail({ inp, r, layers, override }: P) {
  const s = Math.min(460 / inp.shaftD, 340 / (inp.pitDepthMm + 900));
  const w = inp.shaftD * s, x = 420 - w / 2, floorY = 440, pitTopY = floorY - inp.pitDepthMm * s;
  return <Sheet inp={inp} title="PIT DETAIL" sheetNo="A-402" scale="NTS (parametric)" override={override}>
    {layers.has('WALL') && <g data-layer="WALL">
      <rect x={x - 26} y={pitTopY - 130} width="26" height={inp.pitDepthMm * s + 130} fill="#ddd" stroke="#111" />
      <rect x={x + w} y={pitTopY - 130} width="26" height={inp.pitDepthMm * s + 130} fill="#ddd" stroke="#111" />
      <rect x={x - 26} y={floorY} width={w + 52} height="16" fill="#999" stroke="#111" />
      <line x1={x - 70} y1={pitTopY} x2={x} y2={pitTopY} stroke="#111" strokeWidth="3" />
      <T x={x - 76} y={pitTopY + 4} size={11} anchor="end">±0.000</T>
    </g>}
    {layers.has('MECH') && <g data-layer="MECH">
      <rect x={x + 90} y={pitTopY - 60} width={inp.carD * s * 0.8} height="52" fill="#eaf4ff" stroke="#111" strokeDasharray="6 4" />
      <T x={x + 90 + inp.carD * s * 0.4} y={pitTopY - 78} size={11}>CAR (lowest, dashed)</T>
      {[x + 130, x + w - 190].map((bx, i) => <g key={i}>
        <rect x={bx} y={floorY - (r.bufferStrokeMm + 300) * s} width="60" height={(r.bufferStrokeMm + 300) * s} fill="#f4a259" stroke="#111" />
        <T x={bx + 30} y={floorY + 34} size={10}>BUFFER</T></g>)}
      {/* ladder */}
      <g stroke="#111">{[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={x + 18} y1={floorY - 24 - i * 42} x2={x + 58} y2={floorY - 24 - i * 42} />)}
        <line x1={x + 18} y1={floorY} x2={x + 18} y2={pitTopY + 30} /><line x1={x + 58} y1={floorY} x2={x + 58} y2={pitTopY + 30} /></g>
      <T x={x + 38} y={pitTopY + 18} size={10}>LADDER</T>
      <circle cx={x + w - 60} cy={floorY - 8} r="12" fill="none" stroke="#06c" strokeWidth="2" />
      <T x={x + w - 60} y={floorY + 34} size={10}>DRAIN</T>
      <circle cx={x + w - 34} cy={pitTopY + 70} r="10" fill="#ffec8b" stroke="#111" />
      <rect x={x + w - 46} y={pitTopY + 96} width="24" height="34" fill="white" stroke="#111" />
      <T x={x + w - 34} y={pitTopY + 148} size={10}>LIGHT/SWITCH+STOP</T>
    </g>}
    {layers.has('DIM') && <>
      <DimV y1={pitTopY} y2={floorY} x={x + w + 70} label={`PIT ${fmt(inp.pitDepthMm, inp.units)}`} />
      <DimH x1={x} x2={x + w} y={floorY + 58} label={`SHAFT D ${fmt(inp.shaftD, inp.units)}`} />
    </>}
    {layers.has('TEXT') && <g data-layer="TEXT">
      <T x={420} y={522} size={11}>Buffer stroke {r.bufferStrokeMm} mm ({inp.bufferType}) · refuge space, ladder, drainage, lighting, pit access: VERIFY</T>
    </g>}
  </Sheet>;
}

/** Civil / builder's work: openings, recesses, reactions, embedded plates, requirements. */
export function BuildersWork({ inp, r, layers, override }: P) {
  const s = Math.min(420 / (inp.shaftW + 600), 330 / (inp.shaftD + 600));
  const w = inp.shaftW * s, d = inp.shaftD * s, x = 300 - w / 2, y = 290 - d / 2, wt = inp.wallThicknessMm * s;
  const openW = (inp.doorW + 200) * s; // builder opening allowance (VERIFY)
  const req = [
    `Shaft clear ${inp.shaftW}×${inp.shaftD} mm, plumb/tolerance VERIFY`,
    `Pit ${inp.pitDepthMm} mm deep, waterproof, drain/sump VERIFY`,
    `Overhead ${inp.overheadMm} mm from top landing`,
    `Landing openings ≈${inp.doorW + 200}×${inp.doorH + 200} mm each floor (VERIFY)`,
    `Reactions (prelim.): pit ${r.pitReactionKn} kN, beam ${r.machineBeamReactionKn} kN, hook ${r.hookLoadKn} kN`,
    `Embedded plates / rail bracket fixings: positions VERIFY`,
    `Machine support, hook beam, ventilation, lighting, access VERIFY`,
    `Do not cast/close shaft until manufacturer layout is approved`,
  ];
  return <Sheet inp={inp} title="BUILDER'S WORK / CIVIL REQUIREMENTS" sheetNo="A-501" scale="NTS (parametric)" override={override}>
    {layers.has('WALL') && <g data-layer="WALL">
      <rect x={x - wt} y={y - wt} width={w + 2 * wt} height={d + 2 * wt} fill="#eee" stroke="#111" strokeWidth="2.5" />
      <rect x={x} y={y} width={w} height={d} fill="white" stroke="#111" />
      <rect x={300 - openW / 2} y={y - wt} width={openW} height={wt} fill="white" stroke="#c00" strokeDasharray="5 3" />
      {inp.throughCar && <rect x={300 - openW / 2} y={y + d} width={openW} height={wt} fill="white" stroke="#c00" strokeDasharray="5 3" />}
    </g>}
    {layers.has('STEEL') && <g data-layer="STEEL" fill="#c00">
      {[[x + 8, y + d * 0.3], [x + w - 20, y + d * 0.3], [x + 8, y + d * 0.7], [x + w - 20, y + d * 0.7]]
        .map(([px, py], i) => <rect key={i} x={px} y={py} width="12" height="26" />)}
      <T x={300} y={y + d / 2} size={11}>■ embedded plates / bracket zones (VERIFY)</T>
    </g>}
    {layers.has('DIM') && <>
      <DimH x1={x} x2={x + w} y={y - wt - 24} label={`CLEAR ${fmt(inp.shaftW, inp.units)}`} />
      <DimV y1={y} y2={y + d} x={x - wt - 24} label={`CLEAR ${fmt(inp.shaftD, inp.units)}`} />
      <DimH x1={300 - openW / 2} x2={300 + openW / 2} y={y + d + wt + 30} label={`OPENING ≈${inp.doorW + 200}`} />
    </>}
    {layers.has('TEXT') && <g data-layer="TEXT">
      {req.map((line, i) => <T key={i} x={560} y={140 + i * 34} size={12} anchor="start">{`${i + 1}. ${line}`}</T>)}
    </g>}
  </Sheet>;
}

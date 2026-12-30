import { DISCLAIMER, type ProjectInput, type Results } from '../types';
/** Layered DXF (R12 ASCII, mm). Entities derived from the parametric model. */
export function buildDxf(inp: ProjectInput, r: Results): string {
  const out: string[] = [];
  const pair = (c: number, v: string | number) => { out.push(String(c), String(v)); };
  const layers = ['WALL', 'STEEL', 'MECH', 'DIM', 'TEXT', 'HIDDEN', 'CENTER'];
  pair(0, 'SECTION'); pair(2, 'TABLES'); pair(0, 'TABLE'); pair(2, 'LAYER'); pair(70, layers.length);
  layers.forEach((l, i) => { pair(0, 'LAYER'); pair(2, l); pair(70, 0); pair(62, i + 1); pair(6, 'CONTINUOUS'); });
  pair(0, 'ENDTAB'); pair(0, 'ENDSEC'); pair(0, 'SECTION'); pair(2, 'ENTITIES');
  const line = (layer: string, x1: number, y1: number, x2: number, y2: number) => {
    pair(0, 'LINE'); pair(8, layer); pair(10, x1); pair(20, y1); pair(30, 0); pair(11, x2); pair(21, y2); pair(31, 0);
  };
  const rect = (layer: string, x: number, y: number, w: number, h: number) => {
    line(layer, x, y, x + w, y); line(layer, x + w, y, x + w, y + h);
    line(layer, x + w, y + h, x, y + h); line(layer, x, y + h, x, y);
  };
  const text = (x: number, y: number, h: number, s: string) => {
    pair(0, 'TEXT'); pair(8, 'TEXT'); pair(10, x); pair(20, y); pair(30, 0); pair(40, h); pair(1, s);
  };
  const wt = inp.wallThicknessMm;
  rect('WALL', -wt, -wt, inp.shaftW + 2 * wt, inp.shaftD + 2 * wt);
  rect('WALL', 0, 0, inp.shaftW, inp.shaftD);
  const carX = (inp.shaftW - inp.carW) / 2, carY = 200;
  rect('MECH', carX, carY, inp.carW, inp.carD);
  rect('MECH', (inp.shaftW - r.cwtW) / 2, inp.shaftD - r.cwtD - 60, r.cwtW, r.cwtD);
  rect('STEEL', carX - 70, carY + inp.carD / 2 - 45, 50, 90);
  rect('STEEL', carX + inp.carW + 20, carY + inp.carD / 2 - 45, 50, 90);
  line('CENTER', inp.shaftW / 2, -400, inp.shaftW / 2, inp.shaftD + 400);
  line('DIM', 0, -350, inp.shaftW, -350); text(inp.shaftW / 2 - 200, -300, 90, `SHAFT ${inp.shaftW}`);
  text(carX + 50, carY + inp.carD / 2, 100, `CAR ${inp.carW}x${inp.carD} ${inp.ratedLoadKg}kg`);
  text(0, inp.shaftD + wt + 200, 90, `${inp.projectName} Rev ${inp.revision} - ${DISCLAIMER}`);
  // Section A-A offset to the right
  const ox = inp.shaftW + 1500;
  rect('WALL', ox, 0, inp.shaftD, r.totalShaftHeightMm);
  rect('MECH', ox + 200, inp.pitDepthMm, inp.carD, inp.carH);
  for (let i = 0; i < inp.stops; i++) line('DIM', ox - 300, inp.pitDepthMm + i * inp.floorHeightMm, ox, inp.pitDepthMm + i * inp.floorHeightMm);
  text(ox, r.totalShaftHeightMm + 300, 120, 'SECTION A-A');

  // Phase 2 detail blocks, offset in a row below the plan
  const blocks: [string, number, number, string][] = [
    ['CAR ELEVATIONS', inp.carW, inp.carH, `CAR ${inp.carW}x${inp.carD}x${inp.carH}`],
    ['LANDING DOOR', inp.doorW, inp.doorH, `DOOR ${inp.doorW}x${inp.doorH}`],
    ['MACHINE ROOM', inp.machineRoomW, inp.machineRoomD, `BEAM ${r.machineBeamReactionKn}kN HOOK ${r.hookLoadKn}kN`],
    ['PIT DETAIL', inp.shaftD, inp.pitDepthMm, `PIT ${inp.pitDepthMm} BUFFER ${r.bufferStrokeMm}`],
    ["BUILDER'S WORK", inp.shaftW, inp.shaftD, `OPENING ${inp.doorW + 200}x${inp.doorH + 200}`],
  ];
  let bx = 0; const by = -4500;
  for (const [title, bw, bh, note] of blocks) {
    rect('WALL', bx, by, bw, bh); text(bx, by + bh + 250, 140, title); text(bx, by - 300, 100, note);
    bx += bw + 1200;
  }
  pair(0, 'ENDSEC'); pair(0, 'EOF');
  return out.join('\n');
}

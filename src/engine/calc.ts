import type { ProjectInput, Results, StandardData, Validation } from '../types';

/** Linear interpolation on the rated-load -> max car area table. Extrapolation clamps + caller warns. */
export function maxCarArea(std: StandardData, ratedLoadKg: number): number {
  const t = [...std.carAreaTable].sort((a, b) => a.ratedLoadKg - b.ratedLoadKg);
  if (ratedLoadKg <= t[0].ratedLoadKg) return t[0].maxCarAreaM2 * (ratedLoadKg / t[0].ratedLoadKg);
  for (let i = 1; i < t.length; i++) {
    if (ratedLoadKg <= t[i].ratedLoadKg) {
      const a = t[i - 1], b = t[i];
      const f = (ratedLoadKg - a.ratedLoadKg) / (b.ratedLoadKg - a.ratedLoadKg);
      return a.maxCarAreaM2 + f * (b.maxCarAreaM2 - a.maxCarAreaM2);
    }
  }
  const last = t[t.length - 1];
  return last.maxCarAreaM2 + (ratedLoadKg - last.ratedLoadKg) / 1000; // VERIFY beyond table
}
export function personsFor(std: StandardData, ratedLoadKg: number): number {
  const row = [...std.carAreaTable].sort((a, b) => Math.abs(a.ratedLoadKg - ratedLoadKg) - Math.abs(b.ratedLoadKg - ratedLoadKg))[0];
  return row && Math.abs(row.ratedLoadKg - ratedLoadKg) < 1 ? row.persons : Math.floor(ratedLoadKg / 75);
}
export const bufferStroke = (std: StandardData, speedMs: number) =>
  Math.max(std.buffer.minStrokeMm, Math.round(std.buffer.strokePerSpeedMm * speedMs * speedMs)); // VERIFY formula/type

export function calculate(inp: ProjectInput, std: StandardData): Results {
  const stroke = bufferStroke(std, inp.speedMs);
  const side = std.clearances.carToShaftSideMm;
  const minShaftW = inp.cwtPosition === 'side'
    ? inp.carW + side + 350 + 150 : inp.carW + 2 * side;
  const minShaftD = inp.carD + std.clearances.doorSideMm +
    (inp.cwtPosition === 'rear' ? std.clearances.carRearToCwtMm : 100) +
    (inp.throughCar ? std.clearances.doorSideMm : 0);
  const minPitMm = std.pit.baseMm + Math.round(std.pit.perSpeedMm * inp.speedMs) + stroke;
  // Overhead measured from top landing floor to underside of shaft roof (preliminary, VERIFY).
  const minOverheadMm = inp.carH + std.overhead.refugeMm + std.overhead.topClearanceMm +
    Math.round(100 * inp.speedMs * inp.speedMs); // stopping/overtravel allowance (VERIFY)
  const travelMm = Math.max(0, (inp.stops - 1) * inp.floorHeightMm);
  // Preliminary reaction estimates only — manufacturer must confirm. Car mass assumed 1.2 x rated (VERIFY).
  const carMassKg = 1.2 * inp.ratedLoadKg, cwtMassKg = carMassKg + 0.45 * inp.ratedLoadKg;
  const g = 9.81 / 1000; // kN per kg
  return {
    persons: personsFor(std, inp.ratedLoadKg),
    carAreaM2: (inp.carW * inp.carD) / 1e6,
    maxCarAreaM2: maxCarArea(std, inp.ratedLoadKg),
    minShaftW, minShaftD, minPitMm, minOverheadMm, travelMm,
    totalShaftHeightMm: inp.pitDepthMm + travelMm + inp.overheadMm,
    bufferStrokeMm: stroke,
    cwtW: Math.min(900, Math.max(500, inp.carW - 200)), cwtD: 200,
    railSize: inp.ratedLoadKg <= 630 ? 'T70/A (VERIFY)' : inp.ratedLoadKg <= 1275 ? 'T89/B (VERIFY)' : 'T127/B (VERIFY)',
    pitReactionKn: Math.round((carMassKg + inp.ratedLoadKg + cwtMassKg) * g * 2), // buffer impact factor 2 (VERIFY)
    machineBeamReactionKn: Math.round((carMassKg + inp.ratedLoadKg + cwtMassKg) * g),
    hookLoadKn: Math.round((carMassKg + cwtMassKg) * g),
    doorPanelW: Math.round(inp.doorW / Math.max(1, inp.doorPanels)),
    machineRoomAreaM2: (inp.machineRoomW * inp.machineRoomD) / 1e6,
  };
}

export function validate(inp: ProjectInput, std: StandardData, r: Results): Validation[] {
  const v: Validation[] = [];
  const add = (id: string, ok: boolean, warn: boolean, clause: string, message: string, fix: string, verify = true) =>
    v.push({ id, status: ok ? (warn ? 'WARNING' : 'PASS') : 'FAIL', clause, message, fix, verify });
  add('car-area', r.carAreaM2 <= r.maxCarAreaM2 + 1e-9, r.carAreaM2 > 0.95 * r.maxCarAreaM2,
    std.carAreaTable[0].clause, `Car area ${r.carAreaM2.toFixed(2)} m² vs max ${r.maxCarAreaM2.toFixed(2)} m² for ${inp.ratedLoadKg} kg`,
    'Reduce car W×D or increase rated load.');
  add('shaft-w', inp.shaftW >= r.minShaftW, inp.shaftW < r.minShaftW + 100, std.clearances.clause,
    `Shaft width ${inp.shaftW} vs min ${r.minShaftW} mm`, `Widen shaft to ≥ ${r.minShaftW} mm or narrow car.`);
  add('shaft-d', inp.shaftD >= r.minShaftD, inp.shaftD < r.minShaftD + 100, std.clearances.clause,
    `Shaft depth ${inp.shaftD} vs min ${r.minShaftD} mm`, `Deepen shaft to ≥ ${r.minShaftD} mm or shorten car.`);
  add('pit', inp.pitDepthMm >= r.minPitMm, inp.pitDepthMm < r.minPitMm + 150, std.pit.clause,
    `Pit ${inp.pitDepthMm} vs preliminary min ${r.minPitMm} mm`, `Deepen pit to ≥ ${r.minPitMm} mm (confirm with manufacturer).`);
  add('overhead', inp.overheadMm >= r.minOverheadMm, inp.overheadMm < r.minOverheadMm + 150, std.overhead.clause,
    `Overhead ${inp.overheadMm} vs preliminary min ${r.minOverheadMm} mm`, `Raise shaft roof / overhead to ≥ ${r.minOverheadMm} mm.`);
  add('door-car', inp.doorW <= inp.carW - 100, inp.doorW > inp.carW - 300, 'Door/car interface (VERIFY)',
    `Door clear ${inp.doorW} mm in car width ${inp.carW} mm`, 'Narrow door or widen car/shaft.');
  if (inp.wheelchair) add('access', inp.doorW >= std.accessibility.minDoorW && inp.carW >= std.accessibility.minCarW && inp.carD >= std.accessibility.minCarD,
    false, std.accessibility.clause,
    `Wheelchair: door ${inp.doorW}/${std.accessibility.minDoorW}, car ${inp.carW}×${inp.carD} vs ${std.accessibility.minCarW}×${std.accessibility.minCarD} mm`,
    'Use accessible door/car sizes.');
  add('speed', inp.speedMs > 0 && inp.speedMs <= 10, inp.speedMs > 2.5, 'Speed category (VERIFY)',
    `Rated speed ${inp.speedMs} m/s`, 'Check drive, buffers, safety gear category for this speed.');
  add('stops', inp.stops >= 2, inp.stops > 30, 'Travel/stops (VERIFY)',
    `${inp.stops} stops, travel ${(r.travelMm / 1000).toFixed(2)} m`, 'Confirm roping/drive for travel.');
  if (inp.drive === 'traction-mr') add('mr', r.machineRoomAreaM2 >= 6, r.machineRoomAreaM2 < 9,
    'Machine room size (VERIFY)', `Machine room ${r.machineRoomAreaM2.toFixed(1)} m²`, 'Enlarge machine room / confirm layout clearances.');
  v.push({ id: 'data', status: 'WARNING', clause: std.notes[0], verify: true,
    message: `${std.name} data v${std.version} contains VERIFY values`, fix: 'Check against licensed standard + manufacturer layout before construction.' });
  return v;
}
export const hasFail = (v: Validation[]) => v.some((x) => x.status === 'FAIL');

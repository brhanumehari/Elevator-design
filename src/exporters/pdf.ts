import { DISCLAIMER, type ProjectInput, type Results, type Validation } from '../types';
/** Dependency-free multi-sheet PDF (A3 landscape 1191x842pt). Vector lines/text only.
 *  Draws a faithful schematic of every sheet from the same model;
 *  Phase 2 TODO: render full SVG path geometry into PDF operators. */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)').replace(/[^\x20-\x7E]/g, '?');
class Page {
  ops: string[] = [];
  rect(x: number, y: number, w: number, h: number, fill = false) { this.ops.push(`${x} ${y} ${w} ${h} re ${fill ? 'f' : 'S'}`); }
  line(x1: number, y1: number, x2: number, y2: number) { this.ops.push(`${x1} ${y1} m ${x2} ${y2} l S`); }
  text(x: number, y: number, size: number, s: string) { this.ops.push(`BT /F1 ${size} Tf ${x} ${y} Td (${esc(s)}) Tj ET`); }
  frame(inp: ProjectInput, title: string, sheet: string, override: boolean) {
    this.ops.push('0 0 0 RG 1.5 w'); this.rect(24, 24, 1143, 794);
    this.text(36, 52, 16, title); this.text(36, 34, 10, `${inp.projectName} | ${inp.client} | ${inp.location} | Rev ${inp.revision} | ${inp.date} | Sheet ${sheet}`);
    this.text(760, 52, 10, DISCLAIMER); if (override) this.text(430, 770, 20, 'OVERRIDE - FAILED RULES PRESENT');
  }
}
export function buildPdf(inp: ProjectInput, r: Results, vals: Validation[], override: boolean): Blob {
  const pages: Page[] = [];
  { // Plan
    const p = new Page(); p.frame(inp, 'PLAN - TYPICAL FLOOR', 'A-101', override);
    const s = Math.min(760 / (inp.shaftW + 400), 560 / (inp.shaftD + 400));
    const ox = 595 - (inp.shaftW * s) / 2, oy = 430 - (inp.shaftD * s) / 2;
    p.rect(ox - 200 * s, oy - 200 * s, (inp.shaftW + 400) * s, (inp.shaftD + 400) * s);
    p.rect(ox, oy, inp.shaftW * s, inp.shaftD * s);
    const cx = ox + ((inp.shaftW - inp.carW) / 2) * s, cy = oy + (inp.shaftD - 200 - inp.carD) * s;
    p.rect(cx, cy, inp.carW * s, inp.carD * s);
    p.text(cx + 8, cy + inp.carD * s / 2, 13, `CAR ${inp.carW}x${inp.carD} ${inp.ratedLoadKg}kg/${r.persons}p`);
    p.rect(ox + ((inp.shaftW - r.cwtW) / 2) * s, oy + 40 * s, r.cwtW * s, r.cwtD * s);
    p.text(ox, oy + inp.shaftD * s + 24, 12, `SHAFT ${inp.shaftW} x ${inp.shaftD} mm   DOOR ${inp.doorW}x${inp.doorH} ${inp.doorType}`);
    pages.push(p);
  }
  { // Section A-A
    const p = new Page(); p.frame(inp, 'SECTION A-A', 'A-201', override);
    const s = Math.min(520 / inp.shaftD, 620 / r.totalShaftHeightMm);
    const ox = 595 - (inp.shaftD * s) / 2, base = 110;
    p.rect(ox, base, inp.shaftD * s, r.totalShaftHeightMm * s);
    for (let i = 0; i < inp.stops; i++) { const y = base + (inp.pitDepthMm + i * inp.floorHeightMm) * s; p.line(ox - 60, y, ox, y); p.text(ox - 150, y, 10, i === 0 ? '+/-0.000' : `+${(i * inp.floorHeightMm / 1000).toFixed(3)}`); }
    p.rect(ox + 200 * s, base + inp.pitDepthMm * s, inp.carD * s, inp.carH * s);
    p.text(ox + 210 * s, base + (inp.pitDepthMm + inp.carH / 2) * s, 12, 'CAR');
    p.text(ox, base - 28, 12, `PIT ${inp.pitDepthMm}  TRAVEL ${r.travelMm}  OVERHEAD ${inp.overheadMm}  TOTAL ${r.totalShaftHeightMm} mm`);
    pages.push(p);
  }
  { // Data + validation
    const p = new Page(); p.frame(inp, 'GENERAL ARRANGEMENT DATA SHEET', 'A-001', override);
    const rows = [
      `Standard: ${inp.standardId}  Type: ${inp.elevatorType}  Drive: ${inp.drive}`,
      `Rated load ${inp.ratedLoadKg} kg (${r.persons} pers.)  Speed ${inp.speedMs} m/s  Stops ${inp.stops}`,
      `Car ${inp.carW}x${inp.carD}x${inp.carH}  Area ${r.carAreaM2.toFixed(2)} / max ${r.maxCarAreaM2.toFixed(2)} m2`,
      `Shaft ${inp.shaftW}x${inp.shaftD} (min ${r.minShaftW}x${r.minShaftD})  Pit ${inp.pitDepthMm} (min ${r.minPitMm})  O/H ${inp.overheadMm} (min ${r.minOverheadMm})`,
      `Door ${inp.doorW}x${inp.doorH} ${inp.doorType}  Buffer stroke ${r.bufferStrokeMm} mm  Rails ${r.railSize}`,
      `Reactions (preliminary, VERIFY): pit ${r.pitReactionKn} kN, beam ${r.machineBeamReactionKn} kN, hook ${r.hookLoadKn} kN`, '',
      ...vals.map((v) => `${v.status.padEnd(7)} ${v.message}  [${v.clause}]`),
    ];
    rows.forEach((row, i) => p.text(48, 760 - i * 22, 12, row));
    pages.push(p);
  }

  // Phase 2 detail sheets (schematic vector + key data from same model)
  const detailPages: [string, string, string[]][] = [
    ['CAR - PLAN & ELEVATIONS', 'A-301', [`Car ${inp.carW}x${inp.carD}x${inp.carH} mm, ${inp.ratedLoadKg} kg / ${r.persons} pers., area ${r.carAreaM2.toFixed(2)} m2`, `Door ${inp.doorW}x${inp.doorH} ${inp.doorType}, finish ${inp.interiorFinish}`, 'COP, handrail, mirror, lighting, ventilation: VERIFY']],
    ['LANDING DOOR & ENTRANCE DETAIL', 'A-302', [`Clear opening ${inp.doorW}x${inp.doorH} mm, ${inp.doorPanels} panel(s), panel approx ${r.doorPanelW} mm`, 'Frame, sill, header, fire rating, unlocking: VERIFY']],
    ['MACHINE ROOM / MACHINE & LOADS', 'A-401', [`Drive ${inp.drive}, room ${inp.machineRoomW}x${inp.machineRoomD} mm`, `Beam approx ${r.machineBeamReactionKn} kN, hook approx ${r.hookLoadKn} kN (preliminary, VERIFY)`, 'Clearances, access, ventilation: VERIFY']],
    ['PIT DETAIL', 'A-402', [`Pit ${inp.pitDepthMm} mm, buffer stroke ${r.bufferStrokeMm} mm, ${inp.bufferType}`, 'Ladder, drain, light/switch/stop, refuge: VERIFY']],
    ["BUILDER'S WORK / CIVIL", 'A-501', [`Shaft clear ${inp.shaftW}x${inp.shaftD}, pit ${inp.pitDepthMm}, overhead ${inp.overheadMm} mm`, `Landing openings approx ${inp.doorW + 200}x${inp.doorH + 200} mm (VERIFY)`, `Reactions prelim.: pit ${r.pitReactionKn} kN, beam ${r.machineBeamReactionKn} kN, hook ${r.hookLoadKn} kN`, 'Embedded plates, tolerances, waterproofing: VERIFY - do not cast until manufacturer layout approved']],
  ];
  for (const [title, sheet, lines] of detailPages) {
    const p = new Page(); p.frame(inp, title, sheet, override);
    p.rect(180, 220, 560, 420); p.rect(260, 300, 400, 260);
    lines.forEach((l, i) => p.text(80, 180 - i * 26, 13, l));
    pages.push(p);
  }
  // Assemble PDF objects
  const objs: string[] = [];
  objs.push('<< /Type /Catalog /Pages 2 0 R >>');
  const pageIds = pages.map((_, i) => 4 + i * 2);
  objs.push(`<< /Type /Pages /Kids [${pageIds.map((i) => `${i} 0 R`).join(' ')}] /Count ${pages.length} >>`);
  objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  pages.forEach((p, i) => {
    const stream = p.ops.join('\n');
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 1191 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`);
    objs.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });
  let pdf = '%PDF-1.4\n'; const offsets: number[] = [];
  objs.forEach((o, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
    offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('') +
    `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}

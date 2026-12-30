import { describe, it, expect } from 'vitest';
import { calculate, validate, maxCarArea, bufferStroke, hasFail } from './calc';
import { STANDARDS } from '../standards';
import { defaultInput } from '../types';
import { buildDxf } from '../exporters/dxf';
import { buildPdf } from '../exporters/pdf';
import { mmPerUnit, distMm } from '../drawing/measure';

const en = STANDARDS['en81-20'];
describe('standards table (VERIFY values)', () => {
  it('630 kg -> 1.66 m2 max, 8 persons', () => {
    expect(maxCarArea(en, 630)).toBeCloseTo(1.66);
    expect(calculate(defaultInput, en).persons).toBe(8);
  });
  it('interpolates between table rows', () => {
    const v = maxCarArea(en, 715); // halfway 630..800
    expect(v).toBeGreaterThan(1.66); expect(v).toBeLessThan(2.0);
  });
});
describe('calculate', () => {
  it('default 630kg example: area, travel, totals', () => {
    const r = calculate(defaultInput, en);
    expect(r.carAreaM2).toBeCloseTo(1.54);            // 1100x1400
    expect(r.travelMm).toBe(5 * 3200);
    expect(r.totalShaftHeightMm).toBe(1500 + 16000 + 4000);
    expect(r.minShaftW).toBe(1100 + 2 * 250);
  });
  it('buffer stroke grows with speed^2 and has a floor', () => {
    expect(bufferStroke(en, 0.5)).toBe(en.buffer.minStrokeMm);
    expect(bufferStroke(en, 2)).toBeGreaterThan(bufferStroke(en, 1));
  });
  it('through-car needs deeper shaft', () => {
    const a = calculate(defaultInput, en), b = calculate({ ...defaultInput, throughCar: true }, en);
    expect(b.minShaftD).toBeGreaterThan(a.minShaftD);
  });
});
describe('validate', () => {
  it('oversized car for rated load FAILS with a fix', () => {
    const inp = { ...defaultInput, carW: 2000, carD: 2000, shaftW: 2600, shaftD: 2600 };
    const v = validate(inp, en, calculate(inp, en));
    expect(hasFail(v)).toBe(true);
    expect(v.find((x) => x.id === 'car-area')?.status).toBe('FAIL');
    expect(v.every((x) => x.clause && x.fix)).toBe(true);
  });
  it('shallow pit FAILS', () => {
    const inp = { ...defaultInput, pitDepthMm: 600 };
    expect(validate(inp, en, calculate(inp, en)).find((x) => x.id === 'pit')?.status).toBe('FAIL');
  });
  it('default template has no FAIL', () => {
    expect(hasFail(validate(defaultInput, en, calculate(defaultInput, en)))).toBe(false);
  });
  it('always surfaces VERIFY data warning', () => {
    const v = validate(defaultInput, en, calculate(defaultInput, en));
    expect(v.some((x) => x.verify && x.status === 'WARNING')).toBe(true);
  });
});
describe('exporters', () => {
  it('DXF has layers, entities, disclaimer', () => {
    const dxf = buildDxf(defaultInput, calculate(defaultInput, en));
    for (const s of ['WALL', 'MECH', 'DIM', 'SECTION A-A', 'CAR ELEVATIONS', 'LANDING DOOR', 'MACHINE ROOM', 'PIT DETAIL', "BUILDER'S WORK", 'Preliminary drawing']) expect(dxf).toContain(s);
  });
  it('PDF is a valid multi-page header', async () => {
    const r = calculate(defaultInput, en);
    const blob = buildPdf(defaultInput, r, validate(defaultInput, en, r), false);
    const text = await blob.text();
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text).toContain('/Count 8'); // plan, section, data + 5 Phase 2 sheets
  });
});

describe('tap-to-measure scale', () => {
  it('plan: shaft width in svg units converts back to shaft mm', () => {
    const r = calculate(defaultInput, en);
    const mmPer = mmPerUnit('Plan typical', defaultInput, r)!;
    const s = Math.min(520 / (defaultInput.shaftW + 400), 400 / (defaultInput.shaftD + 400));
    expect(distMm({ x: 0, y: 0 }, { x: defaultInput.shaftW * s, y: 0 }, mmPer)).toBeCloseTo(defaultInput.shaftW);
  });
  it('GA/data sheet is not measurable', () => {
    expect(mmPerUnit('GA/Data', defaultInput, calculate(defaultInput, en))).toBeNull();
  });
});

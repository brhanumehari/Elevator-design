import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore, TEMPLATES, type Tab } from './store';
import { STANDARDS } from './standards';
import { calculate, validate, hasFail } from './engine/calc';
import { Plan } from './drawing/Plan';
import { Section } from './drawing/Section';
import { CarSheet, LandingDoor, MachineRoom, PitDetail, BuildersWork } from './drawing/DetailSheets';
import { Viewer } from './drawing/Viewer';
import { mmPerUnit } from './drawing/measure';
import { LAYERS } from './drawing/Sheet';
import { buildPdf } from './exporters/pdf';
import { buildDxf } from './exporters/dxf';
import { download, svgToPng } from './exporters/download';
import { saveProject, listProjects, deleteProject, type SavedProject } from './storage/projects';
import { STR } from './i18n';
import type { ProjectInput } from './types';

const SHEETS = ['GA/Data', 'Plan typical', 'Plan pit', 'Plan top', 'Section A-A', 'Section B-B', 'Car', 'Landing door', 'Machine room', 'Pit detail', "Builder's work"] as const;

function Num({ label, k, step = 10 }: { label: string; k: keyof ProjectInput; step?: number }) {
  const { input, set } = useStore();
  return <label className="field"><span>{label}</span>
    <input type="number" step={step} value={Number(input[k])}
      onChange={(e) => set({ [k]: Number(e.target.value) } as Partial<ProjectInput>)} /></label>;
}
function Txt({ label, k }: { label: string; k: keyof ProjectInput }) {
  const { input, set } = useStore();
  return <label className="field"><span>{label}</span>
    <input value={String(input[k])} onChange={(e) => set({ [k]: e.target.value } as Partial<ProjectInput>)} /></label>;
}
function Sel({ label, k, opts }: { label: string; k: keyof ProjectInput; opts: [string, string][] }) {
  const { input, set } = useStore();
  return <label className="field"><span>{label}</span>
    <select value={String(input[k])} onChange={(e) => set({ [k]: e.target.value } as Partial<ProjectInput>)}>
      {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
}
function Check({ label, k }: { label: string; k: keyof ProjectInput }) {
  const { input, set } = useStore();
  return <label className="check"><input type="checkbox" checked={Boolean(input[k])}
    onChange={(e) => set({ [k]: e.target.checked } as Partial<ProjectInput>)} /> {label}</label>;
}

export default function App() {
  const { input, set, tab, setTab, dark, toggleDark, layers, toggleLayer, load } = useStore();
  const [sheet, setSheet] = useState<typeof SHEETS[number]>('Plan typical');
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [measure, setMeasure] = useState(false);
  const drawingRef = useRef<HTMLDivElement>(null);
  const std = STANDARDS[input.standardId];
  const r = useMemo(() => calculate(input, std), [input, std]);
  const vals = useMemo(() => validate(input, std, r), [input, std, r]);
  const failed = hasFail(vals);
  const override = failed && input.overrideFailed;
  const canExport = !failed || input.overrideFailed;
  const t = STR[input.language];
  useEffect(() => { if (tab === 'projects') listProjects().then(setProjects); }, [tab]);

  const autoSize = () => {
    const row = [...std.typicalCars].sort((a, b) => Math.abs(a.ratedLoadKg - input.ratedLoadKg) - Math.abs(b.ratedLoadKg - input.ratedLoadKg))[0];
    if (row) set({ carW: row.carW, carD: row.carD, shaftW: row.shaftW, shaftD: row.shaftD, doorW: row.doorW,
      pitDepthMm: r.minPitMm, overheadMm: r.minOverheadMm });
  };
  const sheetEl = () => drawingRef.current?.querySelector('svg') as SVGSVGElement | null;
  const doExport = (kind: string) => {
    if (!canExport) { alert('A rule FAILS. Fix it, or tick override (sheets will be stamped).'); return; }
    const base = input.projectName.replace(/\W+/g, '_');
    if (kind === 'pdf') download(buildPdf(input, r, vals, override), `${base}_Rev${input.revision}.pdf`);
    if (kind === 'dxf') download(new Blob([buildDxf(input, r)], { type: 'application/dxf' }), `${base}.dxf`);
    if (kind === 'json') download(new Blob([JSON.stringify(input, null, 2)], { type: 'application/json' }), `${base}.json`);
    if (kind === 'svg' && sheetEl()) download(new Blob([new XMLSerializer().serializeToString(sheetEl()!)], { type: 'image/svg+xml' }), `${base}_${sheet}.svg`);
    if (kind === 'png' && sheetEl()) svgToPng(sheetEl()!, `${base}_${sheet}.png`);
  };

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <header><strong>Elevator Architect</strong>
        <span className={failed ? 'badge fail' : 'badge pass'}>{failed ? 'FAIL' : 'OK'}</span>
        <button onClick={toggleDark}>{dark ? '☀' : '🌙'}</button></header>
      <main>
        {tab === 'inputs' && <section>
          <div className="row">{TEMPLATES.map((tp) => <button key={tp.name} onClick={() => set(tp.patch)}>{tp.name}</button>)}
            <button className="primary" onClick={autoSize}>{t.autoSize}</button></div>
          <h3>1 · {t.project}</h3><div className="grid">
            <Txt label="Project" k="projectName" /><Txt label="Client" k="client" /><Txt label="Location" k="location" />
            <Txt label="Drawn by" k="drawnBy" /><Txt label="Revision" k="revision" /><Txt label="Date" k="date" />
            <Sel label="Units" k="units" opts={[['mm', 'mm'], ['inch', 'inch']]} />
            <Sel label="Language" k="language" opts={[['en', 'English'], ['am', 'አማርኛ']]} /></div>
          <h3>2 · {t.standardType}</h3><div className="grid">
            <Sel label="Standard" k="standardId" opts={Object.values(STANDARDS).map((s) => [s.id, s.name])} />
            <Sel label="Type" k="elevatorType" opts={[['passenger', 'Passenger'], ['hospital', 'Hospital/bed'], ['freight', 'Freight'], ['car', 'Car/vehicle'], ['panoramic', 'Panoramic'], ['dumbwaiter', 'Dumbwaiter']]} />
            <Sel label="Drive" k="drive" opts={[['traction-mrl', 'Traction MRL'], ['traction-mr', 'Traction + machine room'], ['hydraulic', 'Hydraulic']]} /></div>
          <h3>3 · {t.capacity}</h3><div className="grid">
            <Num label="Rated load (kg)" k="ratedLoadKg" step={50} /><Num label="Speed (m/s)" k="speedMs" step={0.1} />
            <Num label="Stops" k="stops" step={1} /><Num label="Floor-to-floor (mm)" k="floorHeightMm" /></div>
          <h3>4 · {t.shaftCar}</h3><div className="grid">
            <Num label="Shaft W" k="shaftW" /><Num label="Shaft D" k="shaftD" />
            <Num label="Pit depth" k="pitDepthMm" /><Num label="Overhead" k="overheadMm" />
            <Num label="Car W" k="carW" /><Num label="Car D" k="carD" /><Num label="Car H" k="carH" />
            <Num label="Wall thickness" k="wallThicknessMm" /><Num label="Cars/shaft" k="carsPerShaft" step={1} />
            <Sel label="Counterweight" k="cwtPosition" opts={[['rear', 'Rear'], ['side', 'Side']]} />
            <Txt label="Interior finish" k="interiorFinish" /></div>
          <h3>5 · {t.doors}</h3><div className="grid">
            <Sel label="Door type" k="doorType" opts={[['center', 'Center-opening'], ['side-2', '2-panel side'], ['telescopic', 'Telescopic']]} />
            <Num label="Door clear W" k="doorW" /><Num label="Door H" k="doorH" /><Num label="Panels" k="doorPanels" step={1} />
            <Num label="Machine room W" k="machineRoomW" /><Num label="Machine room D" k="machineRoomD" />
            <Txt label="Guide rail" k="guideRail" /><Txt label="Buffer type" k="bufferType" /></div>
          <div className="row"><Check label="Wheelchair" k="wheelchair" /><Check label="Fire service" k="fireService" />
            <Check label="Through-car (2nd entrance)" k="throughCar" /></div>
          <p className="note">{std.notes.join(' ')}</p>
        </section>}

        {tab === 'results' && <section>
          <div className="grid cards">
            {[['Persons', r.persons], ['Car area', `${r.carAreaM2.toFixed(2)} / ${r.maxCarAreaM2.toFixed(2)} m²`],
              ['Min shaft', `${r.minShaftW}×${r.minShaftD}`], ['Min pit', r.minPitMm], ['Min overhead', r.minOverheadMm],
              ['Travel', `${(r.travelMm / 1000).toFixed(2)} m`], ['Buffer stroke', `${r.bufferStrokeMm} mm`],
              ['Rails', r.railSize], ['Pit reaction', `≈${r.pitReactionKn} kN`], ['Beam / hook', `≈${r.machineBeamReactionKn} / ${r.hookLoadKn} kN`]
            ].map(([k, v]) => <div className="card" key={String(k)}><small>{k}</small><strong>{v}</strong></div>)}
          </div>
          {vals.map((v) => <div key={v.id} className={`rule ${v.status.toLowerCase()}`}>
            <strong>{v.status}</strong> {v.message}<br /><small>{v.clause} — Fix: {v.fix}</small></div>)}
          {failed && <label className="check warn"><input type="checkbox" checked={input.overrideFailed}
            onChange={(e) => set({ overrideFailed: e.target.checked })} />
            Override failed rules (every sheet will be stamped OVERRIDE)</label>}
        </section>}

        {(tab === 'drawings' || tab === 'export') && <section>
          <div className="row scroll">{SHEETS.map((s) => <button key={s} className={s === sheet ? 'primary' : ''} onClick={() => setSheet(s)}>{s}</button>)}</div>
          <div className="row">{LAYERS.map((l) => <button key={l} className={layers.has(l) ? 'chip on' : 'chip'} onClick={() => toggleLayer(l)}>{l}</button>)}
            <button className={measure ? 'chip on' : 'chip'} onClick={() => setMeasure((m) => !m)}>📏 {t.measure}</button></div>
          <Viewer innerRef={drawingRef} measure={measure} mmPer={mmPerUnit(sheet, input, r)}>
            {sheet === 'Plan typical' && <Plan inp={input} r={r} layers={layers} override={override} />}
            {sheet === 'Plan pit' && <Plan inp={input} r={r} level="pit" layers={layers} override={override} />}
            {sheet === 'Plan top' && <Plan inp={input} r={r} level="top" layers={layers} override={override} />}
            {sheet === 'Section A-A' && <Section inp={input} r={r} axis="A" layers={layers} override={override} />}
            {sheet === 'Section B-B' && <Section inp={input} r={r} axis="B" layers={layers} override={override} />}
            {sheet === 'Car' && <CarSheet inp={input} r={r} layers={layers} override={override} />}
            {sheet === 'Landing door' && <LandingDoor inp={input} r={r} layers={layers} override={override} />}
            {sheet === 'Machine room' && <MachineRoom inp={input} r={r} layers={layers} override={override} />}
            {sheet === 'Pit detail' && <PitDetail inp={input} r={r} layers={layers} override={override} />}
            {sheet === "Builder's work" && <BuildersWork inp={input} r={r} layers={layers} override={override} />}
            {sheet === 'GA/Data' && <div className="ga"><h3>General arrangement — data sheet</h3>
              <p>{input.projectName} · {std.name} · {input.ratedLoadKg} kg / {r.persons} pers. · {input.speedMs} m/s · {input.stops} stops</p>
              <p>Car {input.carW}×{input.carD}×{input.carH} · Shaft {input.shaftW}×{input.shaftD} · Pit {input.pitDepthMm} · Overhead {input.overheadMm} · Door {input.doorW}×{input.doorH}</p>
              {vals.map((v) => <p key={v.id}><strong>{v.status}</strong> {v.message}</p>)}
              <p className="note">Preliminary drawing, to be verified by a qualified engineer.</p></div>}
          </Viewer>
          {tab === 'export' && <div className="row">
            {['pdf', 'dxf', 'svg', 'png', 'json'].map((k) => <button key={k} className="primary" disabled={!canExport} onClick={() => doExport(k)}>Export {k.toUpperCase()}</button>)}
            {!canExport && <p className="note">{t.exportBlocked}</p>}
          </div>}
        </section>}

        {tab === 'projects' && <section>
          <button className="primary" onClick={async () => { await saveProject(input); setProjects(await listProjects()); }}>{t.save}</button>
          <label className="check">{t.importJson}
            <input type="file" accept="application/json" onChange={async (e) => {
              const f = e.target.files?.[0]; if (!f) return;
              try { const parsed = JSON.parse(await f.text()); load({ ...input, ...parsed }); }
              catch { alert('Invalid JSON project file'); }
            }} /></label>
          {projects.map((p) => <div className="rule" key={p.id}><strong>{p.input.projectName}</strong> {p.savedAt.slice(0, 10)}
            <div className="row"><button onClick={() => load(p.input)}>Open</button>
              <button onClick={async () => { await deleteProject(p.id); setProjects(await listProjects()); }}>Delete</button></div></div>)}
          {!projects.length && <p className="note">{t.noProjects}</p>}
        </section>}
      </main>
      <nav>{([['inputs', t.inputs], ['results', t.results], ['drawings', t.drawings], ['export', t.export], ['projects', t.projects]] as [Tab, string][])
        .map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</nav>
    </div>
  );
}

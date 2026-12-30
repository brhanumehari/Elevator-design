# Architecture (confirmed for Phase 1)

Offline-first, no backend, no login. One parametric model drives every sheet:
`Inputs -> calc-engine (pure TS) -> Results + Validation[] -> drawing-engine (SVG) -> exporters`

```
src/
  standards/   versioned JSON data + loader. NO code logic, every value carries clause + verify flag.
  engine/      pure functions: calculate(input, standard) -> results; validate() -> PASS/WARN/FAIL.
               No DOM, no React. Unit-tested (calc.test.ts).
  drawing/     parametric SVG components. Props = input+results only. No hardcoded dimensions:
               every coordinate is derived from mm values through one scale transform.
               Layers are <g data-layer="WALL|STEEL|MECH|DIM|TEXT|HIDDEN|CENTER">.
  exporters/   pdf.ts (dependency-free multi-sheet PDF writer), dxf.ts (layered DXF R12 ASCII),
               download.ts (SVG/PNG/JSON via Blob). Exporters read the same model, never the DOM
               except PNG/SVG serialisation of the rendered sheet.
  storage/     IndexedDB wrapper (projects store). Falls back to localStorage if IDB unavailable.
  store.ts     Zustand store: input, tab, theme, layers, override flag. Results are derived, not stored.
  App.tsx      mobile shell: bottom tabs Inputs|Results|Drawings|Export|Projects, live preview.
  i18n.ts      en + am dictionaries (Amharic strings are starter translations — VERIFY with a native speaker).
```

## Standards-data schema
See `docs/STANDARDS_SCHEMA.md`. Rule: a value without a verified clause MUST set `"verify": true`
and the UI/validation surfaces it as VERIFY. Nothing is silently invented.

## Phases
- Phase 1 (this delivery): engine + validation, Plan (typical/pit/top via level selector),
  Section A-A + B-B, GA/data sheet, PDF + DXF + SVG + PNG + JSON export, templates, IDB projects.
- Phase 2 (done): car, landing-door, machine-room, pit detail, builder's-work sheets in
  src/drawing/DetailSheets.tsx, wired into SHEETS, PDF (8 pages) and DXF detail blocks.
- Phase 3: tap-to-measure, full i18n, signed APK/AAB release pipeline, licensed standards data pack.

## Safety gate
If any validation is FAIL, Export is blocked unless the user ticks "override", and then every
sheet + PDF page is stamped `OVERRIDE — FAILED RULES PRESENT` plus the standing disclaimer:
"Preliminary drawing, to be verified by a qualified engineer".

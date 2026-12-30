# Elevator Architect (Phase 1 + 2 + 3)

Offline-first elevator general-arrangement generator: inputs → standards validation
(PASS/WARNING/FAIL with clause + fix) → parametric SVG plan/sections → PDF/DXF/SVG/PNG/JSON.
React + TypeScript + Vite + Zustand + Capacitor. No backend, no login; projects in IndexedDB.

> ⚠️ **Preliminary drawing, to be verified by a qualified engineer.**
> Standards data ships with `verify: true` flags — replace from licensed copies of
> EN 81-20/50, ISO 4190, ASME A17.1/CSA B44, IS 14665 and the chosen manufacturer's
> layout before any construction use. Pit/overhead/reactions are manufacturer-dependent.

## Run (desktop)
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # vitest: calc engine + exporters
npm run build      # dist/ (static, works offline once loaded)
```

## Termux (Android, no root) — see TERMUX.md
Short version: `pkg install nodejs git`, clone/copy project, `npm install`, `npm run dev -- --host`.
Building an APK **inside Termux** is not practical (no Android SDK/Gradle toolchain support);
build the APK on any PC/CI with Android Studio or the Capacitor CLI, or use the PWA-style
`dist/` build on the phone. TERMUX.md lists every command for both routes honestly.

## Add a standard
1. Copy `src/standards/en81-20.json` → `src/standards/<id>.json` (schema: docs/STANDARDS_SCHEMA.md).
2. Fill values **only** from a licensed copy; keep `verify:true` until checked.
3. Register it in `src/standards/index.ts` and add the id to `StandardId` in `src/types.ts`.

## Add a drawing sheet (Phase 2 pattern)
1. New parametric component in `src/drawing/` taking `{inp, r, layers, override}` — derive every
   coordinate from mm inputs (see Plan.tsx), wrap in `<Sheet>` for frame/title block/disclaimer.
2. Add its name to `SHEETS` in `src/App.tsx` and render it in the viewer switch.
3. Add its entities to `src/exporters/dxf.ts` / a page in `src/exporters/pdf.ts`.

## Known limitations (Phase 1+2+3)
- Sheets delivered: GA/data, plan (typical/pit/top), section A–A, section B–B, car plan+elevations,
  landing-door/entrance detail, machine-room/machine loads, pit detail, builder's-work/civil.
  PDF = 8 sheets; DXF includes plan, section and all Phase 2 detail blocks.
- PDF is a dependency-free vector schematic (plan/section/data), not a pixel copy of the SVG.
- Reactions, pit/overhead minima, buffer stroke, rail size are preliminary estimates (VERIFY).
- Phase 3: pinch-zoom/pan gestures, tap-to-measure (per-sheet scale; disabled on GA/machine sheets),
  PWA manifest + offline service worker, JSON project import, expanded Amharic UI strings,
  GitHub Actions CI + signed APK/AAB pipeline (RELEASE.md).
- Amharic strings are starter translations (VERIFY). ISO/IS data files are starter copies (VERIFY).

## Verification checklist for a licensed engineer
- [ ] Every `verify:true` value checked against the licensed standard edition for the jurisdiction
- [ ] Manufacturer layout drawing reconciled (clearances, CWT, rails, brackets, machine, buffers)
- [ ] Pit refuge, headroom/refuge, overspeed/buffer, safety gear, fire/accessibility requirements
- [ ] Structural reactions & builder's openings confirmed by structural engineer
- [ ] Door/landing fire rating, sill, header, shaft ventilation/lighting, drainage, ladder
- [ ] Travel, roping, drive duty, seismic/wind (panoramic), electrical supply & controls

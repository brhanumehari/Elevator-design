# Standards JSON schema

One file per standard edition: `src/standards/<id>.json`, registered in `src/standards/index.ts`.

```jsonc
{
  "id": "en81-20", "name": "EN 81-20", "edition": "2020", "version": "0.1.0",
  "units": "mm-kg-ms",
  "carAreaTable": [           // rated load -> maximum available car area
    { "ratedLoadKg": 630, "persons": 8, "maxCarAreaM2": 1.66,
      "clause": "EN 81-20 Table 6 (VERIFY subclause in licensed copy)", "verify": true }
  ],
  "typicalCars": [            // ISO 4190-1 style preferred car/shaft/door combinations
    { "ratedLoadKg": 630, "carW": 1100, "carD": 1400, "shaftW": 1600, "shaftD": 1700,
      "doorW": 800, "clause": "ISO 4190-1 (VERIFY)", "verify": true }
  ],
  "clearances": { "carToShaftSideMm": 250, "carRearToCwtMm": 300, "doorSideMm": 200,
                  "clause": "Manufacturer / EN 81-20 5.2 (VERIFY)", "verify": true },
  "pit":      { "baseMm": 1100, "perSpeedMm": 200, "clause": "VERIFY vs manufacturer + refuge rules", "verify": true },
  "overhead": { "refugeMm": 1000, "topClearanceMm": 600, "clause": "EN 81-20 refuge space (VERIFY)", "verify": true },
  "buffer":   { "strokePerSpeedMm": 135, "minStrokeMm": 65, "clause": "VERIFY buffer type/stroke", "verify": true },
  "accessibility": { "minDoorW": 900, "minCarW": 1100, "minCarD": 1400, "clause": "EN 81-70 (VERIFY)", "verify": true },
  "notes": ["TODO: replace every verify:true value from a licensed copy before production use."]
}
```

Adding a standard = add JSON + one line in `index.ts`. Adding a rule = one entry in
`validate()` in `src/engine/calc.ts` returning `{id, status, clause, message, fix}`.
ASME A17.1 / IS 14665 files follow the identical schema (values converted to mm/kg internally;
display units are a UI concern only).

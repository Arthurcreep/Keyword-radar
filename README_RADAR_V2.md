# Radar v2 files

## Files

- `radar.js` — final market-level radar aggregator.
- `README_RADAR_V2.md` — this guide.

## Required input

Before running:

```bash
node validate_seeds.js
```

It must create:

```text
seed_validation_report.json
```

## Run final radar

```bash
node radar.js
```

Output:

```text
radar_final.json
```

## Recommended package.json script

Add:

```json
"radar": "node radar.js"
```

Then run:

```bash
npm run radar
```

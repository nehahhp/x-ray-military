# Life Path Financial X-Ray

A military-focused financial life choice simulator that helps service members, families, counselors, and educators visualize how career and life decisions interact over time.

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (typically `http://localhost:5173`).

## Build & deploy

```bash
npm run build
```

Static output is written to `dist/`. Deploy to any static host:

- **Netlify / Vercel**: connect the repo and set build command to `npm run build`, publish directory to `dist`
- **GitHub Pages**: run `npm run build` and publish the `dist` folder
- **Preview locally**: `npm run preview`

No backend or environment variables required.

## Architecture

```
src/
├── App.tsx                 # State orchestration, derived projections
├── data/                   # Career paths, life choice presets
├── types/financial.ts      # Shared TypeScript models
├── utils/
│   ├── financialModel.ts   # Pure projection math (single source of truth)
│   ├── riskEngine.ts       # Transparent 0–100 risk scoring
│   ├── recommendationEngine.ts  # Explainable rule-based suggestions
│   ├── scenarioStorage.ts  # localStorage persistence
│   └── scenarioComparison.ts
└── components/             # Focused UI panels
```

Financial calculations live in one place (`financialModel.ts`). Components receive computed data and render — no duplicated math in the UI layer.

## Key features

- Enlisted / Officer career paths with editable income and expenses
- Drag-and-drop life events (college, house, car, marriage, child, divorce, emergency)
- Cashflow timeline chart with projected net worth (8% investment assumption)
- Financial X-Ray diagnostic panel
- Risk score (0–100) with explained factors
- Actionable recommendations
- Scenario save / load / compare via localStorage
- Print-friendly summary report

## Disclaimer

Income, BAH, TSP, and pension placeholders are illustrative for education — not official military pay data.

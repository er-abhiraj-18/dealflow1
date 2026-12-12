# DealFlow — Verifiable B2B Partner Matching

DealFlow is a plain-language B2B matching platform for Indian SMEs. Every match on the page runs live in the browser against a seeded dataset of **120 fictional Indian companies** with transparent hard-constraint exclusion and weighted scoring.

## Key Files

- `src/data/companies.js` — 120 fictional Indian SMEs including **Aarya's Food Store** (Bhopal), 7 pouch/packaging suppliers (3 fully qualifying + 4 failing region, certification, MOQ, and max capacity), and snack contract-manufacturing buyers (including a two-sided match).
- `src/lib/matching.js` — Transparent hard-constraint filter (`region`, `certifications`, `minOrderQty`, `maxMonthlyCapacity`), weighted 0–100 scorer (`capability 40 + commercial 25 + location 10 + twoSided 15 + trust 10`), trust score formula, and editable introduction generator.
- `src/data/testQueries.js` — 20 hand-labelled B2B test queries and `runEvaluationSuite(companies)` which computes live **Constraint Accuracy**, **Match Precision@5**, and **Time to First Qualified Match**.

## How to Run the 20-Query Test

### 1. In the Browser
1. Open the DealFlow web app and scroll to **Check our numbers** (`#proof`).
2. Click **"Run the test yourself"** to execute all 20 queries live in the browser and inspect the pass/fail table.

### 2. From the Command Line (Node.js)
Run the evaluation suite directly from the repository root:

```bash
node --input-type=module -e "import { COMPANIES } from './src/data/companies.js'; import { runEvaluationSuite } from './src/data/testQueries.js'; const r = runEvaluationSuite(COMPANIES); console.log({ passed: r.passedCount + '/' + r.queryCount, constraintAccuracy: r.constraintAccuracy + '%', meanPrecisionAt5: r.meanPrecisionAt5 + '%', avgTimeMs: r.avgTimeMs }); console.table(r.rows);"
```

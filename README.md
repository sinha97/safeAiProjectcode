# Service Pulse

Service Pulse is a morning operations dashboard built with React, Node.js, Express, and MongoDB. It turns 30 days of imperfect service telemetry across eight services into a clear view for deciding where to focus first.

## Quick start

Requires Node.js 20+ (`npm install` once if dependencies are not installed):

```sh
npm install && npm start
```

Open [http://localhost:3000](http://localhost:3000).

- If `MONGODB_URI` is unset (no `.env`), the server starts an in-memory MongoDB instance via `mongodb-memory-server` and seeds it automatically from `backend/data/service-usage.json`.
- To connect to an external MongoDB cluster, copy `.env.example` to `.env` and set `MONGODB_URI` (`MONGODB_DATABASE` defaults to `service_pulse`). `.env` is ignored by Git.

### Development & Docker

- **Development (HMR + API proxy):**
  ```sh
  npm run dev
  ```
  Vite serves React at [http://localhost:5173](http://localhost:5173) and proxies `/api` requests to the Express server on port 3000.

- **Docker Compose (persistent MongoDB):**
  ```sh
  MONGODB_URI=mongodb://mongo:27017 docker compose up --build
  ```
  MongoDB data persists in the `mongo-data` Docker volume.

## What the dashboard provides

- **Key decision metrics:** Total request volume, volume-weighted error rate (compared against a 0.50% watch threshold), observed infrastructure spend (noting how many valid cost entries are included), and median daily p95 latency.
- **Automatic watch:** Highlights the service whose daily error rate rose most between the first and second halves of the selected period (for the full window, `search` rises `+1.01 pp` to `1.14%`), with a one-click filter button to inspect it.
- **Daily error rate chart:** Chronological bar chart with a dynamic Y-axis scale so elevated service spikes remain unclipped, plus hover tooltips and screen-reader summaries.
- **Sortable service breakdown table:** Sort by service name, requests, error rate, median p95, spend, or half-period change (`Δ`), with per-service sparklines and click-to-filter service rows.
- **Filters:** Filter by service, date range (`From` / `To`), and text search (`service` or `region`), with client-side date range validation and one-click reset.

## Data flow

```text
Bundled JSON → cleanup and validation → Mongoose Usage model → MongoDB daily_usage
                                                            ↓
React dashboard ← Express API ← filtered MongoDB queries and summaries
```

On startup, `backend/server.js` seeds `daily_usage` from `backend/data/service-usage.json` only when the collection is empty; subsequent starts read the existing documents.

## Data cleanup & rough edges handled

Cleaning the 241 raw records produces 239 normalized daily records (`backend/src/services/data.js`):

- **Casing & same-day collisions:** `date`, `service` (lowercased), and `region` are trimmed and normalized. Distinct records that collapse onto the same `(date, service, region)` (such as `2026-10-19` `Payments-API` and `payments-api`) have requests, errors, and valid costs summed; their `p95_ms` is marked unavailable (`null`) because separate percentiles cannot be combined accurately.
- **Exact duplicates:** Identical normalized rows (e.g., duplicate `2026-10-12` `payments-api`) are deduplicated and counted once.
- **Missing & invalid values:** Two `null` p95 readings (`2026-10-05` `media-resize`, `2026-10-15` `auth-api`) and one negative cost (`2026-10-09` `search`: `-130.28`) are set to `null` and excluded from latency/spend aggregations while keeping the row's request and error counts.
- **Missing day:** One `web-gateway` day (`2026-10-19`) is absent from the source dataset; no synthetic rows are invented.
- **Aggregations:** Error rate is volume-weighted (`total errors / total requests`), per-day service trends sum `{ requests, errors }` per date before computing rates, latency is the median of observed daily p95 readings, and spend sums observed nonnegative costs rounded to cents.

## API

- `GET /api/health` — checks the MongoDB connection (`{ status, database }`).
- `GET /api/usage` — returns `{ rows, summary, services }` from MongoDB.
  - Optional query parameters: `service`, `from`, `to`, and `q` (case-insensitive match on `service` or `region`).
  - Example: `/api/usage?service=search&from=2026-10-10&to=2026-10-30`

## Project structure

```text
api/
  health.js                    Vercel serverless health endpoint
  usage.js                     Vercel serverless usage endpoint
client/
  index.html
  package.json                 ESM config for frontend unit tests
  src/
    App.jsx                    Dashboard page composition and filter state
    main.jsx                   React entry point
    api/
      usageApi.js              API client and query parameter builder
    components/
      DailyErrorChart.jsx      Daily error rate bar chart with dynamic scale
      FilterBar.jsx            Service, date-range, search, and reset controls
      KpiStrip.jsx             Summary KPI cards
      ServiceTable.jsx         Sortable service breakdown table
      Sparkline.jsx            Inline SVG trend sparkline
      TopBar.jsx               Header bar and reporting window indicator
      WatchCard.jsx            Automatic half-period deterioration alert
    constants/
      dashboard.js             Default filters, thresholds, and sort defaults
    hooks/
      useUsageData.js          Debounced API fetch with abort & date validation
    styles/
      tokens.css               Design tokens and typography imports
      base.css                 Reset, focus indicators, and accessibility helpers
      dashboard.css            Layout, components, and responsive rules
    utils/
      formatters.js            Number, currency, latency, and date formatting
      usageTransforms.js       Chart scaling, sparkline series, and table sorting
  test/
    usageTransforms.test.mjs   Unit tests for frontend transforms and formatters
backend/
  server.js                    Startup, database connection, and initial seed
  data/service-usage.json      Bundled source dataset
  src/
    app.js                     Express app and built frontend hosting
    config/database.js         Mongoose connection and local Mongo fallback
    controllers/usageController.js
    middleware/errorHandler.js
    models/Usage.js            Mongoose schema, validation, index, and virtual
    routes/usageRoutes.js
    services/data.js           Cleanup and dashboard summaries
    services/usageService.js   MongoDB seeding and filtered reads
  test/
    data.test.js               Cleanup and summary unit tests
    usageModel.test.js         Mongoose schema and virtual validation test
package.json                   Run, build, and test scripts
vercel.json                    Vercel build, output directory, and API rewrites
vite.config.mjs                Frontend build and development API proxy
docker-compose.yml             App and persistent local MongoDB services
```

## Tests

Run all 11 backend and frontend unit tests with:

```sh
npm test
```

## One improvement I would make next

I would add service-level SLO targets (for error rate and p95 latency) and surface budget burn against those targets. The current watch spots relative deterioration within the selected window, whereas per-service SLOs tell an operations lead immediately whether a service is breaching its expected operating envelope even when its rate is steady (such as `reports` hovering near `1.0%` error rate and `~964 ms` p95).

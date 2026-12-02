# Service Pulse

Service Pulse is a morning operations dashboard built with React, Node.js, Express, and MongoDB. It summarizes service volume, error rate, spend, and latency, with service, date-range, and search filters.

## Data flow

```text
Bundled JSON → cleanup and validation → Mongoose Usage model → MongoDB daily_usage
                                                            ↓
React dashboard ← Express API ← filtered MongoDB queries and summaries
```

The API reads dashboard data from MongoDB. On startup, it seeds the collection from the bundled JSON only when the collection is empty; subsequent starts read the existing documents. The current database is `service_pulse` and its collection is `daily_usage`.

## Project structure

```text
client/
  index.html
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
    data.test.js
    usageModel.test.js
package.json                   Run, build, and test scripts
vite.config.mjs                Frontend build and development API proxy
docker-compose.yml             App and persistent local MongoDB services
```

## Run the app

Requires Node.js 20+. Install dependencies once:

```sh
npm install
```

Then start the app:

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000). A local `.env` can hold the MongoDB URI and is ignored by Git. Copy `.env.example` to `.env` and set `MONGODB_URI`; `MONGODB_DATABASE` defaults to `service_pulse`.

When `MONGODB_URI` is unset, the server starts a temporary MongoDB instance and seeds it with the bundled data. The temporary database is recreated on restart and its MongoDB binary downloads the first time it runs.

### Development

```sh
npm run dev
```

Vite serves React at [http://localhost:5173](http://localhost:5173) and proxies `/api` to the Node server on port 3000.

### Docker Compose

To run with the persistent MongoDB container instead of the cluster in `.env`:

```sh
MONGODB_URI=mongodb://mongo:27017 docker compose up --build
```

MongoDB data is stored in the `mongo-data` Docker volume.

## Mongoose model

`backend/src/models/Usage.js` maps the usage documents to the `daily_usage` collection. It validates the date, normalized service name, region, request/error counts, nonnegative p95 latency, and nonnegative cost. A unique compound index on `(date, service, region)` prevents duplicate daily records. The `errorRate` virtual derives errors divided by requests.

## API

- `GET /api/health` checks the MongoDB connection.
- `GET /api/usage` returns `{ rows, summary, services }` from MongoDB.
- Optional filters: `service`, `from`, `to`, and `q` (matches service name or region).

Example: `/api/usage?service=search&from=2026-10-10&to=2026-10-30`.

## Data cleanup

- Service labels are trimmed and lowercased. Distinct records that collapse to one day/service/region have requests, errors, and costs combined; their p95 is unavailable because separate percentile values cannot be combined.
- Exact duplicate rows are counted once. One web-gateway day is missing from the input; no missing metrics are invented.
- Two missing p95 values and one negative cost are treated as unavailable. The row’s request and error counts are retained.
- Error rate is total errors divided by total requests. Latency is the median of observed daily p95 readings. Spend sums observed nonnegative costs.

Run the backend and frontend unit tests with `npm test`.

## One improvement I would make next

I would add service-level SLO targets and compare error rate and latency to those targets. The current watch spots deterioration within the selected period but cannot tell whether a service is outside its expected operating range.

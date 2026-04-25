# MetricForge — Premium BI Dashboard

<p align="center">
  <img src="public/logo.png" alt="MetricForge Logo" width="80" />
</p>

<p align="center">
  <b>Enterprise-grade Data Intelligence. Zero-config AI Insights. Pitch-black Aesthetic.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Recharts-3-22B5BF?logo=chartdotjs&logoColor=white" alt="Recharts" />
  <img src="https://img.shields.io/badge/Framer_Motion-12-EA5?
C=0&logo=framer&logoColor=white" alt="Framer Motion" />
</p>

---

## Overview

**MetricForge** is a high-performance, dark-themed Business Intelligence dashboard engineered for instant data ingestion and autonomous insight generation. Built on React 19 and Vite, it features a pitch-black "Tesla/Apple" design language where data— not chrome —takes center stage.

Drop any **CSV** or **XLSX/XLS** file onto the upload zone, and MetricForge automatically:

- Detects schema types (Numeric, Categorical, Temporal)
- Normalizes malformed fields
- Generates dynamic KPIs and statistical aggregates
- Renders responsive, interactive charts (Area, Bar, Composed Correlation, Donut)
- Detects statistical anomalies via Standard Deviation
- Runs lightweight linear-regression forecasting
- Produces human-readable, AI-style business insights

Export the entire dashboard to a print-ready PDF without losing a single pixel of the dark aesthetic.

---

## Features

- **Drag & Drop Upload** — Multi-file support with animated processing states (`.csv`, `.xlsx`, `.xls`).
- **Auto Schema Detection** — No manual mapping. The engine inspects the first 50 rows to classify columns as Numeric, String, or Date.
- **Intelligent Multi-File Join** — Upload multiple sheets; MetricForge auto-joins them via shared columns (`id`, `key`, `date` precedence).
- **Live Telemetry Visualization** —
  - Volume Trajectory (Area Chart)
  - Distribution Analysis (Bar Chart)
  - Correlation Overlay (Composed Bar + Line)
  - Market Share Composition (Donut Chart)
- **Anomaly Detection** — Flags outliers beyond `2σ` of the mean with row-level detail.
- **ML Forecasting** — Linear regression engine predicts the next 3 operational cycles.
- **Data Quality Score** — Real-time integrity meter accounting for missing values and duplicate rows.
- **MetricForge AI Panel** — Auto-generated executive summaries and critical alerts.
- **Story Mode** — Full-screen executive briefing that walks through every insight like a slide deck.
- **PDF Export** — Browser-native print-to-PDF at 55% zoom to fit all premium cards onto A4 Portrait with exact color fidelity.
- **Responsive 3-Pane Layout** — Collapsible sidebars on mobile, fixed workspaces on desktop.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 19 (StrictMode) |
| Bundler | Vite 8 |
| Styling | Tailwind CSS 4 + Custom `@layer` utilities |
| Charts | Recharts 3 (ResponsiveContainer, AreaChart, BarChart, PieChart, ComposedChart) |
| Animations | Framer Motion |
| Grid Layout | react-grid-layout (WorkspaceGrid) |
| File Parsing | SheetJS (xlsx) |
| PDF Engine | Native `@media print` + `html2canvas` (bundled) |
| Icons | Lucide React |
| PDF Export | `window.print()` with custom dark-theme print stylesheet |

---

## Project Structure

```
premium-bi-dashboard/
├── public/
│   ├── favicon.png
│   ├── favicon.svg
│   ├── icons.svg
│   └── logo.png
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx              # Legacy static KPI view
│   │   ├── Footer.jsx                 # Minimal copyright footer
│   │   ├── UploadEngine.jsx           # Legacy single-file upload UI
│   │   ├── upload/
│   │   │   └── UploadZone.jsx         # Main drag-drop landing page
│   │   └── dashboard/
│   │       ├── ChartEngine.jsx        # All Recharts visualizations
│   │       ├── DashboardCore.jsx      # Static command-center layout
│   │       ├── DashboardManager.jsx   # 3-pane orchestrator (Header / Sidebar / Canvas / AI Panel)
│   │       ├── IntelligencePanel.jsx  # Right-rail AI insights & schema mapping
│   │       ├── StoryMode.jsx          # Full-screen insight slideshow
│   │       └── WorkspaceGrid.jsx      # Draggable react-grid-layout workspace
│   ├── utils/
│   │   ├── AdvancedAnalytics.js       # Schema detection, normalization, KPI math, trend calc
│   │   ├── DataEngine.js             # Legacy 10-row sample analyzer
│   │   ├── DataParser.js             # XLSX FileReader wrapper + aggregations
│   │   ├── NexusEngine.js            # Core engine: multi-file read, auto-join, anomaly detection, forecast, insights
│   │   └── NexusIntelligence.js      # Quality scoring, outlier detection, human insights
│   ├── App.jsx                        # Root state machine (Upload ↔ Dashboard)
│   ├── main.jsx                       # ReactDOM root entry
│   └── index.css                      # Global dark theme, custom scrollbar, print media queries
├── index.html
├── vite.config.js                     # react-grid-layout CommonJS fix
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

---

## Core Modules Deep Dive

### `NexusEngine.js`
The brain of the application. Responsible for:
- `processMultipleFiles(files)` — Reads each file via `FileReader` + `XLSX`.
- `autoJoinDatasets(datasets)` — Performs left-joins across uploaded files using the most probable shared key.
- `detectSchema(data)` — Classifies every column into `numeric`, `categorical`, or `temporal`.
- `assessDataQuality(data, schema)` — Computes a percentage score from missing-cell ratios.
- `detectAnomalies(data, targetColumn)` — Flags values outside `Mean ± 2σ`.
- `generateForecast(data, numCol)` — Simple linear regression (`y = mx + c`) projecting 3 future data points.
- `generateInsights(...)` — Composes natural-language bullet points for the AI Panel.

### `NexusIntelligence.js`
A companion analytics library offering:
- `assessDataQuality(...)` — Duplicate-row penalization on top of missing-value scoring.
- `detectAnomalies(...)` — Returns spike/drop classifications with deviation magnitude (e.g. `3.2σ`).
- `generateHumanInsights(...)` — Temporal growth analysis (first-half vs second-half), sector driver identification, and critical anomaly narration.

### `ChartEngine.jsx`
Renders four chart types in a responsive grid:
1. **Area Chart** — Gradient-filled volume trajectory over time.
2. **Bar Chart** — Top-10 distribution by primary category.
3. **Composed Chart** — Bar + Line overlay for metric correlation (requires ≥2 numeric columns).
4. **Donut Chart** — Market-share composition with grouped percentage legend.

All charts use a bespoke `CustomTooltip` styled to match the `#050505` dark theme.

### `DashboardManager.jsx`
The main layout shell:
- **Header** — METRICFORGE branding, Vector/Segment filter placeholders, **Export Report** button, system-status pulse.
- **Left Sidebar** — Local column filters, segment dropdowns, Total Vectors, Data Quality badge, ML Forecast readout.
- **Center Canvas** — Scrollable chart viewport (`ChartEngine`).
- **Right Rail** — `IntelligencePanel` with Dataset Architecture, Key Interpretations, Outlier Detection, and Excel Mapping.

### `IntelligencePanel.jsx`
Auto-generates a textual executive summary of the uploaded dataset and renders:
- Architecture card (row count, integrity score)
- Insight cards (color-coded for severity)
- Anomaly table (top-5 flagged rows)
- Schema map (column names with NUMERIC / STRING / DATE badges)

### `StoryMode.jsx`
Converts the `intelligence.insights` array into a minimalist full-screen slideshow with progress indicators and keyboard-friendly navigation.

---

## Getting Started

### Prerequisites
- **Node.js** `>= 18`
- **npm** or **pnpm**

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/premium-bi-dashboard.git
cd premium-bi-dashboard

# Install dependencies
npm install
```

### Development

```bash
npm run dev
```

The Vite dev server will start (default `http://localhost:5173`).

### Build

```bash
npm run build
```

Output is emitted to `dist/` and is ready for static hosting (Netlify, Vercel, GitHub Pages, etc.).

### Preview Production Build

```bash
npm run preview
```

---

## Usage Flow

1. **Initialize Workspace** — Drag & drop your spreadsheet onto the landing zone or click to browse.
2. **Processing** — MetricForge parses columns, detects relationships, and generates insights.
3. **Dashboard** — Explore the 3-pane view:
   - Filter data via the left sidebar.
   - Hover over charts for precise tooltips.
   - Review AI interpretations in the right rail.
4. **Export** — Click **Export Report** in the header to generate a pixel-perfect dark PDF via Print → Save as PDF.
5. **Story Mode** *(future trigger)* — Present insights as a fullscreen briefing.

---

## PDF Export Notes

MetricForge uses a custom `@media print` stylesheet to guarantee dark-theme fidelity when exporting to PDF:

- **Page size**: A4 Portrait (`210mm × 297mm`)
- **Zoom**: The entire `#root` container is scaled to `55%` so all dashboard cards fit naturally without clipping.
- **Color preservation**: `-webkit-print-color-adjust: exact` forces backgrounds and borders to render exactly as on screen.
- **No-print elements**: UI controls (filters, buttons, header) are hidden automatically via the `no-print` utility class.
- **Card integrity**: `break-inside: avoid` prevents charts and KPI cards from splitting across two pages.

Recommended workflow:
1. Click **Export Report** (or press `Ctrl+P` / `Cmd+P`).
2. In the Print dialog choose **Save as PDF**.
3. Enable **Background graphics** / **More settings → Background graphics** (on Chrome/Edge).
4. Save.

---

## Roadmap

- [ ] Real-time WebSocket data streaming
- [ ] Persist dashboards to local SQLite / IndexedDB
- [ ] Custom color-theme picker (presets: Obsidian, Slate, Midnight Navy)
- [ ] Server-side scheduled report generation (Cron + Puppeteer)
- [ ] Advanced correlation heatmaps (D3.js)

---

## License

ISC

---

<p align="center">
  <a href="https://jayanth.site" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/🚀_Visit_Portfolio-000000?style=for-the-badge&logo=vercel&logoColor=white&labelColor=0a0a0a&color=06b6d4" alt="Visit Portfolio" />
  </a>
</p>

<p align="center">
  <sub>Architected & Designed by <a href="https://jayanth.site" target="_blank" rel="noopener noreferrer"><strong>Jayanth</strong></a></sub>
</p>


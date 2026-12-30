<div align="center">

![SalesLens Banner](public/images/saleslens-banner.jpg)

# SalesLens — Smart Sales Analytics & Business Intelligence Dashboard

**An interactive, enterprise-grade retail Business Intelligence (BI) reporting platform built with React, TypeScript, Tailwind CSS, and Recharts.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://saleslens-ecru.vercel.app)
[![React](https://img.shields.io/badge/React-18.3-2563EB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-1D4ED8?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6%2B-4F46E5?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-0891B2?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Recharts](https://img.shields.io/badge/Recharts-2.15-059669?style=for-the-badge)](https://recharts.org/)
[![Vitest](https://img.shields.io/badge/Vitest-Tested-10B981?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-0B132B?style=for-the-badge)](LICENSE)

</div>

---

## Project Overview

**SalesLens** simulates a real-world Business Analyst and Executive BI reporting system—inspired by modern Power BI, Tableau, and enterprise SaaS analytics interfaces. It transforms raw retail order records into live KPI scorecards, multi-dimensional visualizations, customer retention cohorts, searchable order ledgers, and dynamically computed management recommendations.

All calculations, chart aggregations, and business insights execute client-side directly from the active dataset (or any user-uploaded CSV file), with zero external API keys or backend dependencies.

---

## Live Demo

SalesLens is deployed and publicly accessible on Vercel:

- **Live Application:** [https://saleslens-ecru.vercel.app](https://saleslens-ecru.vercel.app)

Explore the interactive KPI scorecards, multi-dimensional filters, CSV upload/export, and dynamic business recommendations directly in your browser.

---

## Problem Statement

Growing retail and B2B distribution businesses routinely struggle with fragmented spreadsheets that obscure critical profitability questions:

- **Top-line illusions:** High-revenue categories and products can silently lose net profit due to unchecked promotional discounting.
- **Regional blind spots:** Aggregate totals mask underperforming territories, cities, and margin-eroding discount patterns.
- **Static reporting:** Traditional monthly spreadsheets take hours to slice by date range, segment, region, and SKU.
- **Insight-to-action gap:** Decision-makers need calculated observations translated into clear, prioritized management actions.

---

## Project Objectives

SalesLens is engineered to answer core executive and Business Analyst questions immediately:

1. How much **revenue and net profit** has the company generated, and how does it compare with the previous period?
2. Which **products and subcategories** generate the highest revenue—and which SKUs suffer negative or compressed margins?
3. Which **regions, states, and cities** perform best vs. underperform?
4. What are the **monthly, daily, month-over-month (MoM), and year-over-year (YoY)** sales trajectories?
5. Which **customer segments and top accounts** contribute the most revenue, and what is the **repeat buyer rate**?
6. What **concrete actions** should management take based strictly on the filtered dataset?

---

## Key Features

- **Executive Overview Dashboard:** 6 real-time KPI cards (*Total Revenue, Total Profit, Total Orders, Total Customers, Average Order Value, Profit Margin*) with period-over-period percentage indicators, trend charts, category mix, regional comparison, insights preview, and recent transactions.
- **Sales Analytics:** Monthly revenue vs. profit analysis, daily sales trajectory, Year-over-Year (YoY) monthly comparison, Month-over-Month (MoM) growth %, and category/subcategory breakdowns.
- **Product Analytics:** Top 10 revenue-generating products, lowest-performing SKU diagnostics (negative/tight margins), units sold, average discount impact, and category scorecards.
- **Regional Analytics:** Territory revenue vs. profit comparison, best-performing vs. opportunity region callouts, top 10 metropolitan markets, and state/city performance tables.
- **Customer Analytics:** Unique customer count, repeat buyer rate, order-frequency cohort tiers (*One-Time, Returning, Loyal, VIP*), Top 10 revenue concentration, and segment breakdown (*Consumer, Corporate, Home Office*).
- **Dynamic Business Insights & Recommendations Engine:** Programmatically distinguishes **Calculated Data Observations** from prioritized **Recommended Business Actions**—never hardcoded text.
- **Global Multi-Dimensional Filtering:** Synchronized filters for **Date Range** (with quick presets), **Region**, **Category**, **Product**, and **Sales Segment**, plus one-click **Reset Filters**.
- **Transactions Ledger & CSV Export:** Searchable, multi-column sortable, paginated order table with instant **Filtered CSV Export**.
- **CSV Upload & Schema Validation:** Drag-and-drop custom CSV importer powered by **PapaParse** with column header verification, numeric/date validation, clear row-level error messages, sample dataset download, and an interactive **Data Dictionary**.
- **Responsive Enterprise UI:** Dark navy sidebar + clean neutral surface optimized across **1440px Desktop**, **768px Tablet**, and **375px Mobile** viewports.

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | React 18 + TypeScript 5.7 | Modular, strictly typed component architecture |
| **Build Tool** | Vite | Fast HMR development and optimized chunked production builds |
| **Styling & Design** | Tailwind CSS 3.4 | Enterprise dark-navy & slate UI with responsive grids |
| **Data Visualization** | Recharts 2.15 | Interactive Area, Line, Bar, Composed, and Donut charts |
| **CSV Processing** | PapaParse 5.5 | Client-side CSV parsing, schema validation, and CSV export |
| **Date Calculations** | date-fns 4.1 | Period-over-period windowing, ISO parsing, and formatting |
| **Routing & Icons** | React Router 7 + Lucide React | Multi-module navigation and crisp enterprise iconography |
| **Testing & QA** | Vitest + Testing Library + ESLint | Automated calculation, CSV, insight, and UI integration tests |

---

## Dashboard Screenshots

### Executive Overview (1440px Desktop)
![Executive Overview](docs/screenshots/dashboard-overview.png)

### Sales Analytics (Monthly, Daily, YoY & MoM Growth)
![Sales Analytics](docs/screenshots/sales-analytics.png)

### Product Analytics (Top 10 & Low-Margin Diagnostics)
![Product Analytics](docs/screenshots/product-analytics.png)

### Regional Analytics (Territories, States & Cities)
![Regional Analytics](docs/screenshots/regional-analytics.png)

### Customer Analytics (Retention Tiers & Segmentation)
![Customer Analytics](docs/screenshots/customer-analytics.png)

### Dynamic Business Insights & Recommendations
![Business Insights](docs/screenshots/business-insights.png)

### Transactions Ledger & CSV Export
![Transactions Table](docs/screenshots/transactions-table.png)

### Responsive Support (Tablet 768px & Mobile 375px)
| Tablet (768px) | Mobile (375px) |
| :---: | :---: |
| ![Tablet View](docs/screenshots/responsive-tablet-768.png) | ![Mobile View](docs/screenshots/responsive-mobile-375.png) |

---

## KPI Explanations

All KPIs in SalesLens are calculated directly from the active filtered records:

| KPI | Calculation Formula | Business Meaning |
|---|---|---|
| **Total Revenue** | $\sum \text{Sales}$ | Net order sales generated after promotional discounts. |
| **Total Profit** | $\sum \text{Profit}$ | Total net profit (or loss) across all filtered line items. |
| **Total Orders** | $\text{CountDistinct}(\text{Order ID})$ | Unique customer orders completed in the selected slice. |
| **Total Customers** | $\text{CountDistinct}(\text{Customer ID})$ | Unique active accounts placing orders. |
| **Average Order Value (AOV)** | $\frac{\text{Total Revenue}}{\text{Total Orders}}$ | Mean revenue generated per unique order. |
| **Profit Margin** | $\left(\frac{\text{Total Profit}}{\text{Total Revenue}}\right) \times 100$ | Overall percentage of revenue retained as net profit. |
| **Period-over-Period Change** | $\frac{\text{Current} - \text{Previous}}{\lvert \text{Previous} \rvert} \times 100$ | Compares the filtered window against the immediately preceding date span (or 2nd half vs. 1st half when viewing the full unfiltered timeline). |

---

## Business Insights & Recommendations Engine

Unlike static dashboards, `src/utils/insightsEngine.ts` inspects the filtered dataset in real time and separates findings into two transparent sections:

1. **Calculated Data Observations:**
   - Period-over-period revenue and profit velocity.
   - Leading category revenue share vs. high-sales/low-margin warning detection.
   - Regional revenue leader vs. underperforming territory margin gap.
   - Identification of loss-making SKUs and steep-discount (`>= 25%`) margin erosion.
   - Top-account revenue concentration and repeat buyer rate.
2. **Recommended Business Actions:**
   - Prioritized (`High`, `Medium`, `Strategic`) management playbooks with explicit target areas, quantitative rationale, and concrete next steps (e.g., capping promotional discounts in compressed categories, repricing loss-making SKUs, replicating top-territory B2B strategies, and implementing VIP retention reviews).

---

## Dataset Description

SalesLens includes a curated, reproducible retail dataset of **506 order records** spanning **January 2025 – November 2026** across 4 US territories, 3 merchandise categories, 11 subcategories, 22 products, and 40 retail/corporate accounts:

- **Dataset CSV:** [`src/data/sample_sales_data.csv`](src/data/sample_sales_data.csv) (also downloadable directly inside the app via **Sample CSV**)
- **Typed Module:** [`src/data/sampleSalesData.ts`](src/data/sampleSalesData.ts)
- **Full Data Dictionary:** [`docs/DATA_DICTIONARY.md`](docs/DATA_DICTIONARY.md)

The dataset models realistic enterprise retail dynamics—including strong YoY expansion, Q4 seasonal spikes, and authentic margin compression caused by heavy discounting on select Furniture SKUs.

---

## Installation & Local Setup

### Prerequisites
- **Node.js** `>= 18.x` (tested on `v25.2.1`)
- **npm** `>= 9.x`

### Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/prashantkumardeveloper/SalesLens.git
cd SalesLens

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | Type-check (`tsc -b`) and build optimized production bundle in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run test` | Run all Vitest unit and UI integration tests |
| `npm run lint` | Run ESLint across all TypeScript/React files |
| `npm run typecheck` | Run strict TypeScript compiler checks |

---

## CSV Upload Instructions

You can analyze your own sales dataset directly inside SalesLens without writing code:

1. Click **Upload CSV** in the top header (or **Manage / Import CSV** in the sidebar).
2. Download the reference template using **Download Sample Dataset** or inspect the built-in **Data Dictionary** tab.
3. Ensure your CSV contains these 16 columns:
   - `Order ID`, `Order Date`, `Customer ID`, `Customer Name`, `Product ID`, `Product Name`, `Category`, `Subcategory`, `Region`, `State`, `City`, `Quantity`, `Sales`, `Discount`, `Profit`, `Segment`
4. Drag and drop your `.csv` file. SalesLens validates column headers, ISO/standard dates, positive integer quantities, numeric sales/profit values, and discount bounds (`0–1` or `0–100%`).
5. Invalid rows or missing headers display actionable row-level error messages without crashing.
6. Click **Reset Dashboard** anytime to restore the built-in sample dataset.

---

## Project Architecture

```text
SalesLens/
├── docs/
│   ├── DATA_DICTIONARY.md         # Field-by-field dataset schema reference
│   └── screenshots/               # Real application screenshots across views & viewports
├── public/
│   ├── data/
│   │   └── saleslens_sample_data.csv
│   ├── images/
│   │   └── saleslens-banner.jpg   # Custom project banner
│   └── favicon.svg                # Vector SalesLens brand mark
├── src/
│   ├── __tests__/
│   │   └── App.test.tsx           # End-to-end UI, filtering, routing & CSV upload tests
│   ├── components/
│   │   ├── charts/                # Recharts wrappers & custom enterprise tooltips
│   │   ├── dashboard/             # KpiCard component with period comparison badges
│   │   ├── filters/               # GlobalFilterBar & CsvUploadModal
│   │   ├── layout/                # Sidebar, Header, Footer, DashboardLayout
│   │   ├── tables/                # Searchable, sortable, paginated TransactionsTable
│   │   └── ui/                    # Card, EmptyState, LoadingState primitives
│   ├── config/
│   │   └── site.ts                # Centralized developer branding & app metadata
│   ├── data/
│   │   ├── dataDictionary.ts      # Structured schema definitions
│   │   ├── sampleSalesData.ts     # Typed default retail dataset
│   │   └── sample_sales_data.csv  # Raw CSV dataset
│   ├── hooks/
│   │   └── useSalesData.tsx       # React Context managing dataset, filters & derived BI state
│   ├── pages/
│   │   ├── OverviewPage.tsx
│   │   ├── SalesAnalyticsPage.tsx
│   │   ├── ProductAnalyticsPage.tsx
│   │   ├── RegionalAnalyticsPage.tsx
│   │   ├── CustomerAnalyticsPage.tsx
│   │   ├── BusinessInsightsPage.tsx
│   │   └── TransactionsPage.tsx
│   ├── types/
│   │   └── sales.ts               # Core TypeScript domain & analytics interfaces
│   ├── utils/
│   │   ├── __tests__/             # Unit tests for analytics, CSV validation & insights
│   │   ├── analyticsEngine.ts     # KPI, trend, YoY, product, regional & customer math
│   │   ├── csvProcessor.ts        # PapaParse validation & CSV export utilities
│   │   ├── formatters.ts          # Currency, compact, percentage & date formatters
│   │   └── insightsEngine.ts      # Dynamic observations & management recommendations
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Future Enhancements

- **Cohort Retention Heatmap:** Month-by-month customer acquisition and repeat purchase retention matrix.
- **Custom Column Mapping:** Interactive column-mapper wizard for external ERP/Shopify/Stripe CSV exports with differing header names.
- **PDF Executive Report Export:** One-click formatted boardroom PDF summary with KPI cards and generated recommendations.
- **Forecasting Overlay:** Simple linear / seasonal moving-average revenue forecast projection for the next 3 months.

---

## Developer Details & Contact & Support

Developed by **Prashant Kumar**

- **Email:** [developer.prashant.kumar@gmail.com](mailto:developer.prashant.kumar@gmail.com)
- **Mobile:** [+91 8102985206](tel:+918102985206)

For analytics inquiries, custom BI dashboard implementations, or technical support, feel free to reach out directly via email or phone.

---

## License

This project is licensed under the [MIT License](LICENSE).

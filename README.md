# Fintrack — Finance Dashboard

A clean, interactive finance dashboard built with React + Vite. Track income, expenses, and spending patterns with role-based access control, dark/light theming, and data persistence.

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Build for Production

```bash
npm run build
npm run preview
```

---

## Features
<img width="957" height="447" alt="image" src="https://github.com/user-attachments/assets/7b7f0bcf-5d8e-440a-8b91-fe8cfdfb3b82" />


### Dashboard Overview
- **4 Summary Cards** — Total Balance, Monthly Income, Monthly Expenses, Net Savings with % change vs last month
- **Area Chart** — 6-month income vs expenses trend
- **Pie Chart** — Spending breakdown by category
- **Bar Chart** — Monthly income/expenses comparison
- **Recent Transactions** — 5 most recent with colored category indicators

### Transactions
- Full transaction list with date, merchant, category, type, amount, and status
- **Search** across merchant, category, and notes
- **Filter** by type (income/expense), category, and date range (1m / 3m / 6m / 1y / all)
- **Sortable columns** — click date, merchant, or amount headers
- Admin-only **Add / Edit / Delete** with modal form and category color picker

### Insights
- Top spending category, month-over-month change, avg daily spend, net savings
- Horizontal bar chart for category breakdown
- Top 5 merchants by total spend + biggest single expense callout
- 6-month summary table with savings rate progress bars

### Role-Based UI (RBAC)
Switch roles via the toggle in the top header:
- **Viewer** — Read-only access to all charts, tables, and insights
- **Admin** — Full access: add, edit, and delete transactions

### Additional Features
- **Dark / Light Mode** — Persistent toggle via CSS custom properties
- **Local Storage** — Transactions survive page refresh
- **CSV Export** — Downloads all transactions as `.csv`
- **120 realistic mock transactions** — 6 months of data in INR
- **Responsive** — Sidebar collapses to bottom nav on mobile

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 18 + Vite |
| Charts | Recharts |
| Date utils | date-fns |
| Fonts | Syne + DM Mono + Cabinet Grotesk |
| Styling | Plain CSS with design token system |
| State | React useState + localStorage |

---

## Design Decisions

**No CSS framework** — All styling uses a custom property system (`--bg-card`, `--accent`, `--green`, etc.) that automatically adapts between dark and light themes via `[data-theme]` attribute on `<html>`.

**Font pairing** — Syne for headings, DM Mono for all numbers, Cabinet Grotesk for body text.

**State management** — App-level `useState` hoisted in `App.jsx` and passed as props. Simple and effective for this scope — no Context or Redux needed.

**RBAC simulation** — Role stored in React state, toggled via header UI. Components conditionally render admin controls based on the `role` prop.

---

## Project Structure

```
src/
├── App.jsx                  # Root: state, routing, role management
├── index.css                # Global design system (tokens, utilities, animations)
├── data/
│   └── mockData.js          # Transaction generator, formatters, chart helpers
└── components/
    ├── Sidebar.jsx / .css   # Navigation
    ├── Header.jsx / .css    # Role toggle, theme, export
    ├── Dashboard.jsx / .css # Overview charts and stats
    ├── Transactions.jsx / .css  # Table with CRUD and filters
    └── Insights.jsx / .css  # Analytics and summaries
```

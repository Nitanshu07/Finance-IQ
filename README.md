# FinanceIQ – Finance Dashboard UI

## Project Overview
- **Name**: FinanceIQ Dashboard
- **Goal**: Clean, interactive finance dashboard for tracking and understanding financial activity
- **Stack**: Hono + TypeScript + TailwindCSS (CDN) + Chart.js + Cloudflare Pages

## Live Demo
- **Sandbox URL**: https://3000-id2d2eqj77p8pslpuw451-a402f90a.sandbox.novita.ai

## Completed Features

### Core Requirements ✅
1. **Dashboard Overview**
   - Summary cards: Total Balance, Income, Expenses, Savings Rate
   - Time-based visualization: Line chart (Balance Trend - monthly income vs expenses)
   - Categorical visualization: Doughnut chart (Spending Breakdown by category)
   - Recent transactions preview (last 5)

2. **Transactions Section**
   - Full table with Date, Description, Category, Type, Amount
   - Search by name/category/notes
   - Filter by Type (Income/Expense), Category, Month
   - Sortable columns (click headers)
   - Pagination (10 per page)
   - Add / Edit / Delete transactions (Admin only)

3. **Role-Based UI (RBAC)**
   - **Admin role**: Full CRUD - can add, edit, delete transactions
   - **Viewer role**: Read-only - action buttons hidden, add button hidden
   - Role switcher in topbar (dropdown + badge)
   - Role also switchable from Settings tab

4. **Insights Section**
   - Highest spending category
   - Monthly income vs expense bar chart comparison
   - Savings rate with health indicator
   - Average transaction size
   - Income vs Expenses surplus/deficit
   - Category breakdown with progress bars

5. **State Management**
   - Single `state` object managing: transactions, role, darkMode, filters, pagination, sort
   - All state changes trigger re-renders
   - Fully persisted to `localStorage`

6. **UI/UX**
   - Clean, modern card-based design
   - Fully responsive (mobile sidebar, stacked grids)
   - Empty state handling (no transactions, no filtered results)
   - Animated transitions and hover effects

### Optional Enhancements ✅
- **Dark Mode**: Full dark theme with toggle button and settings panel
- **Data Persistence**: All data saved to localStorage (survives page refresh)
- **Export Functionality**: Export CSV and JSON from Transactions tab and Settings
- **Animations**: Fade-in animations on view switches, card hovers, modal entrance
- **Advanced Filtering**: Multi-filter (type + category + month + search simultaneously)

## Setup Instructions

```bash
# Install dependencies
npm install

# Start development (sandbox)
npm run build
pm2 start ecosystem.config.cjs

# Or for local development
npm run dev

# Build for production
npm run build

# Deploy to Cloudflare Pages
npx wrangler pages deploy dist --project-name financeiq
```

## Data Architecture
- **Data Models**: Transactions `{ id, name, amount, date, type, category, notes }`
- **Storage**: Browser `localStorage` (key: `financeiq_transactions`)
- **State**: Single JS object with reactive render pipeline
- **Categories**: Income (Salary, Freelance, Investment, Bonus, Rental, Other) | Expense (Housing, Food, Transport, Healthcare, Shopping, Entertainment, Utilities, Education, Travel, Personal Care, Other)

## Key Functional URIs
- `/` — Main dashboard (all tabs: Overview, Transactions, Insights, Settings)

## User Guide
1. **View Overview**: Dashboard shows summary cards and charts automatically
2. **Browse Transactions**: Click "Transactions" tab to see all with search/filter
3. **Add Transaction**: Click "+ Add Transaction" (Admin role required)
4. **Switch Role**: Use the Role dropdown in the topbar or Settings tab
5. **Dark Mode**: Click moon icon in topbar or toggle in Settings
6. **Export Data**: Transactions tab → Export button → CSV or JSON
7. **Insights**: Click "Insights" tab for analytics and category breakdown

## Deployment
- **Platform**: Cloudflare Pages (Hono Workers)
- **Status**: ✅ Active (sandbox)
- **Last Updated**: April 2026

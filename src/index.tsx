import { Hono } from 'hono'
import { serveStatic } from 'hono/cloudflare-workers'

const app = new Hono()

app.use('/static/*', serveStatic({ root: './' }))

app.get('/', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>FinanceIQ – Dashboard</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-primary: #f0f4ff;
      --bg-card: #ffffff;
      --bg-sidebar: #0f172a;
      --text-primary: #1e293b;
      --text-secondary: #64748b;
      --text-muted: #94a3b8;
      --border-color: #e2e8f0;
      --accent: #6366f1;
      --accent-light: #eef2ff;
      --income-color: #10b981;
      --expense-color: #f43f5e;
      --shadow: 0 1px 3px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.04);
      --shadow-lg: 0 8px 32px rgba(0,0,0,0.10);
    }
    [data-theme="dark"] {
      --bg-primary: #0f172a;
      --bg-card: #1e293b;
      --bg-sidebar: #020617;
      --text-primary: #f1f5f9;
      --text-secondary: #94a3b8;
      --text-muted: #64748b;
      --border-color: #334155;
      --accent: #818cf8;
      --accent-light: #1e1b4b;
      --shadow: 0 1px 3px rgba(0,0,0,0.3), 0 4px 16px rgba(0,0,0,0.2);
      --shadow-lg: 0 8px 32px rgba(0,0,0,0.4);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', sans-serif;
      background: var(--bg-primary);
      color: var(--text-primary);
      transition: background 0.3s, color 0.3s;
      min-height: 100vh;
    }
    .sidebar {
      background: var(--bg-sidebar);
      width: 260px;
      min-height: 100vh;
      position: fixed;
      left: 0; top: 0;
      display: flex;
      flex-direction: column;
      z-index: 100;
      transition: transform 0.3s ease;
    }
    .sidebar-logo {
      padding: 28px 24px 20px;
      border-bottom: 1px solid rgba(255,255,255,0.06);
    }
    .sidebar-logo h1 {
      font-size: 1.35rem;
      font-weight: 800;
      color: #fff;
      letter-spacing: -0.5px;
    }
    .sidebar-logo span { color: #818cf8; }
    .sidebar-nav { padding: 16px 12px; flex: 1; }
    .nav-label {
      font-size: 0.65rem;
      font-weight: 600;
      letter-spacing: 1.2px;
      color: rgba(255,255,255,0.3);
      padding: 8px 12px 4px;
      text-transform: uppercase;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 10px;
      cursor: pointer;
      color: rgba(255,255,255,0.55);
      font-size: 0.875rem;
      font-weight: 500;
      margin-bottom: 2px;
      transition: all 0.2s;
      border: none;
      background: none;
      width: 100%;
      text-align: left;
    }
    .nav-item:hover { background: rgba(255,255,255,0.07); color: #fff; }
    .nav-item.active { background: rgba(129,140,248,0.18); color: #818cf8; }
    .nav-item .icon { width: 18px; text-align: center; font-size: 0.85rem; }
    .nav-badge {
      margin-left: auto;
      background: #f43f5e;
      color: #fff;
      font-size: 0.65rem;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 10px;
    }
    .main-content {
      margin-left: 260px;
      padding: 0;
      min-height: 100vh;
      transition: margin 0.3s;
    }
    .topbar {
      background: var(--bg-card);
      padding: 16px 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--border-color);
      position: sticky;
      top: 0;
      z-index: 50;
      box-shadow: var(--shadow);
    }
    .topbar-left { display: flex; align-items: center; gap: 16px; }
    .topbar-right { display: flex; align-items: center; gap: 14px; }
    .page-title { font-size: 1.05rem; font-weight: 700; color: var(--text-primary); }
    .page-subtitle { font-size: 0.78rem; color: var(--text-secondary); }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 16px;
      border-radius: 9px;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: all 0.2s;
    }
    .btn-primary { background: var(--accent); color: #fff; }
    .btn-primary:hover { opacity: 0.88; transform: translateY(-1px); }
    .btn-outline {
      background: transparent;
      border: 1.5px solid var(--border-color);
      color: var(--text-primary);
    }
    .btn-outline:hover { background: var(--bg-primary); }
    .btn-danger { background: #f43f5e; color: #fff; }
    .btn-danger:hover { opacity: 0.85; }
    .btn-success { background: #10b981; color: #fff; }
    .btn-success:hover { opacity: 0.85; }
    .btn-sm { padding: 5px 11px; font-size: 0.76rem; }
    .toggle-switch {
      position: relative;
      width: 42px; height: 24px;
      background: var(--border-color);
      border-radius: 12px;
      cursor: pointer;
      transition: background 0.2s;
    }
    .toggle-switch.on { background: var(--accent); }
    .toggle-switch::after {
      content: '';
      position: absolute;
      width: 18px; height: 18px;
      background: #fff;
      border-radius: 50%;
      top: 3px; left: 3px;
      transition: left 0.2s;
      box-shadow: 0 1px 4px rgba(0,0,0,0.25);
    }
    .toggle-switch.on::after { left: 21px; }
    .role-selector {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--bg-primary);
      border: 1.5px solid var(--border-color);
      border-radius: 10px;
      padding: 6px 12px;
      font-size: 0.82rem;
    }
    .role-badge {
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.4px;
      text-transform: uppercase;
    }
    .role-badge.admin { background: #fef3c7; color: #d97706; }
    .role-badge.viewer { background: #e0f2fe; color: #0369a1; }
    [data-theme="dark"] .role-badge.admin { background: rgba(217,119,6,0.2); color: #fbbf24; }
    [data-theme="dark"] .role-badge.viewer { background: rgba(3,105,161,0.2); color: #38bdf8; }
    .content-area { padding: 28px 32px; }
    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }
    .section-title {
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .section-subtitle {
      font-size: 0.8rem;
      color: var(--text-secondary);
      margin-top: 2px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 18px;
      margin-bottom: 24px;
    }
    .stat-card {
      background: var(--bg-card);
      border-radius: 16px;
      padding: 22px 22px 18px;
      box-shadow: var(--shadow);
      border: 1px solid var(--border-color);
      position: relative;
      overflow: hidden;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .stat-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); }
    .stat-icon {
      width: 44px; height: 44px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.05rem;
      margin-bottom: 14px;
    }
    .stat-label { font-size: 0.78rem; color: var(--text-secondary); font-weight: 500; margin-bottom: 6px; }
    .stat-value { font-size: 1.55rem; font-weight: 800; color: var(--text-primary); letter-spacing: -0.5px; }
    .stat-change {
      font-size: 0.76rem;
      font-weight: 600;
      margin-top: 6px;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .stat-change.up { color: #10b981; }
    .stat-change.down { color: #f43f5e; }
    .stat-bg {
      position: absolute;
      right: -12px; top: -12px;
      width: 80px; height: 80px;
      border-radius: 50%;
      opacity: 0.06;
    }
    .charts-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 18px;
      margin-bottom: 24px;
    }
    .card {
      background: var(--bg-card);
      border-radius: 16px;
      padding: 22px;
      box-shadow: var(--shadow);
      border: 1px solid var(--border-color);
      transition: box-shadow 0.2s;
    }
    .card:hover { box-shadow: var(--shadow-lg); }
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
    }
    .card-title { font-size: 0.9rem; font-weight: 700; color: var(--text-primary); }
    .card-subtitle { font-size: 0.75rem; color: var(--text-secondary); margin-top: 2px; }
    .chart-container { position: relative; }
    .insights-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }
    .insight-card {
      background: var(--bg-card);
      border-radius: 14px;
      padding: 18px;
      box-shadow: var(--shadow);
      border: 1px solid var(--border-color);
      display: flex;
      align-items: flex-start;
      gap: 14px;
      transition: transform 0.2s;
    }
    .insight-card:hover { transform: translateY(-2px); }
    .insight-icon {
      width: 40px; height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
      flex-shrink: 0;
    }
    .insight-label { font-size: 0.76rem; color: var(--text-secondary); font-weight: 500; }
    .insight-value { font-size: 1rem; font-weight: 700; color: var(--text-primary); margin-top: 3px; }
    .insight-desc { font-size: 0.73rem; color: var(--text-muted); margin-top: 3px; }
    .filter-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }
    .filter-input, .filter-select {
      padding: 8px 14px;
      border-radius: 9px;
      border: 1.5px solid var(--border-color);
      background: var(--bg-card);
      color: var(--text-primary);
      font-size: 0.82rem;
      font-family: 'Inter', sans-serif;
      outline: none;
      transition: border-color 0.2s;
    }
    .filter-input:focus, .filter-select:focus { border-color: var(--accent); }
    .filter-input { width: 220px; }
    .table-wrapper {
      background: var(--bg-card);
      border-radius: 16px;
      box-shadow: var(--shadow);
      border: 1px solid var(--border-color);
      overflow: hidden;
    }
    table { width: 100%; border-collapse: collapse; }
    thead th {
      background: var(--bg-primary);
      padding: 12px 16px;
      text-align: left;
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.6px;
      cursor: pointer;
      user-select: none;
    }
    thead th:hover { color: var(--accent); }
    tbody tr {
      border-top: 1px solid var(--border-color);
      transition: background 0.15s;
    }
    tbody tr:hover { background: var(--accent-light); }
    tbody td { padding: 13px 16px; font-size: 0.84rem; color: var(--text-primary); }
    .tx-category {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 0.73rem;
      font-weight: 600;
    }
    .tx-amount { font-weight: 700; font-size: 0.9rem; }
    .tx-amount.income { color: #10b981; }
    .tx-amount.expense { color: #f43f5e; }
    .tx-type {
      padding: 3px 9px;
      border-radius: 6px;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .tx-type.income { background: rgba(16,185,129,0.12); color: #10b981; }
    .tx-type.expense { background: rgba(244,63,94,0.12); color: #f43f5e; }
    .pagination {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 16px;
      border-top: 1px solid var(--border-color);
      font-size: 0.8rem;
      color: var(--text-secondary);
    }
    .page-btns { display: flex; gap: 6px; }
    .page-btn {
      padding: 5px 10px;
      border-radius: 7px;
      border: 1.5px solid var(--border-color);
      background: var(--bg-card);
      color: var(--text-primary);
      font-size: 0.78rem;
      cursor: pointer;
      transition: all 0.15s;
    }
    .page-btn:hover, .page-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); }
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.45);
      z-index: 200;
      display: none;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(4px);
    }
    .modal-overlay.open { display: flex; }
    .modal {
      background: var(--bg-card);
      border-radius: 20px;
      padding: 28px;
      width: 440px;
      max-width: 95vw;
      box-shadow: var(--shadow-lg);
      animation: modalIn 0.25s ease;
    }
    @keyframes modalIn {
      from { opacity: 0; transform: scale(0.92) translateY(12px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
    .modal-title { font-size: 1.1rem; font-weight: 800; margin-bottom: 20px; color: var(--text-primary); }
    .form-group { margin-bottom: 16px; }
    .form-label { display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; }
    .form-input, .form-select {
      width: 100%;
      padding: 10px 14px;
      border-radius: 10px;
      border: 1.5px solid var(--border-color);
      background: var(--bg-primary);
      color: var(--text-primary);
      font-size: 0.85rem;
      font-family: 'Inter', sans-serif;
      outline: none;
      transition: border-color 0.2s;
    }
    .form-input:focus, .form-select:focus { border-color: var(--accent); }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px; }
    .empty-state {
      text-align: center;
      padding: 40px;
      color: var(--text-muted);
    }
    .empty-state i { font-size: 2.5rem; margin-bottom: 12px; opacity: 0.4; }
    .empty-state p { font-size: 0.9rem; }
    .tab-bar { display: flex; gap: 4px; background: var(--bg-primary); border-radius: 12px; padding: 4px; margin-bottom: 24px; width: fit-content; }
    .tab-btn {
      padding: 8px 20px;
      border-radius: 9px;
      border: none;
      background: transparent;
      color: var(--text-secondary);
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      font-family: 'Inter', sans-serif;
    }
    .tab-btn.active { background: var(--bg-card); color: var(--accent); box-shadow: var(--shadow); }
    .view { display: none; }
    .view.active { display: block; }
    .progress-bar-bg {
      background: var(--border-color);
      border-radius: 4px;
      height: 6px;
      overflow: hidden;
      margin-top: 6px;
    }
    .progress-bar { height: 100%; border-radius: 4px; transition: width 0.8s ease; }
    .avatar {
      width: 34px; height: 34px;
      border-radius: 50%;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      display: flex; align-items: center; justify-content: center;
      color: #fff;
      font-size: 0.8rem;
      font-weight: 700;
    }
    .notification-dot {
      width: 8px; height: 8px;
      background: #f43f5e;
      border-radius: 50%;
      position: absolute;
      top: 6px; right: 6px;
    }
    .topbar-icon-btn {
      position: relative;
      width: 36px; height: 36px;
      border-radius: 9px;
      background: var(--bg-primary);
      border: 1.5px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--text-secondary);
      font-size: 0.85rem;
      transition: all 0.2s;
    }
    .topbar-icon-btn:hover { color: var(--accent); border-color: var(--accent); }
    .export-menu {
      position: relative;
      display: inline-block;
    }
    .export-dropdown {
      display: none;
      position: absolute;
      right: 0; top: calc(100% + 6px);
      background: var(--bg-card);
      border: 1.5px solid var(--border-color);
      border-radius: 12px;
      box-shadow: var(--shadow-lg);
      z-index: 100;
      min-width: 140px;
      overflow: hidden;
    }
    .export-dropdown.open { display: block; }
    .export-item {
      padding: 10px 16px;
      font-size: 0.82rem;
      cursor: pointer;
      color: var(--text-primary);
      display: flex;
      align-items: center;
      gap: 8px;
      transition: background 0.15s;
    }
    .export-item:hover { background: var(--accent-light); color: var(--accent); }
    .sidebar-footer {
      padding: 16px;
      border-top: 1px solid rgba(255,255,255,0.06);
    }
    .sidebar-user {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 10px;
      background: rgba(255,255,255,0.05);
    }
    .sidebar-user-info { flex: 1; }
    .sidebar-user-name { font-size: 0.82rem; font-weight: 600; color: #fff; }
    .sidebar-user-role { font-size: 0.72rem; color: rgba(255,255,255,0.4); margin-top: 1px; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    .fade-in { animation: fadeIn 0.35s ease forwards; }
    @keyframes countUp { from { opacity: 0; } to { opacity: 1; } }
    .mobile-menu-btn { display: none; }
    .sidebar-overlay { display: none; }
    @media (max-width: 1100px) {
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .charts-grid { grid-template-columns: 1fr; }
      .insights-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 768px) {
      .sidebar { transform: translateX(-260px); }
      .sidebar.open { transform: translateX(0); box-shadow: var(--shadow-lg); }
      .main-content { margin-left: 0; }
      .content-area { padding: 16px; }
      .topbar { padding: 12px 16px; }
      .mobile-menu-btn { display: flex; }
      .sidebar-overlay { display: block; position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 99; display: none; }
      .sidebar-overlay.open { display: block; }
      .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
      .charts-grid { grid-template-columns: 1fr; }
      .insights-grid { grid-template-columns: 1fr; }
      .filter-bar { gap: 8px; }
      .filter-input { width: 100%; }
      .tab-bar { width: 100%; }
      .tab-btn { flex: 1; text-align: center; }
    }
    @media (max-width: 480px) {
      .stats-grid { grid-template-columns: 1fr; }
      .topbar-right .role-selector { display: none; }
    }
    .sort-indicator { margin-left: 4px; opacity: 0.5; font-size: 0.7rem; }
    .sort-indicator.active { opacity: 1; color: var(--accent); }
    .skeleton {
      background: linear-gradient(90deg, var(--border-color) 25%, var(--bg-primary) 50%, var(--border-color) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: 8px;
    }
    @keyframes shimmer { to { background-position: -200% 0; } }
    .tooltip-wrap { position: relative; display: inline-block; }
    .tooltip-wrap .tooltip-txt {
      visibility: hidden;
      background: #1e293b;
      color: #fff;
      text-align: center;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 0.72rem;
      position: absolute;
      bottom: calc(100% + 6px);
      left: 50%;
      transform: translateX(-50%);
      white-space: nowrap;
      z-index: 10;
      opacity: 0;
      transition: opacity 0.2s;
    }
    .tooltip-wrap:hover .tooltip-txt { visibility: visible; opacity: 1; }
  </style>
</head>
<body>

<!-- Sidebar -->
<aside class="sidebar" id="sidebar">
  <div class="sidebar-logo">
    <h1><i class="fas fa-chart-line" style="color:#818cf8;margin-right:8px;"></i>Finance<span>IQ</span></h1>
    <div style="font-size:0.7rem;color:rgba(255,255,255,0.3);margin-top:4px;">Smart Financial Tracking</div>
  </div>
  <nav class="sidebar-nav">
    <div class="nav-label">Main</div>
    <button class="nav-item active" onclick="switchTab('dashboard')">
      <span class="icon"><i class="fas fa-th-large"></i></span> Overview
    </button>
    <button class="nav-item" onclick="switchTab('transactions')">
      <span class="icon"><i class="fas fa-exchange-alt"></i></span> Transactions
      <span class="nav-badge" id="tx-count-badge">0</span>
    </button>
    <button class="nav-item" onclick="switchTab('insights')">
      <span class="icon"><i class="fas fa-lightbulb"></i></span> Insights
    </button>
    <div class="nav-label" style="margin-top:8px;">Settings</div>
    <button class="nav-item" onclick="switchTab('settings')">
      <span class="icon"><i class="fas fa-cog"></i></span> Settings
    </button>
  </nav>
  <div class="sidebar-footer">
    <div class="sidebar-user">
      <div class="avatar" id="sidebar-avatar">NS</div>
      <div class="sidebar-user-info">
        <div class="sidebar-user-name" id="sidebar-name">Nitanshu Singh</div>
        <div class="sidebar-user-role" id="sidebar-role-text">Administrator</div>
      </div>
    </div>
  </div>
</aside>

<!-- Mobile overlay -->
<div class="sidebar-overlay" id="sidebar-overlay" onclick="closeSidebar()"></div>

<!-- Main Content -->
<div class="main-content">
  <!-- Topbar -->
  <header class="topbar">
    <div class="topbar-left">
      <button class="mobile-menu-btn topbar-icon-btn" onclick="toggleSidebar()">
        <i class="fas fa-bars"></i>
      </button>
      <div>
        <div class="page-title" id="page-title">Dashboard Overview</div>
        <div class="page-subtitle" id="page-subtitle">Welcome back, Nitanshu 👋</div>
      </div>
    </div>
    <div class="topbar-right">
      <div class="role-selector">
        <i class="fas fa-user-shield" style="color:var(--text-muted);font-size:0.82rem;"></i>
        <span style="font-size:0.8rem;color:var(--text-secondary);font-weight:500;">Role:</span>
        <select id="role-select" onchange="changeRole(this.value)" style="border:none;background:transparent;color:var(--text-primary);font-size:0.82rem;font-weight:700;cursor:pointer;outline:none;font-family:Inter,sans-serif;">
          <option value="admin">Admin</option>
          <option value="viewer">Viewer</option>
        </select>
        <span class="role-badge admin" id="role-badge">ADMIN</span>
      </div>
      <div class="tooltip-wrap">
        <button class="topbar-icon-btn" onclick="toggleDark()" id="dark-toggle">
          <i class="fas fa-moon"></i>
        </button>
        <span class="tooltip-txt">Toggle Dark Mode</span>
      </div>
      <div class="avatar" style="cursor:pointer;">NS</div>
    </div>
  </header>

  <div class="content-area">
    <!-- TAB BAR -->
    <div class="tab-bar">
      <button class="tab-btn active" id="tab-dashboard" onclick="switchTab('dashboard')"><i class="fas fa-th-large" style="margin-right:6px;"></i>Overview</button>
      <button class="tab-btn" id="tab-transactions" onclick="switchTab('transactions')"><i class="fas fa-list" style="margin-right:6px;"></i>Transactions</button>
      <button class="tab-btn" id="tab-insights" onclick="switchTab('insights')"><i class="fas fa-lightbulb" style="margin-right:6px;"></i>Insights</button>
      <button class="tab-btn" id="tab-settings" onclick="switchTab('settings')"><i class="fas fa-cog" style="margin-right:6px;"></i>Settings</button>
    </div>

    <!-- ===== VIEW: DASHBOARD ===== -->
    <div class="view active fade-in" id="view-dashboard">
      <!-- Stats Cards -->
      <div class="stats-grid" id="stats-grid">
        <div class="stat-card">
          <div class="stat-bg" style="background:#6366f1;"></div>
          <div class="stat-icon" style="background:rgba(99,102,241,0.12);color:#6366f1;"><i class="fas fa-wallet"></i></div>
          <div class="stat-label">Total Balance</div>
          <div class="stat-value" id="stat-balance">$0.00</div>
          <div class="stat-change" id="stat-balance-change"><i class="fas fa-arrow-up"></i> Loading...</div>
        </div>
        <div class="stat-card">
          <div class="stat-bg" style="background:#10b981;"></div>
          <div class="stat-icon" style="background:rgba(16,185,129,0.12);color:#10b981;"><i class="fas fa-arrow-down"></i></div>
          <div class="stat-label">Total Income</div>
          <div class="stat-value" id="stat-income">$0.00</div>
          <div class="stat-change up" id="stat-income-change"><i class="fas fa-arrow-up"></i> This month</div>
        </div>
        <div class="stat-card">
          <div class="stat-bg" style="background:#f43f5e;"></div>
          <div class="stat-icon" style="background:rgba(244,63,94,0.12);color:#f43f5e;"><i class="fas fa-arrow-up"></i></div>
          <div class="stat-label">Total Expenses</div>
          <div class="stat-value" id="stat-expense">$0.00</div>
          <div class="stat-change down" id="stat-expense-change"><i class="fas fa-arrow-down"></i> This month</div>
        </div>
        <div class="stat-card">
          <div class="stat-bg" style="background:#f59e0b;"></div>
          <div class="stat-icon" style="background:rgba(245,158,11,0.12);color:#f59e0b;"><i class="fas fa-piggy-bank"></i></div>
          <div class="stat-label">Savings Rate</div>
          <div class="stat-value" id="stat-savings">0%</div>
          <div class="stat-change up" id="stat-savings-change"><i class="fas fa-check-circle"></i> Of income saved</div>
        </div>
      </div>

      <!-- Charts -->
      <div class="charts-grid">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title"><i class="fas fa-chart-area" style="color:var(--accent);margin-right:7px;"></i>Balance Trend</div>
              <div class="card-subtitle">Monthly income vs expenses overview</div>
            </div>
            <div style="display:flex;gap:8px;">
              <span style="display:flex;align-items:center;gap:5px;font-size:0.72rem;color:var(--text-secondary);"><span style="width:10px;height:10px;background:#10b981;border-radius:2px;display:inline-block;"></span>Income</span>
              <span style="display:flex;align-items:center;gap:5px;font-size:0.72rem;color:var(--text-secondary);"><span style="width:10px;height:10px;background:#f43f5e;border-radius:2px;display:inline-block;"></span>Expense</span>
            </div>
          </div>
          <div class="chart-container" style="height:220px;">
            <canvas id="lineChart"></canvas>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title"><i class="fas fa-chart-pie" style="color:#f59e0b;margin-right:7px;"></i>Spending Breakdown</div>
              <div class="card-subtitle">By category</div>
            </div>
          </div>
          <div class="chart-container" style="height:180px;">
            <canvas id="doughnutChart"></canvas>
          </div>
          <div id="legend-container" style="margin-top:12px;display:flex;flex-wrap:wrap;gap:7px;"></div>
        </div>
      </div>

      <!-- Recent Transactions Preview -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title"><i class="fas fa-clock" style="color:var(--accent);margin-right:7px;"></i>Recent Transactions</div>
            <div class="card-subtitle">Last 5 entries</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="switchTab('transactions')"><i class="fas fa-arrow-right"></i> View All</button>
        </div>
        <div id="recent-tx-list"></div>
      </div>
    </div>

    <!-- ===== VIEW: TRANSACTIONS ===== -->
    <div class="view fade-in" id="view-transactions">
      <div class="section-header">
        <div>
          <div class="section-title">All Transactions</div>
          <div class="section-subtitle" id="tx-subtitle">Showing all records</div>
        </div>
        <div style="display:flex;gap:10px;align-items:center;">
          <div class="export-menu">
            <button class="btn btn-outline btn-sm" onclick="toggleExportMenu()"><i class="fas fa-download"></i> Export</button>
            <div class="export-dropdown" id="export-dropdown">
              <div class="export-item" onclick="exportData('csv')"><i class="fas fa-file-csv" style="color:#10b981;"></i> Export CSV</div>
              <div class="export-item" onclick="exportData('json')"><i class="fas fa-file-code" style="color:#6366f1;"></i> Export JSON</div>
            </div>
          </div>
          <button class="btn btn-primary btn-sm" id="add-tx-btn" onclick="openModal()"><i class="fas fa-plus"></i> Add Transaction</button>
        </div>
      </div>

      <!-- Filters -->
      <div class="filter-bar">
        <input type="text" class="filter-input" id="search-input" placeholder="🔍  Search by name or category..." oninput="applyFilters()" />
        <select class="filter-select" id="filter-type" onchange="applyFilters()">
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select class="filter-select" id="filter-category" onchange="applyFilters()">
          <option value="">All Categories</option>
        </select>
        <select class="filter-select" id="filter-month" onchange="applyFilters()">
          <option value="">All Months</option>
          <option value="01">January</option>
          <option value="02">February</option>
          <option value="03">March</option>
          <option value="04">April</option>
          <option value="05">May</option>
          <option value="06">June</option>
          <option value="07">July</option>
          <option value="08">August</option>
          <option value="09">September</option>
          <option value="10">October</option>
          <option value="11">November</option>
          <option value="12">December</option>
        </select>
        <button class="btn btn-outline btn-sm" onclick="clearFilters()"><i class="fas fa-times"></i> Clear</button>
      </div>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th onclick="sortTable('date')" style="width:120px;">Date <span class="sort-indicator" id="sort-date">↕</span></th>
              <th onclick="sortTable('name')">Description <span class="sort-indicator" id="sort-name">↕</span></th>
              <th onclick="sortTable('category')">Category <span class="sort-indicator" id="sort-category">↕</span></th>
              <th onclick="sortTable('type')">Type <span class="sort-indicator" id="sort-type">↕</span></th>
              <th onclick="sortTable('amount')" style="text-align:right;">Amount <span class="sort-indicator" id="sort-amount">↕</span></th>
              <th style="text-align:center;">Actions</th>
            </tr>
          </thead>
          <tbody id="tx-table-body"></tbody>
        </table>
        <div id="tx-empty" class="empty-state" style="display:none;">
          <i class="fas fa-inbox"></i>
          <p>No transactions found. Try adjusting your filters.</p>
        </div>
        <div class="pagination">
          <span id="pagination-info">Showing 0 of 0 records</span>
          <div class="page-btns" id="page-btns"></div>
        </div>
      </div>
    </div>

    <!-- ===== VIEW: INSIGHTS ===== -->
    <div class="view fade-in" id="view-insights">
      <div class="section-header">
        <div>
          <div class="section-title">Financial Insights</div>
          <div class="section-subtitle">Smart observations from your data</div>
        </div>
      </div>

      <div class="insights-grid" id="insights-grid"></div>

      <div class="charts-grid" style="margin-top:0;">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title"><i class="fas fa-chart-bar" style="color:#6366f1;margin-right:7px;"></i>Monthly Comparison</div>
              <div class="card-subtitle">Income vs Expenses by month</div>
            </div>
          </div>
          <div class="chart-container" style="height:240px;">
            <canvas id="barChart"></canvas>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title"><i class="fas fa-tags" style="color:#f59e0b;margin-right:7px;"></i>Category Breakdown</div>
              <div class="card-subtitle">Top spending categories</div>
            </div>
          </div>
          <div id="category-breakdown"></div>
        </div>
      </div>
    </div>

    <!-- ===== VIEW: SETTINGS ===== -->
    <div class="view fade-in" id="view-settings">
      <div class="section-header">
        <div>
          <div class="section-title">Settings & Preferences</div>
          <div class="section-subtitle">Customize your dashboard experience</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;max-width:800px;">
        <div class="card">
          <div class="card-title" style="margin-bottom:18px;"><i class="fas fa-palette" style="color:var(--accent);margin-right:7px;"></i>Appearance</div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
            <div>
              <div style="font-size:0.85rem;font-weight:600;color:var(--text-primary);">Dark Mode</div>
              <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">Switch to dark theme</div>
            </div>
            <div class="toggle-switch" id="dark-toggle-settings" onclick="toggleDark()"></div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div>
              <div style="font-size:0.85rem;font-weight:600;color:var(--text-primary);">Compact View</div>
              <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">Denser table layout</div>
            </div>
            <div class="toggle-switch" id="compact-toggle" onclick="toggleCompact()"></div>
          </div>
        </div>
        <div class="card">
          <div class="card-title" style="margin-bottom:18px;"><i class="fas fa-user-cog" style="color:#f59e0b;margin-right:7px;"></i>Role Management</div>
          <div style="margin-bottom:14px;">
            <div style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:6px;font-weight:600;">Current Role</div>
            <span class="role-badge admin" id="settings-role-badge" style="padding:5px 14px;font-size:0.8rem;">ADMIN</span>
          </div>
          <div style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:8px;font-weight:600;">Switch Role</div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-primary btn-sm" onclick="changeRole('admin')"><i class="fas fa-crown"></i> Admin</button>
            <button class="btn btn-outline btn-sm" onclick="changeRole('viewer')"><i class="fas fa-eye"></i> Viewer</button>
          </div>
          <div style="margin-top:14px;padding:10px;background:var(--accent-light);border-radius:9px;font-size:0.77rem;color:var(--text-secondary);">
            <i class="fas fa-info-circle" style="color:var(--accent);"></i>
            <strong style="color:var(--text-primary);">Admin:</strong> Full CRUD access<br>
            <i class="fas fa-info-circle" style="color:var(--accent);"></i>
            <strong style="color:var(--text-primary);">Viewer:</strong> Read-only access
          </div>
        </div>
        <div class="card">
          <div class="card-title" style="margin-bottom:18px;"><i class="fas fa-database" style="color:#10b981;margin-right:7px;"></i>Data Management</div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <button class="btn btn-outline btn-sm" onclick="exportData('csv')" style="justify-content:flex-start;"><i class="fas fa-file-csv" style="color:#10b981;"></i> Export as CSV</button>
            <button class="btn btn-outline btn-sm" onclick="exportData('json')" style="justify-content:flex-start;"><i class="fas fa-file-code" style="color:#6366f1;"></i> Export as JSON</button>
            <button class="btn btn-danger btn-sm" onclick="clearAllData()" style="justify-content:flex-start;"><i class="fas fa-trash"></i> Clear All Data</button>
          </div>
        </div>
        <div class="card">
          <div class="card-title" style="margin-bottom:18px;"><i class="fas fa-info-circle" style="color:#6366f1;margin-right:7px;"></i>About</div>
          <div style="font-size:0.82rem;color:var(--text-secondary);line-height:1.7;">
            <div><strong style="color:var(--text-primary);">FinanceIQ Dashboard</strong></div>
            <div>Version 1.0.0</div>
            <div style="margin-top:8px;">A clean, interactive finance dashboard with RBAC, dark mode, local storage persistence, and data export capabilities.</div>
            <div style="margin-top:10px;padding:8px 12px;background:var(--accent-light);border-radius:8px;font-size:0.75rem;">
              <i class="fas fa-save" style="color:var(--accent);"></i> Data is persisted in <strong>localStorage</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- ADD/EDIT TRANSACTION MODAL -->
<div class="modal-overlay" id="modal-overlay">
  <div class="modal">
    <div class="modal-title" id="modal-title"><i class="fas fa-plus-circle" style="color:var(--accent);margin-right:8px;"></i>Add Transaction</div>
    <div class="form-group">
      <label class="form-label">Description *</label>
      <input type="text" class="form-input" id="form-name" placeholder="e.g. Monthly Rent, Freelance Payment..." />
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Amount ($) *</label>
        <input type="number" class="form-input" id="form-amount" placeholder="0.00" min="0" step="0.01" />
      </div>
      <div class="form-group">
        <label class="form-label">Date *</label>
        <input type="date" class="form-input" id="form-date" />
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Type *</label>
        <select class="form-select" id="form-type" onchange="updateCategoryOptions()">
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Category *</label>
        <select class="form-select" id="form-category"></select>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Notes (optional)</label>
      <input type="text" class="form-input" id="form-notes" placeholder="Any additional notes..." />
    </div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="modal-save-btn" onclick="saveTransaction()"><i class="fas fa-save"></i> Save</button>
    </div>
  </div>
</div>

<!-- DELETE CONFIRM MODAL -->
<div class="modal-overlay" id="delete-modal-overlay">
  <div class="modal" style="max-width:360px;">
    <div class="modal-title" style="color:#f43f5e;"><i class="fas fa-exclamation-triangle" style="margin-right:8px;"></i>Delete Transaction</div>
    <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:20px;">Are you sure you want to delete this transaction? This action cannot be undone.</p>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeDeleteModal()">Cancel</button>
      <button class="btn btn-danger" onclick="confirmDelete()"><i class="fas fa-trash"></i> Delete</button>
    </div>
  </div>
</div>

<script>
// ========== STATE ==========
let state = {
  transactions: [],
  role: 'admin',
  darkMode: false,
  compactMode: false,
  currentPage: 1,
  pageSize: 10,
  sortKey: 'date',
  sortDir: 'desc',
  filters: { search: '', type: '', category: '', month: '' },
  editingId: null,
  deletingId: null,
  activeTab: 'dashboard'
};

// ========== CATEGORIES ==========
const INCOME_CATS = ['Salary', 'Freelance', 'Investment', 'Bonus', 'Rental Income', 'Other Income'];
const EXPENSE_CATS = ['Housing', 'Food & Dining', 'Transportation', 'Healthcare', 'Shopping', 'Entertainment', 'Utilities', 'Education', 'Travel', 'Personal Care', 'Other'];
const CAT_COLORS = {
  'Housing': '#6366f1', 'Food & Dining': '#f59e0b', 'Transportation': '#10b981',
  'Healthcare': '#ef4444', 'Shopping': '#8b5cf6', 'Entertainment': '#ec4899',
  'Utilities': '#06b6d4', 'Education': '#84cc16', 'Travel': '#f97316',
  'Personal Care': '#e879f9', 'Other': '#94a3b8', 'Salary': '#10b981',
  'Freelance': '#6366f1', 'Investment': '#f59e0b', 'Bonus': '#8b5cf6',
  'Rental Income': '#06b6d4', 'Other Income': '#84cc16'
};
const CAT_ICONS = {
  'Housing': 'fas fa-home', 'Food & Dining': 'fas fa-utensils', 'Transportation': 'fas fa-car',
  'Healthcare': 'fas fa-heartbeat', 'Shopping': 'fas fa-shopping-bag', 'Entertainment': 'fas fa-film',
  'Utilities': 'fas fa-bolt', 'Education': 'fas fa-graduation-cap', 'Travel': 'fas fa-plane',
  'Personal Care': 'fas fa-spa', 'Other': 'fas fa-ellipsis-h', 'Salary': 'fas fa-briefcase',
  'Freelance': 'fas fa-laptop-code', 'Investment': 'fas fa-chart-line', 'Bonus': 'fas fa-gift',
  'Rental Income': 'fas fa-building', 'Other Income': 'fas fa-coins'
};

// ========== SEED DATA ==========
const SEED = [
  {id:1,name:'Monthly Salary',amount:5800,date:'2026-01-05',type:'income',category:'Salary',notes:'Jan 2026 salary'},
  {id:2,name:'Apartment Rent',amount:1500,date:'2026-01-01',type:'expense',category:'Housing',notes:'Monthly rent'},
  {id:3,name:'Grocery Shopping',amount:320,date:'2026-01-07',type:'expense',category:'Food & Dining',notes:'Weekly groceries'},
  {id:4,name:'Netflix Subscription',amount:15,date:'2026-01-08',type:'expense',category:'Entertainment',notes:''},
  {id:5,name:'Freelance Project',amount:1200,date:'2026-01-10',type:'income',category:'Freelance',notes:'Web dev project'},
  {id:6,name:'Electricity Bill',amount:95,date:'2026-01-11',type:'expense',category:'Utilities',notes:''},
  {id:7,name:'Gym Membership',amount:50,date:'2026-01-12',type:'expense',category:'Personal Care',notes:''},
  {id:8,name:'Online Course',amount:79,date:'2026-01-14',type:'expense',category:'Education',notes:'React course'},
  {id:9,name:'Monthly Salary',amount:5800,date:'2026-02-05',type:'income',category:'Salary',notes:'Feb 2026 salary'},
  {id:10,name:'Apartment Rent',amount:1500,date:'2026-02-01',type:'expense',category:'Housing',notes:'Monthly rent'},
  {id:11,name:'Restaurant Dinner',amount:85,date:'2026-02-08',type:'expense',category:'Food & Dining',notes:'Birthday dinner'},
  {id:12,name:'Uber Rides',amount:62,date:'2026-02-10',type:'expense',category:'Transportation',notes:''},
  {id:13,name:'Stock Dividends',amount:340,date:'2026-02-12',type:'income',category:'Investment',notes:'AAPL div'},
  {id:14,name:'Doctor Visit',amount:150,date:'2026-02-15',type:'expense',category:'Healthcare',notes:'Annual checkup'},
  {id:15,name:'Amazon Shopping',amount:210,date:'2026-02-18',type:'expense',category:'Shopping',notes:'Electronics'},
  {id:16,name:'Monthly Salary',amount:5800,date:'2026-03-05',type:'income',category:'Salary',notes:'Mar 2026 salary'},
  {id:17,name:'Apartment Rent',amount:1500,date:'2026-03-01',type:'expense',category:'Housing',notes:'Monthly rent'},
  {id:18,name:'Flight Tickets',amount:420,date:'2026-03-12',type:'expense',category:'Travel',notes:'Weekend trip'},
  {id:19,name:'Freelance Project',amount:900,date:'2026-03-15',type:'income',category:'Freelance',notes:'Design work'},
  {id:20,name:'Internet Bill',amount:60,date:'2026-03-20',type:'expense',category:'Utilities',notes:''},
  {id:21,name:'Coffee Shops',amount:48,date:'2026-03-22',type:'expense',category:'Food & Dining',notes:''},
  {id:22,name:'Performance Bonus',amount:1000,date:'2026-03-28',type:'income',category:'Bonus',notes:'Q1 bonus'},
  {id:23,name:'Monthly Salary',amount:5800,date:'2026-04-05',type:'income',category:'Salary',notes:'Apr 2026 salary'},  
  {id:24,name:'Apartment Rent',amount:1500,date:'2026-04-01',type:'expense',category:'Housing',notes:'Monthly rent'},
];

// ========== INIT ==========
function init() {
  loadFromStorage();
  if (state.transactions.length === 0) {
    state.transactions = SEED;
    saveToStorage();
  }
  applyDarkMode();
  updateCategoryOptions();
  populateCategoryFilter();
  updateBadge();
  render();
  document.getElementById('form-date').value = new Date().toISOString().split('T')[0];
}

// ========== LOCAL STORAGE ==========
function saveToStorage() {
  try {
    localStorage.setItem('financeiq_transactions', JSON.stringify(state.transactions));
    localStorage.setItem('financeiq_dark', state.darkMode);
    localStorage.setItem('financeiq_role', state.role);
    localStorage.setItem('financeiq_compact', state.compactMode);
  } catch(e) {}
}
function loadFromStorage() {
  try {
    const tx = localStorage.getItem('financeiq_transactions');
    if (tx) state.transactions = JSON.parse(tx);
    const dark = localStorage.getItem('financeiq_dark');
    if (dark !== null) state.darkMode = dark === 'true';
    const role = localStorage.getItem('financeiq_role');
    if (role) state.role = role;
    const compact = localStorage.getItem('financeiq_compact');
    if (compact !== null) state.compactMode = compact === 'true';
  } catch(e) {}
}

// ========== DARK MODE ==========
function toggleDark() {
  state.darkMode = !state.darkMode;
  applyDarkMode();
  saveToStorage();
}
function applyDarkMode() {
  document.documentElement.setAttribute('data-theme', state.darkMode ? 'dark' : 'light');
  const btn = document.getElementById('dark-toggle');
  if (btn) btn.innerHTML = state.darkMode ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
  const tog = document.getElementById('dark-toggle-settings');
  if (tog) { tog.className = 'toggle-switch' + (state.darkMode ? ' on' : ''); }
  setTimeout(() => { destroyCharts(); renderCharts(); }, 50);
}

// ========== COMPACT MODE ==========
function toggleCompact() {
  state.compactMode = !state.compactMode;
  const tog = document.getElementById('compact-toggle');
  if (tog) tog.className = 'toggle-switch' + (state.compactMode ? ' on' : '');
  document.querySelectorAll('tbody td').forEach(td => {
    td.style.padding = state.compactMode ? '7px 16px' : '13px 16px';
  });
  saveToStorage();
}

// ========== ROLE ==========
function changeRole(role) {
  state.role = role;
  const badge = document.getElementById('role-badge');
  const sbadge = document.getElementById('settings-role-badge');
  const sel = document.getElementById('role-select');
  const stext = document.getElementById('sidebar-role-text');
  if (badge) { badge.textContent = role.toUpperCase(); badge.className = 'role-badge ' + role; }
  if (sbadge) { sbadge.textContent = role.toUpperCase(); sbadge.className = 'role-badge ' + role; }
  if (sel) sel.value = role;
  if (stext) stext.textContent = role === 'admin' ? 'Administrator' : 'Viewer';
  const addBtn = document.getElementById('add-tx-btn');
  if (addBtn) addBtn.style.display = role === 'admin' ? 'inline-flex' : 'none';
  document.querySelectorAll('.action-btn-edit, .action-btn-delete').forEach(el => {
    el.style.display = role === 'admin' ? 'inline-flex' : 'none';
  });
  saveToStorage();
  render();
}

// ========== TABS ==========
function switchTab(tab) {
  state.activeTab = tab;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  const view = document.getElementById('view-' + tab);
  if (view) { view.classList.add('active'); view.classList.remove('fade-in'); void view.offsetWidth; view.classList.add('fade-in'); }
  const tabBtn = document.getElementById('tab-' + tab);
  if (tabBtn) tabBtn.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(b => {
    if (b.getAttribute('onclick') && b.getAttribute('onclick').indexOf(tab) !== -1) b.classList.add('active');
  });
  const titles = { dashboard:'Dashboard Overview', transactions:'Transactions', insights:'Financial Insights', settings:'Settings' };
  const subs = { dashboard:'Welcome back, Nitanshu 👋', transactions:'Browse and manage your transactions', insights:'Smart analytics from your data', settings:'Customize your experience' };
  document.getElementById('page-title').textContent = titles[tab] || tab;
  document.getElementById('page-subtitle').textContent = subs[tab] || '';
  if (tab === 'insights') renderInsightsCharts();
  if (tab === 'dashboard') { destroyCharts(); renderCharts(); }
}

// ========== SIDEBAR MOBILE ==========
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebar-overlay').classList.toggle('open');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('open');
}

// ========== COMPUTATIONS ==========
function getStats() {
  const income = state.transactions.filter(t => t.type === 'income').reduce((s,t) => s + t.amount, 0);
  const expense = state.transactions.filter(t => t.type === 'expense').reduce((s,t) => s + t.amount, 0);
  const balance = income - expense;
  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
  return { income, expense, balance, savingsRate };
}
function fmt(n) { return '$' + Math.abs(n).toLocaleString('en-US', {minimumFractionDigits:2,maximumFractionDigits:2}); }
function fmtDate(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'}); }

// ========== RENDER ==========
function render() {
  renderStats();
  renderRecentTx();
  renderTable();
  renderCharts();
  renderInsights();
  updateBadge();
  const addBtn = document.getElementById('add-tx-btn');
  if (addBtn) addBtn.style.display = state.role === 'admin' ? 'inline-flex' : 'none';
  const tog = document.getElementById('compact-toggle');
  if (tog) tog.className = 'toggle-switch' + (state.compactMode ? ' on' : '');
  const darkTog = document.getElementById('dark-toggle-settings');
  if (darkTog) darkTog.className = 'toggle-switch' + (state.darkMode ? ' on' : '');
}
function updateBadge() {
  const el = document.getElementById('tx-count-badge');
  if (el) el.textContent = state.transactions.length;
}
function renderStats() {
  const s = getStats();
  animateValue('stat-balance', s.balance, true);
  animateValue('stat-income', s.income);
  animateValue('stat-expense', s.expense);
  const sv = document.getElementById('stat-savings');
  if (sv) sv.textContent = s.savingsRate + '%';
  const bc = document.getElementById('stat-balance-change');
  if (bc) {
    bc.className = 'stat-change ' + (s.balance >= 0 ? 'up' : 'down');
    bc.innerHTML = s.balance >= 0 ? '<i class="fas fa-arrow-up"></i> Positive balance' : '<i class="fas fa-arrow-down"></i> Deficit';
  }
}
function animateValue(id, target, signed=false) {
  const el = document.getElementById(id);
  if (!el) return;
  const prefix = signed && target < 0 ? '-' : '';
  el.textContent = prefix + fmt(target);
}
function renderRecentTx() {
  const el = document.getElementById('recent-tx-list');
  if (!el) return;
  const sorted = [...state.transactions].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0,5);
  if (sorted.length === 0) { el.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>No transactions yet. Add your first one!</p></div>'; return; }
  el.innerHTML = sorted.map(t => \`
    <div style="display:flex;align-items:center;gap:14px;padding:12px 0;border-bottom:1px solid var(--border-color);" class="fade-in">
      <div style="width:38px;height:38px;border-radius:10px;background:rgba(99,102,241,0.1);display:flex;align-items:center;justify-content:center;color:\${t.type==='income'?'#10b981':'#f43f5e'};font-size:0.85rem;flex-shrink:0;">
        <i class="\${CAT_ICONS[t.category]||'fas fa-circle'}"></i>
      </div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:0.85rem;font-weight:600;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">\${esc(t.name)}</div>
        <div style="font-size:0.75rem;color:var(--text-muted);">\${t.category} · \${fmtDate(t.date)}</div>
      </div>
      <div class="tx-amount \${t.type}" style="font-size:0.9rem;">\${t.type==='income'?'+':'-'}\${fmt(t.amount)}</div>
    </div>
  \`).join('');
}

// ========== CHARTS ==========
let lineChartInst = null, doughnutChartInst = null, barChartInst = null;
function destroyCharts() {
  if (lineChartInst) { lineChartInst.destroy(); lineChartInst = null; }
  if (doughnutChartInst) { doughnutChartInst.destroy(); doughnutChartInst = null; }
}
function getChartColors() {
  const dark = state.darkMode;
  return { grid: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', text: dark ? '#94a3b8' : '#64748b' };
}
function renderCharts() {
  const cc = getChartColors();
  // Monthly data
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const monthlyIncome = Array(12).fill(0);
  const monthlyExpense = Array(12).fill(0);
  state.transactions.forEach(t => {
    const m = parseInt(t.date.split('-')[1]) - 1;
    if (t.type === 'income') monthlyIncome[m] += t.amount;
    else monthlyExpense[m] += t.amount;
  });
  const activeMonths = months.filter((_,i) => monthlyIncome[i] > 0 || monthlyExpense[i] > 0);
  const activeIdxs = months.map((_,i) => i).filter(i => monthlyIncome[i] > 0 || monthlyExpense[i] > 0);

  // Line Chart
  const lc = document.getElementById('lineChart');
  if (lc) {
    if (lineChartInst) lineChartInst.destroy();
    lineChartInst = new Chart(lc, {
      type: 'line',
      data: {
        labels: activeMonths.length > 0 ? activeMonths : months.slice(0,4),
        datasets: [
          { label: 'Income', data: activeIdxs.length > 0 ? activeIdxs.map(i => monthlyIncome[i]) : monthlyIncome.slice(0,4),
            borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.08)', fill: true, tension: 0.4, pointRadius: 5, pointBackgroundColor: '#10b981', borderWidth: 2.5 },
          { label: 'Expenses', data: activeIdxs.length > 0 ? activeIdxs.map(i => monthlyExpense[i]) : monthlyExpense.slice(0,4),
            borderColor: '#f43f5e', backgroundColor: 'rgba(244,63,94,0.08)', fill: true, tension: 0.4, pointRadius: 5, pointBackgroundColor: '#f43f5e', borderWidth: 2.5 }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } }, scales: {
        x: { grid: { color: cc.grid }, ticks: { color: cc.text, font: { family: 'Inter', size: 11 } } },
        y: { grid: { color: cc.grid }, ticks: { color: cc.text, font: { family: 'Inter', size: 11 }, callback: v => '$' + v.toLocaleString() } }
      } }
    });
  }

  // Doughnut Chart
  const dc = document.getElementById('doughnutChart');
  const catExpenses = {};
  state.transactions.filter(t => t.type === 'expense').forEach(t => {
    catExpenses[t.category] = (catExpenses[t.category] || 0) + t.amount;
  });
  const catLabels = Object.keys(catExpenses).sort((a,b) => catExpenses[b] - catExpenses[a]).slice(0,6);
  const catData = catLabels.map(k => catExpenses[k]);
  const catColors = catLabels.map(k => CAT_COLORS[k] || '#94a3b8');
  if (dc) {
    if (doughnutChartInst) doughnutChartInst.destroy();
    doughnutChartInst = new Chart(dc, {
      type: 'doughnut',
      data: { labels: catLabels, datasets: [{ data: catData, backgroundColor: catColors, borderWidth: 2, borderColor: state.darkMode ? '#1e293b' : '#fff', hoverBorderWidth: 3 }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: '70%', plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ' ' + ctx.label + ': ' + fmt(ctx.raw) } } } }
    });
  }
  // Custom legend
  const leg = document.getElementById('legend-container');
  if (leg) {
    leg.innerHTML = catLabels.map((l,i) => \`<div style="display:flex;align-items:center;gap:5px;font-size:0.72rem;color:var(--text-secondary);"><span style="width:9px;height:9px;border-radius:2px;background:\${catColors[i]};display:inline-block;flex-shrink:0;"></span>\${l}</div>\`).join('');
  }
}

function renderInsightsCharts() {
  const cc = getChartColors();
  const months = ['Jan','Feb','Mar','Apr'];
  const monthlyIncome = Array(12).fill(0);
  const monthlyExpense = Array(12).fill(0);
  state.transactions.forEach(t => {
    const m = parseInt(t.date.split('-')[1]) - 1;
    if (t.type === 'income') monthlyIncome[m] += t.amount;
    else monthlyExpense[m] += t.amount;
  });
  const activeIdxs = [0,1,2,3,4,5,6,7,8,9,10,11].filter(i => monthlyIncome[i] > 0 || monthlyExpense[i] > 0);
  const aMonths = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const labels = activeIdxs.length > 0 ? activeIdxs.map(i => aMonths[i]) : months;

  const bc = document.getElementById('barChart');
  if (bc) {
    if (barChartInst) { barChartInst.destroy(); barChartInst = null; }
    barChartInst = new Chart(bc, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Income', data: activeIdxs.length > 0 ? activeIdxs.map(i => monthlyIncome[i]) : monthlyIncome.slice(0,4),
            backgroundColor: 'rgba(16,185,129,0.75)', borderRadius: 6, borderSkipped: false },
          { label: 'Expenses', data: activeIdxs.length > 0 ? activeIdxs.map(i => monthlyExpense[i]) : monthlyExpense.slice(0,4),
            backgroundColor: 'rgba(244,63,94,0.75)', borderRadius: 6, borderSkipped: false }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: cc.text, font: { family: 'Inter', size: 11 } } }, tooltip: { mode: 'index', intersect: false } }, scales: {
        x: { grid: { display: false }, ticks: { color: cc.text } },
        y: { grid: { color: cc.grid }, ticks: { color: cc.text, callback: v => '$' + v.toLocaleString() } }
      } }
    });
  }
  renderCategoryBreakdown();
}

function renderCategoryBreakdown() {
  const el = document.getElementById('category-breakdown');
  if (!el) return;
  const catExpenses = {};
  let total = 0;
  state.transactions.filter(t => t.type === 'expense').forEach(t => {
    catExpenses[t.category] = (catExpenses[t.category] || 0) + t.amount;
    total += t.amount;
  });
  const sorted = Object.entries(catExpenses).sort((a,b) => b[1] - a[1]).slice(0,6);
  if (sorted.length === 0) { el.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>No expense data</p></div>'; return; }
  el.innerHTML = sorted.map(([cat, amt]) => \`
    <div style="margin-bottom:14px;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <i class="\${CAT_ICONS[cat]||'fas fa-circle'}" style="color:\${CAT_COLORS[cat]||'#94a3b8'};font-size:0.8rem;width:14px;"></i>
          <span style="font-size:0.82rem;font-weight:600;color:var(--text-primary);">\${cat}</span>
        </div>
        <span style="font-size:0.82rem;font-weight:700;color:var(--text-primary);">\${fmt(amt)}</span>
      </div>
      <div class="progress-bar-bg">
        <div class="progress-bar" style="width:\${total > 0 ? Math.round((amt/total)*100) : 0}%;background:\${CAT_COLORS[cat]||'#94a3b8'};"></div>
      </div>
      <div style="font-size:0.7rem;color:var(--text-muted);margin-top:3px;">\${total > 0 ? Math.round((amt/total)*100) : 0}% of total expenses</div>
    </div>
  \`).join('');
}

function renderInsights() {
  const el = document.getElementById('insights-grid');
  if (!el) return;
  const stats = getStats();
  const catExpenses = {};
  state.transactions.filter(t => t.type === 'expense').forEach(t => { catExpenses[t.category] = (catExpenses[t.category] || 0) + t.amount; });
  const topCat = Object.entries(catExpenses).sort((a,b) => b[1]-a[1])[0];

  // Monthly comparison
  const monthlyIncome = Array(12).fill(0); const monthlyExpense = Array(12).fill(0);
  state.transactions.forEach(t => {
    const m = parseInt(t.date.split('-')[1]) - 1;
    if (t.type === 'income') monthlyIncome[m] += t.amount;
    else monthlyExpense[m] += t.amount;
  });
  const activeMonths = [0,1,2,3,4,5,6,7,8,9,10,11].filter(i => monthlyIncome[i] > 0 || monthlyExpense[i] > 0);
  let monthTrend = 'No previous data';
  if (activeMonths.length >= 2) {
    const last = activeMonths[activeMonths.length-1];
    const prev = activeMonths[activeMonths.length-2];
    const diff = monthlyExpense[last] - monthlyExpense[prev];
    monthTrend = diff > 0 ? \`↑ +\${fmt(diff)} vs prev month\` : \`↓ \${fmt(Math.abs(diff))} vs prev month\`;
  }

  const txCount = state.transactions.length;
  const avgExpense = state.transactions.filter(t=>t.type==='expense').length > 0
    ? stats.expense / state.transactions.filter(t=>t.type==='expense').length : 0;

  const cards = [
    { icon: 'fas fa-fire', color: '#f43f5e', bg: 'rgba(244,63,94,0.1)', label: 'Highest Spending Category', value: topCat ? topCat[0] : 'N/A', desc: topCat ? fmt(topCat[1]) + ' total spent' : 'No expense data' },
    { icon: 'fas fa-chart-line', color: '#6366f1', bg: 'rgba(99,102,241,0.1)', label: 'Monthly Expense Trend', value: monthTrend, desc: activeMonths.length >= 2 ? 'Based on last 2 active months' : 'Need more data' },
    { icon: 'fas fa-piggy-bank', color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: 'Savings Rate', value: stats.savingsRate + '%', desc: stats.savingsRate >= 20 ? '✅ Healthy savings rate!' : stats.savingsRate > 0 ? '⚠️ Try to save at least 20%' : '❌ Spending exceeds income' },
    { icon: 'fas fa-receipt', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'Avg Transaction Size', value: fmt(avgExpense), desc: txCount + ' total transactions logged' },
    { icon: 'fas fa-balance-scale', color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', label: 'Income vs Expenses', value: stats.income > stats.expense ? 'Surplus' : 'Deficit', desc: 'Difference: ' + fmt(Math.abs(stats.income - stats.expense)) },
    { icon: 'fas fa-calendar-check', color: '#06b6d4', bg: 'rgba(6,182,212,0.1)', label: 'Busiest Category', value: topCat ? topCat[0] : 'N/A', desc: topCat ? \`\${Math.round((topCat[1]/stats.expense)*100)}% of total expenses\` : 'No data yet' },
  ];
  el.innerHTML = cards.map(c => \`
    <div class="insight-card fade-in">
      <div class="insight-icon" style="background:\${c.bg};color:\${c.color};"><i class="\${c.icon}"></i></div>
      <div>
        <div class="insight-label">\${c.label}</div>
        <div class="insight-value">\${c.value}</div>
        <div class="insight-desc">\${c.desc}</div>
      </div>
    </div>
  \`).join('');
}

// ========== TABLE ==========
function getFilteredTx() {
  let tx = [...state.transactions];
  const f = state.filters;
  if (f.search) { const s = f.search.toLowerCase(); tx = tx.filter(t => t.name.toLowerCase().includes(s) || t.category.toLowerCase().includes(s) || (t.notes||'').toLowerCase().includes(s)); }
  if (f.type) tx = tx.filter(t => t.type === f.type);
  if (f.category) tx = tx.filter(t => t.category === f.category);
  if (f.month) tx = tx.filter(t => t.date.split('-')[1] === f.month);
  tx.sort((a,b) => {
    let va = a[state.sortKey], vb = b[state.sortKey];
    if (state.sortKey === 'amount') { va = +va; vb = +vb; }
    if (va < vb) return state.sortDir === 'asc' ? -1 : 1;
    if (va > vb) return state.sortDir === 'asc' ? 1 : -1;
    return 0;
  });
  return tx;
}
function renderTable() {
  const tx = getFilteredTx();
  const total = tx.length;
  const pages = Math.max(1, Math.ceil(total / state.pageSize));
  if (state.currentPage > pages) state.currentPage = 1;
  const start = (state.currentPage - 1) * state.pageSize;
  const page = tx.slice(start, start + state.pageSize);
  const tbody = document.getElementById('tx-table-body');
  const empty = document.getElementById('tx-empty');
  const sub = document.getElementById('tx-subtitle');
  if (sub) sub.textContent = \`Showing \${Math.min(start+1,total)}–\${Math.min(start+state.pageSize,total)} of \${total} record\${total!==1?'s':''}\`;
  if (!tbody) return;
  if (page.length === 0) {
    tbody.innerHTML = '';
    if (empty) empty.style.display = 'block';
  } else {
    if (empty) empty.style.display = 'none';
    tbody.innerHTML = page.map(t => {
      const color = CAT_COLORS[t.category] || '#94a3b8';
      const canEdit = state.role === 'admin';
      return \`<tr class="fade-in">
        <td style="color:var(--text-secondary);font-size:0.8rem;">\${fmtDate(t.date)}</td>
        <td>
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:32px;height:32px;border-radius:8px;background:\${color}22;display:flex;align-items:center;justify-content:center;color:\${color};font-size:0.78rem;flex-shrink:0;"><i class="\${CAT_ICONS[t.category]||'fas fa-circle'}"></i></div>
            <div>
              <div style="font-weight:600;font-size:0.84rem;">\${esc(t.name)}</div>
              \${t.notes ? \`<div style="font-size:0.72rem;color:var(--text-muted);">\${esc(t.notes)}</div>\` : ''}
            </div>
          </div>
        </td>
        <td><span class="tx-category" style="background:\${color}20;color:\${color};"><i class="\${CAT_ICONS[t.category]||'fas fa-circle'}" style="font-size:0.7rem;"></i>\${t.category}</span></td>
        <td><span class="tx-type \${t.type}">\${t.type}</span></td>
        <td style="text-align:right;"><span class="tx-amount \${t.type}">\${t.type==='income'?'+':'-'}\${fmt(t.amount)}</span></td>
        <td style="text-align:center;">
          <div style="display:flex;justify-content:center;gap:6px;">
            \${canEdit ? \`<button class="btn btn-outline btn-sm action-btn-edit" onclick="openEditModal(\${t.id})" title="Edit"><i class="fas fa-pen" style="color:var(--accent);"></i></button>
            <button class="btn btn-outline btn-sm action-btn-delete" onclick="openDeleteModal(\${t.id})" title="Delete"><i class="fas fa-trash" style="color:#f43f5e;"></i></button>\` : \`<span style="font-size:0.75rem;color:var(--text-muted);">View only</span>\`}
          </div>
        </td>
      </tr>\`;
    }).join('');
  }
  renderPagination(total, pages);
}
function renderPagination(total, pages) {
  const info = document.getElementById('pagination-info');
  const btns = document.getElementById('page-btns');
  if (info) { const s = (state.currentPage-1)*state.pageSize; info.textContent = \`Showing \${Math.min(s+1,total)}–\${Math.min(s+state.pageSize,total)} of \${total} record\${total!==1?'s':''}\`; }
  if (!btns) return;
  let html = \`<button class="page-btn" onclick="changePage(\${state.currentPage-1})" \${state.currentPage===1?'disabled':''}>‹</button>\`;
  for (let i = 1; i <= pages; i++) {
    if (pages <= 7 || Math.abs(i-state.currentPage) <= 2 || i===1 || i===pages) {
      html += \`<button class="page-btn \${i===state.currentPage?'active':''}" onclick="changePage(\${i})">\${i}</button>\`;
    } else if (Math.abs(i-state.currentPage) === 3) { html += '<span style="padding:5px;">…</span>'; }
  }
  html += \`<button class="page-btn" onclick="changePage(\${state.currentPage+1})" \${state.currentPage===pages?'disabled':''}>›</button>\`;
  btns.innerHTML = html;
}
function changePage(p) {
  const pages = Math.ceil(getFilteredTx().length / state.pageSize);
  if (p < 1 || p > pages) return;
  state.currentPage = p;
  renderTable();
}
function sortTable(key) {
  if (state.sortKey === key) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
  else { state.sortKey = key; state.sortDir = 'asc'; }
  document.querySelectorAll('.sort-indicator').forEach(el => { el.textContent = '↕'; el.classList.remove('active'); });
  const ind = document.getElementById('sort-' + key);
  if (ind) { ind.textContent = state.sortDir === 'asc' ? '↑' : '↓'; ind.classList.add('active'); }
  state.currentPage = 1;
  renderTable();
}
function applyFilters() {
  state.filters.search = document.getElementById('search-input').value;
  state.filters.type = document.getElementById('filter-type').value;
  state.filters.category = document.getElementById('filter-category').value;
  state.filters.month = document.getElementById('filter-month').value;
  state.currentPage = 1;
  renderTable();
}
function clearFilters() {
  document.getElementById('search-input').value = '';
  document.getElementById('filter-type').value = '';
  document.getElementById('filter-category').value = '';
  document.getElementById('filter-month').value = '';
  state.filters = { search:'', type:'', category:'', month:'' };
  state.currentPage = 1;
  renderTable();
}
function populateCategoryFilter() {
  const sel = document.getElementById('filter-category');
  if (!sel) return;
  const all = [...INCOME_CATS, ...EXPENSE_CATS];
  sel.innerHTML = '<option value="">All Categories</option>' + all.map(c => \`<option value="\${c}">\${c}</option>\`).join('');
}

// ========== MODAL ==========
function openModal(id=null) {
  state.editingId = id;
  const title = document.getElementById('modal-title');
  const saveBtn = document.getElementById('modal-save-btn');
  if (id !== null) {
    const t = state.transactions.find(x => x.id === id);
    if (!t) return;
    title.innerHTML = '<i class="fas fa-pen" style="color:var(--accent);margin-right:8px;"></i>Edit Transaction';
    document.getElementById('form-name').value = t.name;
    document.getElementById('form-amount').value = t.amount;
    document.getElementById('form-date').value = t.date;
    document.getElementById('form-type').value = t.type;
    updateCategoryOptions();
    document.getElementById('form-category').value = t.category;
    document.getElementById('form-notes').value = t.notes || '';
  } else {
    title.innerHTML = '<i class="fas fa-plus-circle" style="color:var(--accent);margin-right:8px;"></i>Add Transaction';
    document.getElementById('form-name').value = '';
    document.getElementById('form-amount').value = '';
    document.getElementById('form-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('form-type').value = 'expense';
    updateCategoryOptions();
    document.getElementById('form-notes').value = '';
  }
  document.getElementById('modal-overlay').classList.add('open');
}
function openEditModal(id) { openModal(id); }
function closeModal() { document.getElementById('modal-overlay').classList.remove('open'); state.editingId = null; }
function updateCategoryOptions() {
  const type = document.getElementById('form-type').value;
  const cats = type === 'income' ? INCOME_CATS : EXPENSE_CATS;
  const sel = document.getElementById('form-category');
  if (sel) sel.innerHTML = cats.map(c => \`<option value="\${c}">\${c}</option>\`).join('');
}
function saveTransaction() {
  const name = document.getElementById('form-name').value.trim();
  const amount = parseFloat(document.getElementById('form-amount').value);
  const date = document.getElementById('form-date').value;
  const type = document.getElementById('form-type').value;
  const category = document.getElementById('form-category').value;
  const notes = document.getElementById('form-notes').value.trim();
  if (!name || !amount || !date || !type || !category) { alert('Please fill in all required fields.'); return; }
  if (amount <= 0) { alert('Amount must be greater than 0.'); return; }
  if (state.editingId !== null) {
    const idx = state.transactions.findIndex(x => x.id === state.editingId);
    if (idx > -1) state.transactions[idx] = { ...state.transactions[idx], name, amount, date, type, category, notes };
  } else {
    const newId = state.transactions.length > 0 ? Math.max(...state.transactions.map(t=>t.id)) + 1 : 1;
    state.transactions.push({ id: newId, name, amount, date, type, category, notes });
  }
  saveToStorage();
  closeModal();
  render();
  populateCategoryFilter();
}
function openDeleteModal(id) { state.deletingId = id; document.getElementById('delete-modal-overlay').classList.add('open'); }
function closeDeleteModal() { document.getElementById('delete-modal-overlay').classList.remove('open'); state.deletingId = null; }
function confirmDelete() {
  if (state.deletingId === null) return;
  state.transactions = state.transactions.filter(t => t.id !== state.deletingId);
  saveToStorage();
  closeDeleteModal();
  render();
}
function clearAllData() {
  if (!confirm('Are you sure you want to delete ALL transactions? This cannot be undone.')) return;
  state.transactions = [];
  saveToStorage();
  render();
}

// ========== EXPORT ==========
function toggleExportMenu() {
  document.getElementById('export-dropdown').classList.toggle('open');
}
document.addEventListener('click', e => {
  const menu = document.querySelector('.export-menu');
  if (menu && !menu.contains(e.target)) document.getElementById('export-dropdown').classList.remove('open');
});
function exportData(format) {
  document.getElementById('export-dropdown').classList.remove('open');
  if (format === 'csv') {
    const headers = ['Date','Description','Category','Type','Amount','Notes'];
    const rows = state.transactions.map(t => [t.date, '"'+t.name+'"', t.category, t.type, t.amount, '"'+(t.notes||'')+'"']);
    const csv = [headers, ...rows].map(r => r.join(',')).join(String.fromCharCode(10));
    download(csv, 'transactions.csv', 'text/csv');
  } else {
    download(JSON.stringify(state.transactions, null, 2), 'transactions.json', 'application/json');
  }
}
function download(content, filename, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], {type}));
  a.download = filename;
  a.click();
}

// ========== UTILS ==========
function esc(str) { const d = document.createElement('div'); d.appendChild(document.createTextNode(str||'')); return d.innerHTML; }

// ========== BOOT ==========
window.addEventListener('DOMContentLoaded', init);
</script>
</body>
</html>`)
})

export default app

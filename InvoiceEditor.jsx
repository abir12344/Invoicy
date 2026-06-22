// ────────────────────────────────────────────────────────────────────────────
// InvoiceEditor.jsx — interactive multi-screen invoice prototype
//
// Visual system: confident fintech — Wise-inspired palette (bright green
// #9FE870 + deep forest #163300) on a dashboard layout: persistent sidebar,
// top bar, KPI cards with trend deltas, chart panels, and a searchable data
// table. Manrope type, tabular figures. Product chrome is bold and trustworthy;
// the generated invoice document stays clean for the client.
//
// Screens: Dashboard (KPIs + charts + table) → Create → pre-send → Sending →
// Confirmation → Detail (status + timeline) → Send reminder / Mark as paid.
// One shared in-memory store drives every screen. Statuses are real and never
// conveyed by colour alone (a word always carries meaning, WCAG 2.1 AA).
// No backend, no AI.  NOTE: KPI deltas + the monthly chart series are
// illustrative sample data; all other figures are computed from the store.
// ────────────────────────────────────────────────────────────────────────────

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useAuth } from "./src/context/AuthContext.jsx";
import { supabase } from "./src/lib/supabase.js";
import {
  Plus, Trash2, Send, Check, FileText, Download, ExternalLink, ArrowLeft,
  Eye, CheckCircle2, AlertCircle, Clock, Bell, ChevronRight, X, Receipt,
  Search, SlidersHorizontal, Settings, HelpCircle, LayoutDashboard, Users,
  Wallet, BarChart3, ChevronDown, MoreVertical, ArrowUpRight, ArrowDownRight, Calendar,
} from "lucide-react";

// ── Design tokens (Wise-inspired) ────────────────────────────────────────────
const C = {
  bg: "#F5F6F2", panel: "#FFFFFF", raised: "#F0F2EC", border: "#E3E7DD", borderMid: "#D2D8CB",
  text: "#0E2B12", text2: "#566457", text3: "#8A968B",
  accent: "#9FE870", accentHi: "#8DDB59", accentText: "#163300", forest: "#163300",
  good: "#2E7D46", ring: "rgba(159,232,112,0.55)",
  pCanvas: "#ECEEE8", pPaper: "#FFFFFF", pInk: "#0E2B12", pInk2: "#566457",
  pInk3: "#9AA89B", pLine: "#EAEDE6", pAccent: "#163300",
};

const STATUS = {
  draft:   { label: "Draft",   text: "#566457", tint: "#ECEEE8", dot: "#9AA89B", Icon: FileText },
  sent:    { label: "Sent",    text: "#1F5C8F", tint: "#E4EFF8", dot: "#3B7CB8", Icon: Send },
  viewed:  { label: "Viewed",  text: "#1A6E5B", tint: "#DEF1EB", dot: "#2E9E86", Icon: Eye },
  paid:    { label: "Paid",    text: "#226E3C", tint: "#E1F3E4", dot: "#3FA46A", Icon: CheckCircle2 },
  overdue: { label: "Overdue", text: "#A33A2E", tint: "#F8E5E1", dot: "#D8604E", Icon: AlertCircle },
};
const AV_COLORS = ["#2F6F4E", "#3B6FA8", "#7A5AA6", "#B0743A", "#3F8E8A", "#A24A57"];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
.inv-root *, .inv-root *::before, .inv-root *::after { box-sizing: border-box; }
.inv-root {
  --bg:${C.bg};--panel:${C.panel};--raised:${C.raised};--border:${C.border};--borderMid:${C.borderMid};
  --text:${C.text};--text2:${C.text2};--text3:${C.text3};--accent:${C.accent};--accentHi:${C.accentHi};
  --accentText:${C.accentText};--forest:${C.forest};--good:${C.good};--ring:${C.ring};
  --pCanvas:${C.pCanvas};--pPaper:${C.pPaper};--pInk:${C.pInk};--pInk2:${C.pInk2};--pInk3:${C.pInk3};--pLine:${C.pLine};--pAccent:${C.pAccent};
  --shadow:0 1px 2px rgba(22,51,0,.04), 0 8px 24px rgba(22,51,0,.06);
  --shadow-sm:0 1px 2px rgba(22,51,0,.05);
  --radius:20px;
  color-scheme: light; background: var(--bg); color: var(--text); min-height: 100vh;
  font-family: 'Manrope', ui-sans-serif, system-ui, sans-serif; font-size: 14.5px; line-height: 1.5;
  -webkit-font-smoothing: antialiased; letter-spacing: -0.01em;
}
.inv-root h1, .inv-root h2, .inv-root h3 { font-weight: 800; letter-spacing: -0.025em; margin: 0; }
.mono { font-variant-numeric: tabular-nums lining-nums; }
.fade { animation: rise .42s cubic-bezier(.2,.7,.3,1) both; }
@keyframes rise { from { opacity:0; transform: translateY(10px);} to { opacity:1; transform:none;} }
.sr-only { position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0; }

/* buttons */
.btn { display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;padding:11px 20px;
  font-family:inherit;font-weight:700;font-size:15px;letter-spacing:-0.01em;cursor:pointer;white-space:nowrap;border:0;
  transition:background .15s,border-color .15s,color .15s,transform .08s,box-shadow .15s; }
.btn:active { transform: translateY(1px); }
.btn:focus-visible { outline:none; box-shadow:0 0 0 4px var(--ring); }
.btn-primary { background:var(--accent);color:var(--accentText); }
.btn-primary:hover { background:var(--accentHi); }
.btn-ghost { background:var(--panel);color:var(--text);border:1px solid var(--borderMid); }
.btn-ghost:hover { background:var(--raised);border-color:var(--text3); }
.iconbtn { display:inline-flex;align-items:center;gap:7px;background:var(--panel);border:1px solid var(--borderMid);
  color:var(--text);border-radius:999px;padding:8px 14px;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:background .15s; }
.iconbtn:hover { background:var(--raised); }
.iconbtn:focus-visible { outline:none; box-shadow:0 0 0 4px var(--ring); }
.back { display:inline-flex;align-items:center;gap:7px;background:none;border:0;color:var(--text2);
  font-family:inherit;font-weight:700;font-size:14.5px;cursor:pointer;padding:6px 0;margin-bottom:20px;transition:color .15s; }
.back:hover { color:var(--text); }
.brand-mark { width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:var(--forest);color:var(--accent);flex:none; }

.av { width:42px;height:42px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:800;font-size:15px;flex:none; }
.av.sm { width:36px;height:36px;font-size:13px; } .av.lg { width:52px;height:52px;font-size:18px; }
.badge { display:inline-flex;align-items:center;gap:7px;font-weight:700;font-size:12.5px;padding:5px 11px;border-radius:999px;white-space:nowrap; }
.badge .dot { width:7px;height:7px;border-radius:50%;flex:none; }

/* ── dashboard shell ─────────────────────────────────────────────────────── */
.dash { display:flex; min-height:100vh; }
.sidebar { width:248px;flex:none;background:var(--panel);border-right:1px solid var(--border);display:flex;flex-direction:column;
  padding:20px 14px;position:sticky;top:0;height:100vh; }
.side-brand { display:flex;align-items:center;gap:11px;font-weight:800;font-size:18px;letter-spacing:-0.025em;padding:6px 10px;margin-bottom:22px; }
.side-nav { display:flex;flex-direction:column;gap:3px; }
.side-cap { font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--text3);padding:0 12px;margin:14px 0 8px; }
.nav-item { display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:none;border:0;color:var(--text2);
  font:inherit;font-weight:600;font-size:14.5px;cursor:pointer;text-align:left;width:100%;transition:background .14s,color .14s; }
.nav-item:hover { background:var(--raised);color:var(--text); }
.nav-item.active { background:var(--forest);color:#fff; }
.nav-item.active svg { color:var(--accent); }
.side-spacer { flex:1; }
.side-user { display:flex;align-items:center;gap:11px;padding:12px 8px 4px;margin-top:10px;border-top:1px solid var(--border); }
.side-user .nm { font-weight:700;font-size:14px;line-height:1.3; } .side-user .rl { font-size:12.5px;color:var(--text2); }

.main { flex:1;min-width:0;display:flex;flex-direction:column;height:100vh;overflow:hidden; }
.topbar { display:flex;align-items:center;justify-content:space-between;gap:16px;padding:20px 30px;border-bottom:1px solid var(--border);flex-wrap:wrap; }
.topbar h1 { font-size:23px; } .topbar .sub { margin:3px 0 0;color:var(--text2);font-size:13.5px;font-weight:500; }
.topbar .acts { display:flex;gap:10px;align-items:center;flex-wrap:wrap; }
.pill-btn { display:inline-flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--borderMid);border-radius:12px;
  padding:9px 14px;font:inherit;font-weight:600;font-size:14px;color:var(--text);cursor:pointer;transition:background .14s,border-color .14s; }
.pill-btn:hover { background:var(--raised); }
.range { display:inline-flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--borderMid);border-radius:12px;padding:9px 12px;font-weight:600;font-size:14px;color:var(--text); }
.range:focus-within { border-color:var(--forest);box-shadow:0 0 0 4px var(--ring); }
.range .cal { color:var(--text2); } .range .chev { color:var(--text2);pointer-events:none; }
.range select { appearance:none;-webkit-appearance:none;border:0;background:none;font:inherit;font-weight:700;color:var(--text);cursor:pointer;outline:none;padding:0; }
.range-note { color:var(--text2);font-size:13px;font-weight:600;margin:0 0 14px; }
.range-note strong { color:var(--text);font-weight:800; }
.content { flex:1;overflow-y:auto;padding:22px 30px 48px; }

.kpis { display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:18px; }
.kpi { background:var(--panel);border:1px solid var(--border);border-radius:18px;padding:18px 20px;box-shadow:var(--shadow-sm); }
.kpi .top { display:flex;align-items:center;gap:9px;color:var(--text2);font-weight:700;font-size:13.5px;margin-bottom:13px; }
.kpi .ic { width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:var(--raised);color:var(--forest); }
.kpi .val { font-size:27px;font-weight:800;letter-spacing:-0.025em; }
.kpi .foot { display:flex;align-items:center;gap:8px;margin-top:9px;font-size:12.5px;color:var(--text3);font-weight:600; }
.delta { display:inline-flex;align-items:center;gap:2px;padding:2px 7px 2px 5px;border-radius:999px;font-weight:700;font-size:12px; }
.delta.up { background:#E1F3E4;color:#226E3C; } .delta.down { background:#F8E5E1;color:#A33A2E; }

.panels { display:grid;grid-template-columns:1.5fr 1fr;gap:16px;margin-bottom:18px; }
.panel { background:var(--panel);border:1px solid var(--border);border-radius:20px;padding:22px;box-shadow:var(--shadow-sm); }
.panel-h { display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px;flex-wrap:wrap; }
.panel-h h3 { font-size:16px; }
.panel-ctl { display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--text2);border:1px solid var(--border);border-radius:10px;padding:6px 10px;cursor:pointer;background:var(--panel); }

.legend { display:flex;gap:16px;align-items:center;flex-wrap:wrap; }
.leg { display:inline-flex;align-items:center;gap:7px;font-size:13px;color:var(--text2);font-weight:600; }
.leg .d { width:9px;height:9px;border-radius:3px;flex:none; }
.bars { display:flex;align-items:flex-end;gap:8px;height:210px;padding-top:8px; }
.bcol { flex:1;display:flex;flex-direction:column;align-items:center;gap:9px;height:100%;justify-content:flex-end; }
.bgrp { display:flex;align-items:flex-end;gap:4px;height:100%;width:100%;justify-content:center; }
.bseg { width:14px;min-height:4px;border-radius:6px 6px 4px 4px;transition:filter .15s;cursor:default; }
.bcol:hover .bseg { filter:brightness(1.06); }
.bx { font-size:12.5px;color:var(--text3);font-weight:700; }
.bcol.active .bx { color:var(--forest); }

.bd-total { font-size:30px;font-weight:800;letter-spacing:-0.025em;margin:0 0 16px; }
.seg-bar { display:flex;height:14px;border-radius:999px;overflow:hidden;gap:3px;margin-bottom:22px; }
.seg { height:100%;border-radius:4px;min-width:6px; }
.bd-legend { display:grid;grid-template-columns:1fr 1fr;gap:16px; }
.bd-item .l { display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text2);font-weight:600; }
.bd-item .l .d { width:9px;height:9px;border-radius:3px;flex:none; }
.bd-item .v { font-weight:800;font-size:16px;margin-top:4px; }
.bd-empty { color:var(--text2);font-weight:600;padding:8px 0 16px; }

.tcard { background:var(--panel);border:1px solid var(--border);border-radius:20px;padding:22px;box-shadow:var(--shadow-sm); }
.tcard-top { display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:6px;flex-wrap:wrap; }
.tcard-top h3 { font-size:18px; }
.tcard-tools { display:flex;gap:10px;align-items:center;flex-wrap:wrap; }
.search { display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--borderMid);border-radius:12px;padding:9px 12px;min-width:230px;transition:border-color .15s,box-shadow .15s; }
.search:focus-within { border-color:var(--forest);box-shadow:0 0 0 4px var(--ring); }
.search input { border:0;background:none;font:inherit;color:var(--text);width:100%;outline:none;font-weight:500; }
.search input::placeholder { color:var(--text3); }
.sel { border:1px solid var(--borderMid);border-radius:12px;padding:9px 12px;font:inherit;font-weight:700;color:var(--text);background:var(--panel);cursor:pointer; }
.sel:focus-visible { outline:none;box-shadow:0 0 0 4px var(--ring); }
.tbl2 { width:100%;border-collapse:collapse;margin-top:8px; }
.tbl2 th { text-align:left;font-size:12.5px;font-weight:700;color:var(--text2);padding:14px 12px;border-bottom:1px solid var(--border);white-space:nowrap; }
.tbl2 th.r { text-align:right; }
.tbl2 td { padding:13px 12px;border-bottom:1px solid var(--border);vertical-align:middle; }
.tbl2 tr:last-child td { border-bottom:0; }
.tbl2 tbody tr { cursor:pointer;transition:background .12s; }
.tbl2 tbody tr:hover td { background:var(--raised); }
.tbl2 tbody tr:focus-visible { outline:none;box-shadow:inset 0 0 0 2px var(--ring); }
.tc-client { display:flex;align-items:center;gap:12px;min-width:0; }
.tc-client .nm { font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
.tc-client .sub { font-size:12.5px;color:var(--text3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
.amt2 { font-weight:800;text-align:right;white-space:nowrap; }
.over-note { color:#A33A2E;font-weight:700;font-size:12px; }
.kebab { background:none;border:0;color:var(--text3);cursor:pointer;padding:6px;border-radius:8px; }
.kebab:hover { background:var(--border);color:var(--text); }
.empty-row td { text-align:center;color:var(--text2);padding:44px;font-weight:600; }
.mini { display:flex;align-items:center;gap:12px; }
.mini-track { flex:1;height:9px;border-radius:999px;background:var(--raised);overflow:hidden; }
.mini-fill { height:100%;border-radius:999px;background:var(--forest); }

/* ── split shell (create + detail) ───────────────────────────────────────── */
.split { display:flex;min-height:100vh;height:100vh; }
.editor-pane { position:relative;flex:1 1 0;display:flex;flex-direction:column;min-width:0;border-right:1px solid var(--border);background:var(--bg); }
.editor-scroll { flex:1;overflow-y:auto;position:relative; }
.preview-pane { flex:1 1 0;min-width:0;background:var(--pCanvas);color:var(--pInk);overflow-y:auto;display:flex;flex-direction:column; }
.inv-bg { position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 50% at 50% -10%, rgba(159,232,112,0.10), transparent 58%); }
.inv-wrap { position:relative;max-width:680px;margin:0 auto;padding:36px 44px 40px; }
.lbl { display:block;font-size:12.5px;font-weight:700;color:var(--text2);margin-bottom:8px; }
.fld { width:100%;background:var(--panel);color:var(--text);border:1px solid var(--borderMid);border-radius:12px;padding:11px 14px;font:inherit;font-weight:600;transition:border-color .15s,box-shadow .15s; }
.fld::placeholder { color:var(--text3);font-weight:500; }
.fld:hover { border-color:var(--text3); }
.fld:focus { outline:none;border-color:var(--forest);box-shadow:0 0 0 4px var(--ring); }
textarea.fld { resize:vertical;min-height:80px;line-height:1.55; }
.meta-fld { background:var(--panel);border:1px solid var(--borderMid);border-radius:11px;padding:8px 12px;color:var(--text);font:inherit;font-weight:700;text-align:right;width:100%;transition:border-color .15s,box-shadow .15s; }
.meta-fld:focus { outline:none;border-color:var(--forest);box-shadow:0 0 0 4px var(--ring); }
hr.rule { border:0;border-top:1px solid var(--border);margin:0; }
.tbl { width:100%;border-collapse:collapse; }
.tbl th { font-size:12px;font-weight:700;color:var(--text2);text-align:left;padding:0 10px 12px;border-bottom:1px solid var(--border); }
.tbl th.r { text-align:right; }
.tbl td { border-bottom:1px solid var(--border);padding:4px 4px;vertical-align:middle; }
.cell { width:100%;background:transparent;border:1px solid transparent;border-radius:10px;padding:11px 10px;font:inherit;font-weight:600;color:var(--text);transition:border-color .15s,background .15s,box-shadow .15s; }
.cell::placeholder { color:var(--text3);font-weight:500; }
.cell:hover { background:var(--raised); }
.cell:focus { outline:none;background:var(--panel);border-color:var(--forest);box-shadow:0 0 0 4px var(--ring); }
.cell.r { text-align:right; }
.amt { padding:11px 10px;text-align:right;color:var(--text);white-space:nowrap;font-weight:700; }
.del { display:grid;place-items:center;width:32px;height:32px;border:1px solid transparent;border-radius:9px;background:transparent;color:var(--text3);cursor:pointer;opacity:0;transition:opacity .15s,color .15s,background .15s; }
.tbl tr.item:hover .del { opacity:1; }
.del:hover { color:#A33A2E;background:#F8E5E1; }
.del:focus-visible { opacity:1;outline:none;box-shadow:0 0 0 4px var(--ring); }
.add { display:inline-flex;align-items:center;gap:8px;margin-top:16px;background:var(--panel);border:1px dashed var(--borderMid);border-radius:999px;color:var(--text2);padding:10px 18px;font-family:inherit;font-weight:700;cursor:pointer;transition:color .15s,border-color .15s,background .15s; }
.add:hover { color:var(--forest);border-color:var(--forest);background:var(--raised); }
.add:focus-visible { outline:none;border-style:solid;box-shadow:0 0 0 4px var(--ring); }
.tot-row { display:flex;justify-content:space-between;align-items:center;gap:32px;padding:9px 0; }
.tot-lbl { color:var(--text2);font-weight:600; } .tot-val { color:var(--text);font-weight:700; }
.tax-input { width:66px;background:var(--panel);border:1px solid var(--borderMid);border-radius:9px;padding:6px 9px;color:var(--text);font:inherit;font-weight:700;text-align:right;transition:border-color .15s,box-shadow .15s; }
.tax-input:focus { outline:none;border-color:var(--forest);box-shadow:0 0 0 4px var(--ring); }
.grand { padding-top:18px;margin-top:8px;border-top:1px solid var(--borderMid); }
.grand .tot-lbl { color:var(--text);font-weight:700;font-size:15px; }
.grand .tot-val { color:var(--text);font-weight:800;font-size:24px;letter-spacing:-0.02em; }
.bar { flex-shrink:0;background:rgba(245,246,242,0.92);backdrop-filter:blur(12px);border-top:1px solid var(--border); }
.bar-in { max-width:680px;margin:0 auto;padding:14px 44px;display:flex;align-items:center;gap:16px; }
.hint { display:inline-flex;align-items:center;gap:7px;color:var(--text2);font-size:13px;font-weight:600; }

.preview-top { position:sticky;top:0;z-index:2;padding:14px 32px;font-size:13px;font-weight:700;color:var(--pInk2);background:rgba(236,238,232,0.85);backdrop-filter:blur(8px);border-bottom:1px solid rgba(22,51,0,0.07);display:flex;align-items:center;gap:8px; }
.pv-btn { display:inline-flex;align-items:center;gap:6px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;border-radius:999px;padding:7px 14px;border:1px solid rgba(22,51,0,0.16);background:var(--pPaper);color:var(--pInk);transition:border-color .15s,background .15s,color .15s; }
.pv-btn:hover { border-color:var(--pAccent); }
.pv-btn:focus-visible { outline:none;box-shadow:0 0 0 4px var(--ring); }
.pv-btn-solid { background:var(--accent);border-color:var(--accent);color:var(--accentText); }
.pv-btn-solid:hover { background:var(--accentHi);border-color:var(--accentHi); }
.preview-body { flex:1;padding:36px 32px 56px;display:flex;justify-content:center;align-items:flex-start; }
.paper { width:100%;max-width:580px;background:var(--pPaper);color:var(--pInk);border-radius:18px;box-shadow:0 2px 6px rgba(22,40,12,.05),0 20px 48px rgba(22,40,12,.12);padding:48px 48px 44px;font-size:13px;line-height:1.55; }
.paper .ph { color:var(--pInk3); }
.pv-head { display:flex;justify-content:space-between;align-items:flex-start;gap:28px;margin-bottom:32px; }
.pv-from-name { font-size:15px;font-weight:800;margin-bottom:4px; }
.pv-muted { color:var(--pInk2);font-size:12px;line-height:1.6; }
.pv-title { font-size:24px;font-weight:800;letter-spacing:-0.01em;color:var(--pAccent);text-align:right;margin-bottom:12px; }
.pv-meta { display:grid;grid-template-columns:auto auto;gap:4px 14px;text-align:right;font-size:12px; }
.pv-meta dt { color:var(--pInk2); } .pv-meta dd { margin:0;color:var(--pInk);font-weight:700; }
.pv-section-lbl { font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--pInk3);margin-bottom:6px; }
.pv-billto { margin-bottom:30px; } .pv-billto .name { font-weight:800;margin-bottom:3px; }
.pv-tbl { width:100%;border-collapse:collapse;margin-bottom:18px; }
.pv-tbl th { font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--pInk3);text-align:left;padding:0 0 9px;border-bottom:1.5px solid var(--pInk); }
.pv-tbl th.r { text-align:right; }
.pv-tbl td { padding:11px 0;border-bottom:1px solid var(--pLine);color:var(--pInk);vertical-align:top; }
.pv-tbl td.r { text-align:right;white-space:nowrap; } .pv-tbl td.desc { padding-right:16px; }
.pv-tot { margin-left:auto;width:260px; }
.pv-tot-row { display:flex;justify-content:space-between;padding:7px 0;font-size:12.5px; }
.pv-tot-row .l { color:var(--pInk2); } .pv-tot-row .v { color:var(--pInk);font-weight:700; }
.pv-grand { margin-top:6px;padding-top:12px;border-top:1.5px solid var(--pInk); }
.pv-grand .l { font-weight:800;font-size:14px;color:var(--pInk); } .pv-grand .v { font-weight:800;font-size:18px;color:var(--pInk); }
.pv-foot { margin-top:34px;padding-top:18px;border-top:1px solid var(--pLine);font-size:11.5px;color:var(--pInk2);line-height:1.65; }

.dpane { position:relative;max-width:560px;margin:0 auto;padding:32px 40px 40px; }
.d-amount { font-size:40px;font-weight:800;letter-spacing:-0.03em;margin:10px 0 4px; }
.d-due { font-size:14px;color:var(--text2);font-weight:600; } .d-due.over { color:#A33A2E;font-weight:700; }
.card { border-radius:var(--radius);background:var(--panel);padding:22px;box-shadow:var(--shadow-sm);border:1px solid var(--border); }
.card h3 { margin:0 0 18px;font-size:13px;font-weight:700;color:var(--text2);letter-spacing:0; }
.tl { display:flex;flex-direction:column; }
.tl-step { display:flex;gap:14px;padding-bottom:18px;position:relative; }
.tl-step:last-child { padding-bottom:0; }
.tl-step:not(:last-child)::before { content:"";position:absolute;left:6px;top:16px;bottom:0;width:2px;background:var(--border); }
.tl-dot { width:13px;height:13px;border-radius:50%;flex:none;margin-top:2px;border:3px solid var(--panel);box-shadow:0 0 0 1px var(--border);z-index:1; }
.tl-dot.pending { background:var(--raised);box-shadow:0 0 0 1px var(--borderMid); }
.tl-body .t { font-weight:700; } .tl-body .t.pend { color:var(--text3); }
.tl-body .d { font-size:12.5px;color:var(--text3);font-weight:600; }

.backdrop { position:fixed;inset:0;z-index:50;background:rgba(14,43,18,0.45);backdrop-filter:blur(4px);display:grid;place-items:center;padding:20px;animation:bd .2s both; }
@keyframes bd { from{opacity:0;} to{opacity:1;} }
.modal { width:100%;max-width:440px;background:var(--panel);border-radius:24px;padding:28px;box-shadow:0 24px 60px rgba(14,43,18,.30);animation:rise .3s cubic-bezier(.2,.8,.3,1) both; }
.modal h2 { margin:0 0 6px;font-size:21px; }
.modal p { margin:0 0 18px;color:var(--text2);font-size:14px;line-height:1.55;font-weight:500; }
.modal-actions { display:flex;gap:10px;justify-content:flex-end;margin-top:22px; }
.review { border-radius:14px;background:var(--raised);padding:16px 18px;display:flex;flex-direction:column;gap:11px; }
.review .ln { display:flex;justify-content:space-between;gap:16px;font-size:14px; }
.review .ln .k { color:var(--text2);font-weight:600; } .review .ln .v { color:var(--text);font-weight:700;text-align:right; }
.spinner { width:36px;height:36px;border-radius:50%;border:3px solid var(--border);border-top-color:var(--forest);animation:spin .8s linear infinite;margin:0 auto 18px; }
@keyframes spin { to { transform: rotate(360deg);} }
.confirm { min-height:100vh;display:grid;place-items:center;padding:24px; }
.confirm-card { text-align:center;max-width:440px; }
.confirm-ico { width:78px;height:78px;border-radius:50%;display:grid;place-items:center;margin:0 auto 24px;background:var(--accent);color:var(--forest);animation:pop .45s cubic-bezier(.2,.9,.3,1.2) both; }
@keyframes pop { from{opacity:0;transform:scale(.7);} to{opacity:1;transform:scale(1);} }
.confirm h1 { margin:0 0 10px;font-size:27px; }
.confirm p { margin:0 0 28px;color:var(--text2);line-height:1.6;font-weight:500; }
.confirm .actions { display:flex;gap:12px;justify-content:center; }
.empty { text-align:center;padding:56px 20px;color:var(--text2); }
.empty .ico { width:60px;height:60px;border-radius:18px;display:grid;place-items:center;margin:0 auto 18px;background:var(--forest);color:var(--accent); }
.empty h3 { margin:0 0 6px;font-size:19px;color:var(--text); } .empty p { margin:0 0 20px;font-size:14px;font-weight:500; }
.toast { position:fixed;left:50%;bottom:32px;transform:translateX(-50%);display:inline-flex;align-items:center;gap:9px;z-index:60;background:var(--forest);border-radius:999px;padding:12px 18px;color:#fff;font-weight:700;box-shadow:var(--shadow);animation:tpop .35s cubic-bezier(.2,.8,.3,1) both; }
@keyframes tpop { from{opacity:0;transform:translate(-50%,8px);} to{opacity:1;transform:translate(-50%,0);} }

@media (max-width: 1140px){ .panels{grid-template-columns:1fr;} .kpis{grid-template-columns:repeat(2,1fr);} }
@media (max-width: 880px){ .sidebar{display:none;} .topbar{padding:16px 18px;} .content{padding:16px 16px 48px;} .kpis{grid-template-columns:1fr;} }
@media (max-width: 1040px) {
  .split { flex-direction:column;height:auto;min-height:100vh; }
  .editor-pane { border-right:0;border-bottom:1px solid var(--border); }
  .editor-scroll, .preview-pane { overflow:visible; }
}
@media (max-width: 620px) {
  .inv-wrap { padding:28px 18px; } .bar-in { padding:12px 18px; } .dpane { padding:24px 18px; }
  .paper { padding:32px 24px 28px; } .preview-body { padding:24px 14px 40px; }
  .hide-sm { display:none; }
}
`;

// ── helpers ─────────────────────────────────────────────────────────────────
const num = (v) => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
const money = (n) => "$" + (isFinite(n) ? n : 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money0 = (n) => "$" + Math.round(isFinite(n) ? n : 0).toLocaleString("en-US");
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmtDate = (s) => { if (!s) return "—"; const [y,m,d] = s.split("-"); if (!y||!m||!d) return s; return `${+d} ${MONTHS[+m-1]||""} ${y}`; };
const todayISO = () => new Date().toISOString().slice(0, 10);
const addDays = (iso, days) => { const d = new Date(iso + "T00:00:00"); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
const daysBetween = (a, b) => Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);
const calc = (inv) => { const subtotal = inv.items.reduce((s, it) => s + num(it.qty) * num(it.rate), 0); const tax = subtotal * (num(inv.taxRate) / 100); return { subtotal, tax, total: subtotal + tax }; };
const avatar = (name) => {
  const n = (name || "?").trim();
  const initials = (n.split(/\s+/).slice(0, 2).map((w) => w[0]).join("") || "?").toUpperCase();
  let h = 0; for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0;
  return { initials, bg: AV_COLORS[h % AV_COLORS.length] };
};
const esc = (s) => String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const nl2br = (s) => esc(s).split("\n").filter(Boolean).join("<br />");

// ── Supabase row ↔ app invoice ───────────────────────────────────────────────
const rowToInvoice = (row) => ({
  id: row.id, number: row.number, status: row.status,
  issue: row.issue_date, due: row.due_date,
  client: { name: row.client_name, email: row.client_email, address: row.client_address },
  taxRate: row.tax_rate, items: row.items || [], history: row.history || [],
});
const invoiceToRow = (inv, userId) => ({
  id: inv.id, user_id: userId, number: inv.number, status: inv.status,
  issue_date: inv.issue, due_date: inv.due,
  client_name: inv.client.name, client_email: inv.client.email, client_address: inv.client.address,
  tax_rate: inv.taxRate, items: inv.items, history: inv.history,
});

// Computes monthly invoiced/paid totals from real invoice data (last 6 months).
function computeMonthly(invoices) {
  if (!invoices.length) return [];
  const map = new Map();
  invoices.forEach((inv) => {
    if (!inv.issue) return;
    const mk = inv.issue.slice(0, 7);
    if (!map.has(mk)) map.set(mk, { invoiced: 0, paid: 0 });
    const t = calc(inv).total;
    map.get(mk).invoiced += t;
    if (inv.status === "paid") {
      const pe = inv.history.find((h) => h.s === "paid");
      const pm = (pe?.date || inv.due || inv.issue).slice(0, 7);
      if (!map.has(pm)) map.set(pm, { invoiced: 0, paid: 0 });
      map.get(pm).paid += t;
    }
  });
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([mk, d]) => ({ m: MONTHS[parseInt(mk.slice(5)) - 1], invoiced: d.invoiced, paid: d.paid }));
}

const TITLES = {
  dashboard: { t: "Dashboard", s: "Here’s how your invoicing is going." },
  invoices: { t: "Invoices", s: "Every invoice you’ve created." },
  clients: { t: "Clients", s: "Everyone you bill — and what they owe." },
  payments: { t: "Payments", s: "Money that’s landed in your account." },
  reports: { t: "Reports", s: "Trends across your invoicing." },
};


const OUTSTANDING = ["sent", "viewed", "overdue"];
const PRIORITY = { overdue: 0, viewed: 1, sent: 2, draft: 3, paid: 4 };
const FILTERS = [ { k: "all", l: "All statuses" }, { k: "overdue", l: "Overdue" }, { k: "sent", l: "Sent" }, { k: "viewed", l: "Viewed" }, { k: "draft", l: "Draft" }, { k: "paid", l: "Paid" } ];
const RANGES = [
  { k: "7d", label: "Last 7 days", days: 7 },
  { k: "30d", label: "Last 30 days", days: 30 },
  { k: "90d", label: "Last 90 days", days: 90 },
  { k: "12m", label: "Last 12 months", days: 365 },
  { k: "all", label: "All time", days: null },
];

// ── shareable standalone HTML (FR-4.5) — clean & professional ─────────────────
function buildInvoiceHTML(inv, sender) {
  const { subtotal, tax, total } = calc(inv);
  const rows = (inv.items.length ? inv.items : [{ desc: "", qty: "0", rate: "0" }]).map((it) =>
`        <tr><td class="desc">${it.desc ? esc(it.desc) : '<span class="ph">Item description</span>'}</td><td class="r mono">${esc(it.qty||"0")}</td><td class="r mono">${money(num(it.rate))}</td><td class="r mono">${money(num(it.qty)*num(it.rate))}</td></tr>`).join("\n");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Invoice ${esc(inv.number)} — ${esc(sender.name)}</title><style>
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
:root{--paper:#fff;--canvas:#eceee8;--ink:#0e2b12;--ink2:#566457;--ink3:#9aa89b;--line:#eaede6;--accent:#163300}*{box-sizing:border-box}
body{margin:0;background:var(--canvas);color:var(--ink);font-family:'Manrope',ui-sans-serif,system-ui,-apple-system,sans-serif;font-size:13px;line-height:1.55;-webkit-font-smoothing:antialiased;letter-spacing:-0.01em;padding:48px 20px 64px}
.mono{font-variant-numeric:tabular-nums lining-nums}.ph{color:var(--ink3)}
.paper{max-width:640px;margin:0 auto;background:var(--paper);border-radius:16px;box-shadow:0 2px 6px rgba(22,40,12,.05),0 20px 50px rgba(22,40,12,.13);padding:56px 56px 48px}
.head{display:flex;justify-content:space-between;align-items:flex-start;gap:28px;margin-bottom:36px}.from-name{font-size:16px;font-weight:800;margin-bottom:5px}
.muted{color:var(--ink2);font-size:12px;line-height:1.6}.title{font-size:25px;font-weight:800;letter-spacing:-0.01em;color:var(--accent);text-align:right;margin-bottom:14px}
.meta{display:grid;grid-template-columns:auto auto;gap:5px 16px;text-align:right;font-size:12px}.meta dt{color:var(--ink2)}.meta dd{margin:0;font-weight:700}
.sec-lbl{font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3);margin-bottom:7px}.billto{margin-bottom:34px}.billto .name{font-weight:800;margin-bottom:3px}
table{width:100%;border-collapse:collapse;margin-bottom:20px}th{font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--ink3);text-align:left;padding:0 0 10px;border-bottom:1.5px solid var(--ink)}
th.r{text-align:right}td{padding:12px 0;border-bottom:1px solid var(--line);vertical-align:top}td.r{text-align:right;white-space:nowrap}td.desc{padding-right:16px}
.tot{margin-left:auto;width:280px}.tot-row{display:flex;justify-content:space-between;padding:8px 0;font-size:12.5px}.tot-row .l{color:var(--ink2)}.tot-row .v{font-weight:700}
.grand{margin-top:6px;padding-top:13px;border-top:1.5px solid var(--ink)}.grand .l{font-weight:800;font-size:14px}.grand .v{font-weight:800;font-size:19px}
.foot{margin-top:38px;padding-top:20px;border-top:1px solid var(--line);font-size:11.5px;color:var(--ink2)}
.bar{position:fixed;top:16px;right:16px}.bar button{font-family:'Manrope',sans-serif;font-weight:700;font-size:12.5px;cursor:pointer;border-radius:999px;padding:9px 16px;border:0;background:#9FE870;color:#163300}
@media print{body{background:#fff;padding:0}.paper{box-shadow:none;max-width:none;border-radius:0;padding:32px 0}.bar{display:none}}</style></head>
<body><div class="bar"><button onclick="window.print()">Print / Save as PDF</button></div>
<article class="paper"><div class="head"><div><div class="from-name">${esc(sender.name)}</div><div class="muted">${esc(sender.person)}<br/>${nl2br(sender.address||"")}<br/>${esc(sender.email)}</div></div>
<div style="min-width:180px"><div class="title">INVOICE</div><dl class="meta"><dt>No.</dt><dd class="mono">${esc(inv.number)||"—"}</dd><dt>Issued</dt><dd class="mono">${esc(fmtDate(inv.issue))}</dd><dt>Due</dt><dd class="mono">${esc(fmtDate(inv.due))}</dd></dl></div></div>
<div class="billto"><div class="sec-lbl">Bill to</div><div class="name">${inv.client.name?esc(inv.client.name):'<span class="ph">Client name</span>'}</div>${inv.client.email?`<div class="muted">${esc(inv.client.email)}</div>`:""}<div class="muted">${inv.client.address?nl2br(inv.client.address):'<span class="ph">Billing address</span>'}</div></div>
<table><thead><tr><th>Description</th><th class="r">Qty</th><th class="r">Rate</th><th class="r">Amount</th></tr></thead><tbody>
${rows}
</tbody></table>
<div class="tot"><div class="tot-row"><span class="l">Subtotal</span><span class="v mono">${money(subtotal)}</span></div><div class="tot-row"><span class="l">Tax (${num(inv.taxRate)}%)</span><span class="v mono">${money(tax)}</span></div><div class="tot-row grand"><span class="l">Total due</span><span class="v mono">${money(total)}</span></div></div>
<div class="foot">Payment due by ${esc(fmtDate(inv.due))}. Thank you for your business.</div></article></body></html>`;
}
function downloadInvoice(inv, sender) {
  const blob = new Blob([buildInvoiceHTML(inv, sender)], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = `${(inv.number||"invoice").replace(/[^\w-]/g,"")}.html`;
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}
function openInvoice(inv, sender) { const w = window.open("", "_blank"); if (w) { w.document.write(buildInvoiceHTML(inv, sender)); w.document.close(); } }
function exportCSV(invoices) {
  const head = ["Invoice", "Client", "Email", "Issued", "Due", "Status", "Amount"];
  const rows = invoices.map((i) => [i.number, i.client.name, i.client.email, i.issue, i.due, i.status, calc(i).total.toFixed(2)]);
  const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "invoices.csv";
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

// ════════════════════════════════════════════════════════════════════════════
export default function InvoiceEditor() {
  const { user, profile, signOut } = useAuth();

  // Derive sender details from the authenticated user's profile.
  const SENDER = {
    name:    profile?.legal_business_name || user?.email?.split("@")[0] || "Your Business",
    person:  profile?.legal_business_name || user?.email?.split("@")[0] || "",
    email:   profile?.contact_email       || user?.email                || "",
    address: profile?.business_address    || "",
  };

  const [invoices, setInvoices] = useState([]);
  const [invLoading, setInvLoading] = useState(true);
  const [route, setRoute] = useState({ name: "home" });
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  // Always-current ref so callbacks don't go stale.
  const invoicesRef = React.useRef([]);
  useEffect(() => { invoicesRef.current = invoices; }, [invoices]);

  const flash = useCallback((msg) => { setToast(msg); window.clearTimeout(flash._t); flash._t = window.setTimeout(() => setToast(null), 2800); }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && modal && modal.type !== "sending") setModal(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal]);

  // Load invoices from Supabase on mount.
  useEffect(() => {
    if (!supabase || !user) { setInvLoading(false); return; }
    supabase
      .from("invoices")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setInvoices(data.map(rowToInvoice));
        setInvLoading(false);
      });
  }, [user]);

  const persistInvoice = useCallback((inv) => {
    if (!supabase || !user) return;
    supabase
      .from("invoices")
      .upsert(invoiceToRow(inv, user.id))
      .then(({ error }) => { if (error) console.error("[invoices] save failed:", error.message); });
  }, [user]);

  const nextNumber = useMemo(() => {
    const prefix = profile?.invoice_number_prefix || "INV-";
    const start = (profile?.starting_invoice_number || 1) - 1;
    const max = invoices.reduce((m, i) => { const n = parseInt((i.number || "").replace(/\D/g, ""), 10); return isFinite(n) ? Math.max(m, n) : m; }, start);
    return prefix + String(max + 1).padStart(4, "0");
  }, [invoices, profile]);

  const getInvoice = (id) => invoices.find((i) => i.id === id);

  const upsert = useCallback((data, status, newHistoryEntries) => {
    const prev = invoicesRef.current;
    const existing = prev.find((i) => i.id === data.id);
    let finalInv;
    if (existing) {
      finalInv = { ...existing, ...data, status, history: newHistoryEntries ? [...existing.history, ...newHistoryEntries] : existing.history };
    } else {
      const id = data.id || crypto.randomUUID();
      finalInv = { ...data, id, status, history: newHistoryEntries || [{ s: "draft", label: "Created", date: todayISO() }] };
    }
    setInvoices((p) => p.some((i) => i.id === finalInv.id)
      ? p.map((i) => i.id === finalInv.id ? finalInv : i)
      : [finalInv, ...p]);
    persistInvoice(finalInv);
    return finalInv.id;
  }, [persistInvoice]);

  const saveDraft = (data) => { upsert(data, "draft"); setRoute({ name: "home" }); flash("Draft saved"); };
  const requestSend = (data) => setModal({ type: "presend", data });

  const confirmSend = () => {
    const data = modal.data;
    setModal({ type: "sending", label: "Sending invoice…" });
    window.setTimeout(() => {
      const already = invoices.some((i) => i.id === data.id);
      const hist = [];
      if (!already) hist.push({ s: "draft", label: "Created", date: data.issue || todayISO() });
      hist.push({ s: "sent", label: "Sent", date: todayISO() });
      const id = upsert(data, "sent", already ? [{ s: "sent", label: "Sent", date: todayISO() }] : hist);
      setModal(null); setRoute({ name: "confirmation", id });
    }, 1300);
  };

  const sendReminder = (id) => setModal({ type: "reminder", id });
  const confirmReminder = (id) => {
    setModal({ type: "sending", label: "Sending reminder…" });
    window.setTimeout(() => {
      const inv = invoicesRef.current.find((i) => i.id === id);
      if (inv) {
        const updated = { ...inv, history: [...inv.history, { s: inv.status, label: "Reminder sent", date: todayISO() }] };
        setInvoices((p) => p.map((i) => i.id === id ? updated : i));
        persistInvoice(updated);
      }
      setModal(null); flash("Reminder sent");
    }, 1100);
  };

  const markPaid = (id) => setModal({ type: "markpaid", id, date: todayISO() });
  const confirmPaid = (id, date) => {
    const inv = invoicesRef.current.find((i) => i.id === id);
    if (!inv) return;
    const updated = { ...inv, status: "paid", history: [...inv.history, { s: "paid", label: "Paid", date }] };
    setInvoices((p) => p.map((i) => i.id === id ? updated : i));
    persistInvoice(updated);
    setModal(null); flash("Payment recorded");
  };

  let screen;
  if (route.name === "home") {
    screen = <Dashboard invoices={invoices} loading={invLoading} sender={SENDER} onOpen={(id) => setRoute({ name: "detail", id })} onNew={() => setRoute({ name: "create", editId: null })} onExport={() => { exportCSV(invoices); flash("Invoices exported (CSV)"); }} onSoon={(l) => flash(`${l} isn’t in this prototype yet`)} onSignOut={signOut} />;
  } else if (route.name === "create") {
    const editing = route.editId ? getInvoice(route.editId) : null;
    const initial = editing || { id: crypto.randomUUID(), number: nextNumber, issue: todayISO(), due: addDays(todayISO(), 14), client: { name: "", email: "", address: "" }, taxRate: "0", items: [{ id: 1, desc: "", qty: "1", rate: "" }] };
    screen = <CreateScreen key={initial.id} initial={initial} isEdit={!!editing} sender={SENDER} onCancel={() => setRoute({ name: "home" })} onSaveDraft={saveDraft} onRequestSend={requestSend} />;
  } else if (route.name === "detail") {
    const inv = getInvoice(route.id);
    screen = inv ? <DetailScreen inv={inv} sender={SENDER} onBack={() => setRoute({ name: "home" })} onEdit={() => setRoute({ name: "create", editId: inv.id })} onSend={() => requestSend(inv)} onReminder={() => sendReminder(inv.id)} onMarkPaid={() => markPaid(inv.id)} /> : <Missing onHome={() => setRoute({ name: "home" })} />;
  } else if (route.name === "confirmation") {
    screen = <Confirmation inv={getInvoice(route.id)} onHome={() => setRoute({ name: "home" })} onView={() => setRoute({ name: "detail", id: route.id })} />;
  }

  return (
    <div className="inv-root">
      <style>{CSS}</style>
      {screen}

      {modal?.type === "presend" && <PreSendModal data={modal.data} onClose={() => setModal(null)} onConfirm={confirmSend} />}
      {modal?.type === "sending" && (
        <div className="backdrop"><div className="modal" role="dialog" aria-modal="true" aria-label="Sending" style={{ textAlign: "center", maxWidth: 320 }}>
          <div className="spinner" /><div style={{ fontWeight: 700 }}>{modal.label || "Sending…"}</div>
          <p style={{ margin: "8px 0 0", color: C.text3, fontSize: 13 }}>This only takes a moment.</p>
        </div></div>
      )}
      {modal?.type === "reminder" && <ReminderModal inv={getInvoice(modal.id)} sender={SENDER} onClose={() => setModal(null)} onConfirm={() => confirmReminder(modal.id)} />}
      {modal?.type === "markpaid" && <MarkPaidModal inv={getInvoice(modal.id)} onClose={() => setModal(null)} onConfirm={(date) => confirmPaid(modal.id, date)} />}

      {toast && <div className="toast" role="status" aria-live="polite"><Check size={16} strokeWidth={2.5} color={C.accent} />{toast}</div>}
    </div>
  );
}

function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.draft;
  return <span className="badge" style={{ background: s.tint, color: s.text }}><span className="dot" style={{ background: s.dot }} />{s.label}</span>;
}
function Avatar({ name, size }) {
  const a = avatar(name);
  return <span className={"av" + (size ? " " + size : "")} style={{ background: a.bg }} aria-hidden="true">{a.initials}</span>;
}

// ════════════════════════════════════════════════════════════════════════════
// DASHBOARD (sidebar + KPIs + charts + table)
// ════════════════════════════════════════════════════════════════════════════
function Dashboard({ invoices, loading, onOpen, onNew, onExport, onSoon, onSignOut, sender }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [rangeKey, setRangeKey] = useState("30d");
  const [view, setView] = useState("dashboard");

  const now = todayISO();
  // Recompute metrics from invoices ISSUED inside the selected range, and the
  // deltas from the immediately-preceding window of equal length (real maths).
  const { cur, prev, breakdown, rangeLabel } = useMemo(() => {
    const range = RANGES.find((r) => r.k === rangeKey) || RANGES[1];
    const fw = (start, end) => invoices.filter((i) => (!start || i.issue >= start) && (!end || i.issue <= end));
    const metricsOf = (L) => {
      let totalAll = 0, outstanding = 0, paid = 0, dpSum = 0, dpN = 0;
      L.forEach((i) => {
        const t = calc(i).total; totalAll += t;
        if (OUTSTANDING.includes(i.status)) outstanding += t;
        if (i.status === "paid") { paid += t; const p = i.history.find((h) => h.s === "paid"); if (p) { dpSum += daysBetween(i.issue, p.date); dpN++; } }
      });
      return { totalAll, outstanding, paid, count: L.length, list: L,
        collected: totalAll ? (paid / totalAll) * 100 : 0, avgPay: dpN ? Math.round(dpSum / dpN) : 0 };
    };
    let curM, prevM;
    if (range.days) {
      const cs = addDays(now, -range.days);
      curM = metricsOf(fw(cs, now));
      prevM = metricsOf(fw(addDays(now, -2 * range.days), addDays(cs, -1)));
    } else { curM = metricsOf(fw(null, now)); prevM = null; }
    const bd = OUTSTANDING.map((s) => ({ s, amt: curM.list.filter((i) => i.status === s).reduce((a, i) => a + calc(i).total, 0) })).filter((x) => x.amt > 0);
    return { cur: curM, prev: prevM, breakdown: bd, rangeLabel: range.label };
  }, [invoices, rangeKey, now]);

  const pct = (a, b) => (b && b > 0) ? Math.round(((a - b) / b) * 100) : null;
  const dPct = (p, upGood) => (p == null) ? { hasDelta: false } : { hasDelta: true, delta: Math.abs(p) + "%", dir: p >= 0 ? "up" : "down", good: p >= 0 ? upGood : !upGood };
  const dPts = (d, upGood, unit) => (d == null) ? { hasDelta: false } : { hasDelta: true, delta: Math.abs(d) + unit, dir: d >= 0 ? "up" : "down", good: d >= 0 ? upGood : !upGood };
  const kpis = [
    { label: "Total invoiced", Icon: Receipt, value: money0(cur.totalAll), ...dPct(pct(cur.totalAll, prev?.totalAll), true) },
    { label: "Outstanding", Icon: Clock, value: money0(cur.outstanding), ...dPct(pct(cur.outstanding, prev?.outstanding), false) },
    { label: "Collected", Icon: CheckCircle2, value: Math.round(cur.collected) + "%", ...dPts(prev && prev.totalAll > 0 ? Math.round(cur.collected - prev.collected) : null, true, " pts") },
    { label: "Avg. days to pay", Icon: Wallet, value: cur.avgPay ? cur.avgPay + " days" : "—", ...dPts(prev && prev.avgPay > 0 && cur.avgPay > 0 ? (cur.avgPay - prev.avgPay) : null, false, "d") },
  ];

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return invoices
      .filter((i) => filter === "all" ? true : i.status === filter)
      .filter((i) => !needle || `${i.client.name} ${i.client.email} ${i.number}`.toLowerCase().includes(needle))
      .slice().sort((a, b) => (PRIORITY[a.status] - PRIORITY[b.status]) || (a.due < b.due ? -1 : 1));
  }, [invoices, q, filter]);

  // Clients — derived by grouping invoices (search-aware, biggest billed first)
  const clients = useMemo(() => {
    const map = new Map();
    invoices.forEach((i) => {
      const key = i.client.email || i.client.name || "—";
      if (!map.has(key)) map.set(key, { name: i.client.name || "Untitled", email: i.client.email, count: 0, billed: 0, outstanding: 0, last: "" });
      const c = map.get(key); const t = calc(i).total;
      c.count++; c.billed += t;
      if (OUTSTANDING.includes(i.status)) c.outstanding += t;
      if (i.issue > c.last) c.last = i.issue;
    });
    const needle = q.trim().toLowerCase();
    return [...map.values()].filter((c) => !needle || `${c.name} ${c.email}`.toLowerCase().includes(needle)).sort((a, b) => b.billed - a.billed);
  }, [invoices, q]);

  // Payments — paid invoices only, newest first
  const payments = useMemo(() => invoices
    .filter((i) => i.status === "paid")
    .map((i) => {
      const p = i.history.find((h) => h.s === "paid");
      return { id: "pi-" + i.id, client: i.client.name, number: i.number, method: "Bank transfer", date: p ? p.date : i.due, amount: calc(i).total };
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1))
  , [invoices]);

  const monthly = useMemo(() => computeMonthly(invoices), [invoices]);
  const chartMax = monthly.length ? Math.max(...monthly.map((d) => Math.max(d.invoiced, d.paid)), 1) : 0;

  const NAV_MAIN = [
    { Icon: LayoutDashboard, label: "Dashboard", view: "dashboard" },
    { Icon: FileText, label: "Invoices", view: "invoices" },
    { Icon: Users, label: "Clients", view: "clients" },
    { Icon: Wallet, label: "Payments", view: "payments" },
    { Icon: BarChart3, label: "Reports", view: "reports" },
  ];
  const goView = (v) => { setView(v); setQ(""); setFilter("all"); };
  const NAV_FOOT = [ { Icon: HelpCircle, label: "Help" }, { Icon: Bell, label: "Notifications" }, { Icon: Settings, label: "Settings" } ];

  return (
    <div className="dash">
      {/* ── sidebar ── */}
      <aside className="sidebar">
        <div className="side-brand"><span className="brand-mark"><Receipt size={17} strokeWidth={2.25} /></span>Invoices</div>
        <nav className="side-nav" aria-label="Main">
          {NAV_MAIN.map((n) => (
            <button key={n.label} className={"nav-item" + (view === n.view ? " active" : "")} aria-current={view === n.view ? "page" : undefined} onClick={() => goView(n.view)}>
              <n.Icon size={18} strokeWidth={2} />{n.label}
            </button>
          ))}
        </nav>
        <div className="side-spacer" />
        <nav className="side-nav" aria-label="Secondary">
          {NAV_FOOT.map((n) => (
            <button key={n.label} className="nav-item" onClick={() => onSoon(n.label)}><n.Icon size={18} strokeWidth={2} />{n.label}</button>
          ))}
        </nav>
        <div className="side-user">
          <Avatar name={sender.person || sender.name} size="sm" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="nm" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sender.name}</div>
            <div className="rl" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sender.email}</div>
          </div>
          <button
            onClick={onSignOut}
            title="Sign out"
            aria-label="Sign out"
            style={{ background: "none", border: 0, cursor: "pointer", color: C.text3, padding: 4, borderRadius: 6, flexShrink: 0 }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
      </aside>

      {/* ── main ── */}
      <div className="main">
        <div className="topbar">
          <div>
            <h1>{TITLES[view].t}</h1>
            <p className="sub">{TITLES[view].s}</p>
          </div>
          <div className="acts">
            {(view === "dashboard" || view === "reports") && (
              <span className="range">
                <Calendar size={16} strokeWidth={2.25} className="cal" />
                <select value={rangeKey} onChange={(e) => setRangeKey(e.target.value)} aria-label="Date range">
                  {RANGES.map((r) => <option key={r.k} value={r.k}>{r.label}</option>)}
                </select>
                <ChevronDown size={16} strokeWidth={2.25} className="chev" />
              </span>
            )}
            {(view === "dashboard" || view === "invoices" || view === "payments") && (
              <button className="pill-btn" onClick={onExport}><Download size={16} strokeWidth={2.25} />Export</button>
            )}
            <button className="btn btn-primary" onClick={onNew}><Plus size={17} strokeWidth={2.5} />New invoice</button>
          </div>
        </div>

        <div className="content fade" key={view}>
          {loading ? (
            <div style={{ display: "grid", placeItems: "center", minHeight: 280 }}>
              <div className="spinner" role="status" aria-label="Loading your invoices…" />
            </div>
          ) : null}
          {!loading && (view === "dashboard" || view === "reports") && invoices.length === 0 && (
            <div className="empty" style={{ paddingTop: 80 }}>
              <div className="ico"><Receipt size={26} strokeWidth={1.75} /></div>
              <h3>No invoices yet</h3>
              <p>Create your first invoice and start tracking what you're owed.</p>
              <button className="btn btn-primary" onClick={onNew}><Plus size={17} strokeWidth={2.5} />Create invoice</button>
            </div>
          )}
          {!loading && (view === "dashboard" || view === "reports") && invoices.length > 0 && (<>
          <div className="range-note">
            {cur.count ? <>Showing <strong>{cur.count}</strong> invoice{cur.count === 1 ? "" : "s"} from {rangeLabel.toLowerCase()}.</> : <>No invoices in {rangeLabel.toLowerCase()}.</>}
          </div>
          {/* KPI cards */}
          <div className="kpis">
            {kpis.map((k) => (
              <div className="kpi" key={k.label}>
                <div className="top"><span className="ic"><k.Icon size={15} strokeWidth={2.25} /></span>{k.label}</div>
                <div className="val mono">{k.value}</div>
                <div className="foot">
                  {k.hasDelta ? (
                    <><span className={"delta " + (k.good ? "up" : "down")}>{k.dir === "up" ? <ArrowUpRight size={13} strokeWidth={2.5} /> : <ArrowDownRight size={13} strokeWidth={2.5} />}{k.delta}</span> vs previous period</>
                  ) : <span style={{ color: C.text3 }}>No prior data to compare</span>}
                </div>
              </div>
            ))}
          </div>

          {/* charts */}
          <div className="panels">
            <div className="panel">
              <div className="panel-h">
                <h3>Invoiced vs paid</h3>
                <div className="legend">
                  <span className="leg"><span className="d" style={{ background: C.forest }} />Invoiced</span>
                  <span className="leg"><span className="d" style={{ background: C.accent }} />Paid</span>
                </div>
              </div>
              <div className="bars" role="img" aria-label="Monthly invoiced versus paid amounts">
                {monthly.length === 0 ? (
                  <div style={{ display: "grid", placeItems: "center", width: "100%", color: C.text3, fontWeight: 600, fontSize: 13 }}>No data yet</div>
                ) : monthly.map((d, i) => (
                  <div className={"bcol" + (i === monthly.length - 1 ? " active" : "")} key={d.m}>
                    <div className="bgrp">
                      <div className="bseg" style={{ height: `${(d.invoiced / chartMax) * 100}%`, background: C.forest }} title={`${d.m} · Invoiced ${money0(d.invoiced)}`} />
                      <div className="bseg" style={{ height: `${(d.paid / chartMax) * 100}%`, background: C.accent }} title={`${d.m} · Paid ${money0(d.paid)}`} />
                    </div>
                    <span className="bx">{d.m}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel">
              <div className="panel-h"><h3>Outstanding</h3><span className="panel-ctl" onClick={() => onSoon("Breakdown options")}>By status<ChevronDown size={14} strokeWidth={2.25} /></span></div>
              <div className="bd-total mono">{money(cur.outstanding)}</div>
              {breakdown.length ? (
                <>
                  <div className="seg-bar">
                    {breakdown.map((b) => (<span key={b.s} className="seg" style={{ flex: b.amt, background: STATUS[b.s].dot }} title={`${STATUS[b.s].label} ${money(b.amt)}`} />))}
                  </div>
                  <div className="bd-legend">
                    {breakdown.map((b) => (
                      <div className="bd-item" key={b.s}>
                        <div className="l"><span className="d" style={{ background: STATUS[b.s].dot }} />{STATUS[b.s].label}</div>
                        <div className="v mono">{money(b.amt)}</div>
                      </div>
                    ))}
                  </div>
                </>
              ) : <div className="bd-empty">Nothing outstanding — you’re all caught up. 🎉</div>}
            </div>
          </div>

          </>)}

          {!loading && (view === "dashboard" || view === "invoices") && (
          <div className="tcard">
            <div className="tcard-top">
              <h3>{view === "invoices" ? "All invoices" : "Recent invoices"}</h3>
              <div className="tcard-tools">
                <label className="search">
                  <Search size={16} strokeWidth={2.25} color={C.text3} />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search client, email or number…" aria-label="Search invoices" />
                </label>
                <select className="sel" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
                  {FILTERS.map((f) => <option key={f.k} value={f.k}>{f.l}</option>)}
                </select>
              </div>
            </div>
            <table className="tbl2">
              <thead><tr>
                <th>Client</th><th>Invoice</th><th>Issued</th><th>Due</th><th className="r">Amount</th><th>Status</th><th aria-label="Actions"></th>
              </tr></thead>
              <tbody>
                {list.length === 0 ? (
                  invoices.length === 0
                    ? <tr className="empty-row"><td colSpan={7}><button onClick={onNew} style={{ background: "none", border: 0, color: C.forest, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", fontSize: "inherit" }}>Create your first invoice →</button></td></tr>
                    : <tr className="empty-row"><td colSpan={7}>No invoices match your search.</td></tr>
                ) : list.map((inv) => {
                  const overdueDays = inv.status === "overdue" ? daysBetween(inv.due, todayISO()) : 0;
                  return (
                    <tr key={inv.id} tabIndex={0} onClick={() => onOpen(inv.id)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen(inv.id))}>
                      <td><div className="tc-client"><Avatar name={inv.client.name} size="sm" /><div style={{ minWidth: 0 }}><div className="nm">{inv.client.name || "Untitled"}</div><div className="sub">{inv.client.email || "—"}</div></div></div></td>
                      <td className="mono" style={{ color: C.text2, fontWeight: 600 }}>{inv.number}</td>
                      <td className="mono" style={{ color: C.text2 }}>{fmtDate(inv.issue).replace(/ \d{4}$/, "")}</td>
                      <td className="mono">{inv.status === "overdue" ? <span className="over-note">{overdueDays}d overdue</span> : inv.status === "paid" ? <span style={{ color: C.text3 }}>—</span> : fmtDate(inv.due).replace(/ \d{4}$/, "")}</td>
                      <td className="amt2 mono">{money(calc(inv).total)}</td>
                      <td><StatusBadge status={inv.status} /></td>
                      <td style={{ width: 40 }}><button className="kebab" aria-label={`Open ${inv.number}`} onClick={(e) => { e.stopPropagation(); onOpen(inv.id); }}><ChevronRight size={18} strokeWidth={2.25} /></button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          )}

          {/* ── Clients view ── */}
          {view === "clients" && (
            <div className="tcard">
              <div className="tcard-top">
                <h3>Clients</h3>
                <label className="search"><Search size={16} strokeWidth={2.25} color={C.text3} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clients…" aria-label="Search clients" /></label>
              </div>
              <table className="tbl2">
                <thead><tr><th>Client</th><th className="r">Invoices</th><th className="r">Billed</th><th className="r">Outstanding</th><th>Last invoice</th><th aria-label="Actions"></th></tr></thead>
                <tbody>
                  {clients.length === 0 ? <tr className="empty-row"><td colSpan={6}>No clients match your search.</td></tr> : clients.map((c) => (
                    <tr key={c.email || c.name} tabIndex={0} onClick={() => { setView("invoices"); setQ(c.name); }} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setView("invoices"), setQ(c.name))}>
                      <td><div className="tc-client"><Avatar name={c.name} size="sm" /><div style={{ minWidth: 0 }}><div className="nm">{c.name}</div><div className="sub">{c.email || "—"}</div></div></div></td>
                      <td className="mono" style={{ textAlign: "right", color: C.text2, fontWeight: 700 }}>{c.count}</td>
                      <td className="amt2 mono">{money(c.billed)}</td>
                      <td className="mono" style={{ textAlign: "right", color: c.outstanding ? "#A33A2E" : C.text3, fontWeight: 700 }}>{c.outstanding ? money(c.outstanding) : "—"}</td>
                      <td className="mono" style={{ color: C.text2 }}>{fmtDate(c.last).replace(/ \d{4}$/, "")}</td>
                      <td style={{ width: 40 }}><span className="kebab" aria-hidden="true"><ChevronRight size={18} strokeWidth={2.25} /></span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ── Payments view ── */}
          {view === "payments" && (<>
            <div className="kpis" style={{ gridTemplateColumns: "repeat(2,minmax(0,260px))" }}>
              <div className="kpi"><div className="top"><span className="ic"><CheckCircle2 size={15} strokeWidth={2.25} /></span>Received (all time)</div><div className="val mono">{money0(payments.reduce((a, p) => a + p.amount, 0))}</div></div>
              <div className="kpi"><div className="top"><span className="ic"><Wallet size={15} strokeWidth={2.25} /></span>Payments</div><div className="val mono">{payments.length}</div></div>
            </div>
            <div className="tcard">
              <div className="tcard-top"><h3>Payments received</h3></div>
              <table className="tbl2">
                <thead><tr><th>Client</th><th>Invoice</th><th>Method</th><th>Date</th><th className="r">Amount</th></tr></thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} style={{ cursor: "default" }}>
                      <td><div className="tc-client"><Avatar name={p.client} size="sm" /><div className="nm">{p.client}</div></div></td>
                      <td className="mono" style={{ color: C.text2, fontWeight: 600 }}>{p.number}</td>
                      <td style={{ color: C.text2, fontWeight: 600 }}>{p.method}</td>
                      <td className="mono" style={{ color: C.text2 }}>{fmtDate(p.date).replace(/ \d{4}$/, "")}</td>
                      <td className="amt2 mono" style={{ color: "#226E3C" }}>+{money(p.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>)}

          {/* ── Reports: top clients ── */}
          {view === "reports" && (
            <div className="tcard">
              <div className="tcard-top"><h3>Top clients by revenue</h3></div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 10 }}>
                {clients.slice(0, 5).map((c) => {
                  const max = clients[0]?.billed || 1;
                  return (
                    <div className="mini" key={c.email || c.name}>
                      <Avatar name={c.name} size="sm" />
                      <div style={{ width: 160, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</div>
                      <div className="mini-track"><div className="mini-fill" style={{ width: `${(c.billed / max) * 100}%` }} /></div>
                      <div className="mono" style={{ width: 90, textAlign: "right", fontWeight: 800 }}>{money0(c.billed)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// DETAIL
// ════════════════════════════════════════════════════════════════════════════
function DetailScreen({ inv, sender, onBack, onEdit, onSend, onReminder, onMarkPaid }) {
  const { total } = calc(inv);
  const overdueDays = inv.status === "overdue" ? daysBetween(inv.due, todayISO()) : 0;
  const paidEntry = inv.history.find((h) => h.s === "paid");
  const showPending = inv.status !== "paid";

  return (
    <div className="split fade">
      <section className="editor-pane" aria-label={`Invoice ${inv.number}`}>
        <div className="editor-scroll">
          <div className="inv-bg" aria-hidden="true" />
          <div className="dpane">
            <button className="back" onClick={onBack}><ArrowLeft size={17} strokeWidth={2.5} />Dashboard</button>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
              <Avatar name={inv.client.name} size="lg" />
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}><StatusBadge status={inv.status} /><span className="mono" style={{ color: C.text3, fontSize: 13, fontWeight: 700 }}>{inv.number}</span></div>
                <div style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>{inv.client.name || "Untitled client"}</div>
              </div>
            </div>
            <div className="d-amount mono">{money(total)}</div>
            <div className={"d-due" + (inv.status === "overdue" ? " over" : "")}>
              {inv.status === "paid" ? `Paid on ${fmtDate(paidEntry?.date)}` : inv.status === "overdue" ? `Overdue by ${overdueDays} day${overdueDays === 1 ? "" : "s"} · was due ${fmtDate(inv.due)}` : inv.status === "draft" ? "Not sent yet" : `Due ${fmtDate(inv.due)}`}
            </div>

            <div className="card" style={{ marginTop: 26 }}>
              <h3>Activity</h3>
              <div className="tl">
                {inv.history.map((h, i) => (
                  <div className="tl-step" key={i}>
                    <span className="tl-dot" style={{ background: STATUS[h.s]?.dot || C.text3 }} />
                    <span className="tl-body"><div className="t">{h.label}</div><div className="d mono">{fmtDate(h.date)}</div></span>
                  </div>
                ))}
                {showPending && (
                  <div className="tl-step"><span className="tl-dot pending" /><span className="tl-body"><div className="t pend">Awaiting payment</div><div className="d">{inv.status === "draft" ? "Send it to start the clock" : "Mark as paid when it lands"}</div></span></div>
                )}
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button className="iconbtn" onClick={() => openInvoice(inv, sender)}><ExternalLink size={14} strokeWidth={2.25} />Open</button>
              <button className="iconbtn" onClick={() => downloadInvoice(inv, sender)}><Download size={14} strokeWidth={2.25} />Download</button>
            </div>
          </div>
        </div>

        <div className="bar">
          <div className="bar-in" style={{ justifyContent: "flex-end" }}>
            {inv.status === "draft" && (<><button className="btn btn-ghost" onClick={onEdit}>Edit</button><button className="btn btn-primary" onClick={onSend}><Send size={16} strokeWidth={2.25} />Send invoice</button></>)}
            {(inv.status === "sent" || inv.status === "viewed") && (<><button className="btn btn-ghost" onClick={onReminder}><Bell size={15} strokeWidth={2.25} />Send reminder</button><button className="btn btn-primary" onClick={onMarkPaid}><Check size={16} strokeWidth={2.5} />Mark as paid</button></>)}
            {inv.status === "overdue" && (<><button className="btn btn-ghost" onClick={onMarkPaid}><Check size={16} strokeWidth={2.5} />Mark as paid</button><button className="btn btn-primary" onClick={onReminder}><Bell size={15} strokeWidth={2.25} />Send reminder</button></>)}
            {inv.status === "paid" && <span className="hint"><CheckCircle2 size={15} strokeWidth={2.25} color={C.good} />Settled — nothing left to do</span>}
          </div>
        </div>
      </section>

      <aside className="preview-pane" aria-label="Invoice document">
        <div className="preview-top">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><FileText size={14} strokeWidth={2} />Invoice document</span>
          <span style={{ display: "inline-flex", gap: 8, marginLeft: "auto" }}>
            <button className="pv-btn" onClick={() => openInvoice(inv, sender)}><ExternalLink size={14} strokeWidth={2.25} />Open</button>
            <button className="pv-btn pv-btn-solid" onClick={() => downloadInvoice(inv, sender)}><Download size={14} strokeWidth={2.25} />Download</button>
          </span>
        </div>
        <div className="preview-body"><InvoicePaper inv={inv} sender={sender} /></div>
      </aside>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// CREATE
// ════════════════════════════════════════════════════════════════════════════
function CreateScreen({ initial, isEdit, sender, onCancel, onSaveDraft, onRequestSend }) {
  const [client, setClient] = useState(initial.client);
  const [meta, setMeta] = useState({ number: initial.number, issue: initial.issue, due: initial.due });
  const [items, setItems] = useState(initial.items);
  const [taxRate, setTaxRate] = useState(initial.taxRate);

  const draft = { id: initial.id, number: meta.number, issue: meta.issue, due: meta.due, client, items, taxRate };
  const { subtotal, tax, total } = calc(draft);

  const updateItem = (id, f, v) => setItems((p) => p.map((it) => it.id === id ? { ...it, [f]: v } : it));
  const addItem = () => setItems((p) => [...p, { id: (p.length ? Math.max(...p.map((i) => i.id)) : 0) + 1, desc: "", qty: "1", rate: "" }]);
  const removeItem = (id) => setItems((p) => p.filter((it) => it.id !== id));

  return (
    <div className="split fade">
      <section className="editor-pane" aria-label="Invoice editor">
        <div className="editor-scroll">
          <div className="inv-bg" aria-hidden="true" />
          <main className="inv-wrap">
            <button className="back" onClick={onCancel}><ArrowLeft size={17} strokeWidth={2.5} />Dashboard</button>
            <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 28, flexWrap: "wrap" }}>
              <div><h1 style={{ fontSize: 30 }}>{isEdit ? "Edit invoice" : "New invoice"}</h1><p style={{ margin: "8px 0 0", color: C.text2, fontSize: 14.5, fontWeight: 500 }}>Add your client and what you did. We’ll total it up.</p></div>
              <div style={{ display: "grid", gap: 14, minWidth: 210 }}>
                <MetaField label="Invoice no." id="inv-number" value={meta.number} onChange={(v) => setMeta({ ...meta, number: v })} mono />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <MetaField label="Issue date" id="inv-issue" type="date" value={meta.issue} onChange={(v) => setMeta({ ...meta, issue: v })} mono />
                  <MetaField label="Due date" id="inv-due" type="date" value={meta.due} onChange={(v) => setMeta({ ...meta, due: v })} mono />
                </div>
              </div>
            </header>

            <hr className="rule" style={{ margin: "30px 0" }} />

            <section aria-labelledby="bill-to">
              <h2 id="bill-to" style={{ margin: "0 0 18px", fontSize: 17 }}>Bill to</h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
                <Field label="Client name" id="cl-name" value={client.name} onChange={(v) => setClient({ ...client, name: v })} placeholder="Who are you billing?" />
                <Field label="Email" id="cl-email" type="email" value={client.email} onChange={(v) => setClient({ ...client, email: v })} placeholder="name@company.com" />
                <div style={{ gridColumn: "1 / -1" }}><label className="lbl" htmlFor="cl-addr">Billing address</label><textarea id="cl-addr" className="fld" value={client.address} onChange={(e) => setClient({ ...client, address: e.target.value })} placeholder="Street, city, postcode, country" /></div>
              </div>
            </section>

            <hr className="rule" style={{ margin: "34px 0 26px" }} />

            <section aria-labelledby="items-h">
              <h2 id="items-h" className="sr-only">Line items</h2>
              <table className="tbl">
                <caption className="sr-only">Invoice line items</caption>
                <thead><tr><th style={{ width: "auto" }}>Description</th><th className="r" style={{ width: 64 }}>Qty</th><th className="r" style={{ width: 96 }}>Unit price</th><th className="r" style={{ width: 104 }}>Amount</th><th style={{ width: 36 }}><span className="sr-only">Remove</span></th></tr></thead>
                <tbody>
                  {items.map((it, i) => (
                    <tr className="item" key={it.id}>
                      <td><input className="cell" aria-label={`Line ${i+1} description`} value={it.desc} placeholder="What did you do?" onChange={(e) => updateItem(it.id, "desc", e.target.value)} /></td>
                      <td><input className="cell r mono" aria-label={`Line ${i+1} quantity`} inputMode="decimal" value={it.qty} onChange={(e) => updateItem(it.id, "qty", e.target.value)} /></td>
                      <td><input className="cell r mono" aria-label={`Line ${i+1} unit price`} inputMode="decimal" value={it.rate} placeholder="0.00" onChange={(e) => updateItem(it.id, "rate", e.target.value)} /></td>
                      <td><input className="cell r mono" aria-label={`Line ${i+1} amount`} inputMode="decimal" value={num(it.qty) <= 1 ? it.rate : String(num(it.qty) * num(it.rate) || "")} placeholder="0.00" onFocus={(e) => e.target.select()} onChange={(e) => { const val = e.target.value; const qty = num(it.qty); if (qty <= 1) { updateItem(it.id, "rate", val); } else { const parsed = parseFloat(val); updateItem(it.id, "rate", isNaN(parsed) ? "" : String(parsed / qty)); } }} /></td>
                      <td><button className="del" onClick={() => removeItem(it.id)} aria-label={`Remove line ${i+1}`}><Trash2 size={15} strokeWidth={2} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button className="add" onClick={addItem}><Plus size={16} strokeWidth={2.5} />Add line item</button>
            </section>

            <section aria-label="Invoice totals" style={{ display: "flex", justifyContent: "flex-end", marginTop: 36 }}>
              <div style={{ width: 300, maxWidth: "100%" }}>
                <div className="tot-row"><span className="tot-lbl">Subtotal</span><span className="tot-val mono">{money(subtotal)}</span></div>
                <div className="tot-row">
                  <label className="tot-lbl" htmlFor="tax-rate" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>Tax<span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: C.text3 }}><input id="tax-rate" className="tax-input mono" inputMode="decimal" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} aria-label="Tax rate, percent" /><span aria-hidden="true">%</span></span></label>
                  <span className="tot-val mono">{money(tax)}</span>
                </div>
                <div className="tot-row grand"><span className="tot-lbl">Total</span><span className="tot-val mono">{money(total)}</span></div>
              </div>
            </section>
          </main>
        </div>

        <div className="bar">
          <div className="bar-in">
            <span className="hint hide-sm"><Check size={15} strokeWidth={2.5} color={C.good} />Draft saved automatically</span>
            <div style={{ display: "flex", gap: 12, marginLeft: "auto" }}>
              <button className="btn btn-ghost" onClick={() => onSaveDraft(draft)}>Save draft</button>
              <button className="btn btn-primary" onClick={() => onRequestSend(draft)}><Send size={16} strokeWidth={2.25} />Send invoice</button>
            </div>
          </div>
        </div>
      </section>

      <aside className="preview-pane" aria-label="Invoice preview">
        <div className="preview-top">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><FileText size={14} strokeWidth={2} />Preview · what your client sees</span>
          <span style={{ display: "inline-flex", gap: 8, marginLeft: "auto" }}>
            <button className="pv-btn" onClick={() => openInvoice(draft, sender)}><ExternalLink size={14} strokeWidth={2.25} />Open</button>
            <button className="pv-btn pv-btn-solid" onClick={() => downloadInvoice(draft, sender)}><Download size={14} strokeWidth={2.25} />Download</button>
          </span>
        </div>
        <div className="preview-body"><InvoicePaper inv={draft} sender={sender} /></div>
      </aside>
    </div>
  );
}

// ── light invoice document ───────────────────────────────────────────────────
function InvoicePaper({ inv, sender }) {
  const { subtotal, tax, total } = calc(inv);
  const ph = (v, p) => (v && v.trim() ? v : <span className="ph">{p}</span>);
  const lines = (t) => (t || "").split("\n").filter(Boolean);
  return (
    <article className="paper">
      <div className="pv-head">
        <div><div className="pv-from-name">{sender.name}</div><div className="pv-muted">{sender.person}<br />{(sender.address || "").split("\n").map((l, i) => <React.Fragment key={i}>{l}<br /></React.Fragment>)}{sender.email}</div></div>
        <div style={{ minWidth: 180 }}><div className="pv-title">INVOICE</div><dl className="pv-meta"><dt>No.</dt><dd className="mono">{ph(inv.number, "—")}</dd><dt>Issued</dt><dd className="mono">{fmtDate(inv.issue)}</dd><dt>Due</dt><dd className="mono">{fmtDate(inv.due)}</dd></dl></div>
      </div>
      <div className="pv-billto">
        <div className="pv-section-lbl">Bill to</div>
        <div className="name">{ph(inv.client.name, "Client name")}</div>
        {inv.client.email ? <div className="pv-muted">{inv.client.email}</div> : null}
        <div className="pv-muted">{lines(inv.client.address).length ? lines(inv.client.address).map((l, i) => <React.Fragment key={i}>{l}<br /></React.Fragment>) : <span className="ph">Billing address</span>}</div>
      </div>
      <table className="pv-tbl">
        <thead><tr><th>Description</th><th className="r">Qty</th><th className="r">Rate</th><th className="r">Amount</th></tr></thead>
        <tbody>
          {inv.items.length === 0 ? (<tr><td colSpan={4} className="pv-muted" style={{ padding: "16px 0" }}><span className="ph">No items yet</span></td></tr>) : inv.items.map((it) => (
            <tr key={it.id}><td className="desc">{ph(it.desc, "Item description")}</td><td className="r mono">{it.qty || "0"}</td><td className="r mono">{money(num(it.rate))}</td><td className="r mono">{money(num(it.qty) * num(it.rate))}</td></tr>
          ))}
        </tbody>
      </table>
      <div className="pv-tot">
        <div className="pv-tot-row"><span className="l">Subtotal</span><span className="v mono">{money(subtotal)}</span></div>
        <div className="pv-tot-row"><span className="l">Tax ({num(inv.taxRate)}%)</span><span className="v mono">{money(tax)}</span></div>
        <div className="pv-tot-row pv-grand"><span className="l">Total due</span><span className="v mono">{money(total)}</span></div>
      </div>
      <div className="pv-foot">Payment due by {fmtDate(inv.due)}. Thank you for your business.</div>
    </article>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// MODALS + CONFIRMATION
// ════════════════════════════════════════════════════════════════════════════
function PreSendModal({ data, onClose, onConfirm }) {
  const { total } = calc(data);
  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="ps-h">
        <h2 id="ps-h">Send this invoice?</h2>
        <p>Take one last look — we’ll email it straight to your client.</p>
        <div className="review">
          <div className="ln"><span className="k">To</span><span className="v">{data.client.email || <span style={{ color: "#A33A2E" }}>No email — add one first</span>}</span></div>
          <div className="ln"><span className="k">Client</span><span className="v">{data.client.name || "—"}</span></div>
          <div className="ln"><span className="k">Invoice</span><span className="v mono">{data.number}</span></div>
          <div className="ln"><span className="k">Amount</span><span className="v mono">{money(total)}</span></div>
          <div className="ln"><span className="k">Due</span><span className="v mono">{fmtDate(data.due)}</span></div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Back</button>
          <button className="btn btn-primary" onClick={onConfirm} disabled={!data.client.email} style={!data.client.email ? { opacity: 0.5, cursor: "not-allowed" } : undefined}><Send size={16} strokeWidth={2.25} />Send invoice</button>
        </div>
      </div>
    </div>
  );
}

function ReminderModal({ inv, sender, onClose, onConfirm }) {
  const { total } = calc(inv);
  const [msg, setMsg] = useState(`Hi ${inv.client.name || "there"},\n\nJust a friendly reminder that invoice ${inv.number} for ${money(total)} was due on ${fmtDate(inv.due)}. When you have a moment, I’d really appreciate it being settled.\n\nThanks so much,\n${sender.person || sender.name}`);
  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="rm-h" style={{ maxWidth: 480 }}>
        <h2 id="rm-h">Send a reminder</h2>
        <p>We’ll email this polite nudge to {inv.client.name || "your client"}. Edit it if you like.</p>
        <label className="lbl" htmlFor="rm-msg">Message</label>
        <textarea id="rm-msg" className="fld" style={{ minHeight: 150 }} value={msg} onChange={(e) => setMsg(e.target.value)} />
        <div className="modal-actions"><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={onConfirm}><Bell size={15} strokeWidth={2.25} />Send reminder</button></div>
      </div>
    </div>
  );
}

function MarkPaidModal({ inv, onClose, onConfirm }) {
  const { total } = calc(inv);
  const [date, setDate] = useState(todayISO());
  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="mp-h">
        <h2 id="mp-h">Mark as paid?</h2>
        <p>Record that <strong style={{ color: C.text }}>{money(total)}</strong> from {inv.client.name || "your client"} has landed.</p>
        <label className="lbl" htmlFor="mp-date">Payment date</label>
        <input id="mp-date" className="fld mono" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <div className="modal-actions"><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={() => onConfirm(date)}><Check size={16} strokeWidth={2.5} />Mark as paid</button></div>
      </div>
    </div>
  );
}

function Confirmation({ inv, onHome, onView }) {
  if (!inv) return <Missing onHome={onHome} />;
  const { total } = calc(inv);
  return (
    <div className="confirm fade">
      <div className="confirm-card">
        <div className="confirm-ico"><Check size={38} strokeWidth={2.75} /></div>
        <h1>Invoice sent</h1>
        <p><span className="mono">{inv.number}</span> for <span className="mono">{money(total)}</span> is on its way to<br /><strong style={{ color: C.text }}>{inv.client.email}</strong>. We’ll let you know when it’s viewed.</p>
        <div className="actions"><button className="btn btn-ghost" onClick={onView}>View invoice</button><button className="btn btn-primary" onClick={onHome}>Back to dashboard</button></div>
      </div>
    </div>
  );
}

function Missing({ onHome }) {
  return (<div className="confirm"><div className="confirm-card"><div className="empty"><div className="ico"><X size={26} strokeWidth={1.75} /></div><h3>Invoice not found</h3><p>It may have been removed.</p><button className="btn btn-primary" onClick={onHome}>Back to dashboard</button></div></div></div>);
}

function Field({ label, id, value, onChange, type = "text", placeholder }) {
  return (<div><label className="lbl" htmlFor={id}>{label}</label><input id={id} className="fld" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} /></div>);
}
function MetaField({ label, id, value, onChange, type = "text", mono }) {
  return (<div style={{ textAlign: "right" }}><label className="lbl" htmlFor={id} style={{ marginBottom: 4 }}>{label}</label><input id={id} className={"meta-fld" + (mono ? " mono" : "")} type={type} value={value} onChange={(e) => onChange(e.target.value)} /></div>);
}

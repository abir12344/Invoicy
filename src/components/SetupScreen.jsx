// Shown when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are missing or still
// contain the placeholder values from .env.example.
import React, { useState } from "react";

const C = {
  bg: "#F5F6F2", panel: "#FFFFFF", raised: "#F0F2EC",
  border: "#E3E7DD", borderMid: "#D2D8CB",
  text: "#0E2B12", text2: "#566457", text3: "#8A968B",
  accent: "#9FE870", accentText: "#163300", forest: "#163300",
  warn: "#92400E", warnTint: "#FEF3C7",
  error: "#A33A2E", errorTint: "#F8E5E1",
  good: "#166534", goodTint: "#DCFCE7",
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
.setup-root *, .setup-root *::before, .setup-root *::after { box-sizing: border-box; }
.setup-root {
  min-height: 100vh; background: ${C.bg};
  font-family: 'Manrope', ui-sans-serif, system-ui, sans-serif;
  font-size: 14.5px; line-height: 1.6; color: ${C.text};
  -webkit-font-smoothing: antialiased; padding: 40px 20px 72px;
}
.setup-inner { max-width: 620px; margin: 0 auto; }
.setup-brand { display:flex; align-items:center; gap:10px; margin-bottom:36px; font-size:17px; font-weight:800; letter-spacing:-0.025em; }
.setup-icon  { width:34px; height:34px; background:${C.forest}; border-radius:9px; display:grid; place-items:center; flex:none; }
.setup-warn  { background:${C.warnTint}; border:1.5px solid #FCD34D; border-radius:14px; padding:16px 20px; margin-bottom:32px; font-weight:600; font-size:14px; color:${C.warn}; }
.setup-warn strong { display:block; font-size:15px; margin-bottom:4px; }
.setup-h  { font-size:26px; font-weight:800; letter-spacing:-0.025em; margin:0 0 8px; }
.setup-sub{ margin:0 0 32px; color:${C.text2}; font-size:14px; }
.step-card { background:${C.panel}; border:1px solid ${C.border}; border-radius:18px; padding:22px 24px; margin-bottom:14px; }
.step-head { display:flex; align-items:center; gap:14px; margin-bottom:0; cursor:pointer; user-select:none; }
.step-num  { width:30px; height:30px; border-radius:50%; background:${C.forest}; color:${C.accent}; display:grid; place-items:center; font-weight:800; font-size:13px; flex:none; }
.step-title{ font-weight:800; font-size:15.5px; flex:1; }
.step-badge{ font-size:11.5px; font-weight:700; padding:3px 10px; border-radius:999px; }
.step-badge.req  { background:${C.errorTint}; color:${C.error}; }
.step-badge.opt  { background:${C.raised}; color:${C.text3}; }
.step-body { margin-top:18px; padding-top:18px; border-top:1px solid ${C.border}; font-size:14px; color:${C.text2}; }
.step-body p { margin:0 0 12px; }
.step-body p:last-child { margin:0; }
.code-block { background:#0E2B12; color:#9FE870; border-radius:10px; padding:13px 16px; font-family:'Menlo','Monaco','Courier New',monospace; font-size:13px; line-height:1.6; margin:12px 0; white-space:pre-wrap; word-break:break-all; }
.copy-row  { display:flex; align-items:center; gap:10px; }
.copy-btn  { background:${C.raised}; border:1px solid ${C.borderMid}; border-radius:8px; padding:5px 11px; font:inherit; font-size:12.5px; font-weight:700; color:${C.text2}; cursor:pointer; transition:background .14s; white-space:nowrap; }
.copy-btn:hover { background:${C.border}; }
.copy-btn.ok { background:${C.goodTint}; border-color:#86EFAC; color:${C.good}; }
.env-row   { display:grid; grid-template-columns:auto 1fr; gap:6px 12px; align-items:start; margin:12px 0; }
.env-key   { font-family:'Menlo','Monaco',monospace; font-size:12.5px; font-weight:700; color:${C.forest}; padding-top:2px; }
.env-desc  { font-size:13px; color:${C.text2}; }
.link      { color:${C.forest}; font-weight:700; text-decoration:underline; }
.inline-code { font-family:'Menlo','Monaco',monospace; font-size:12.5px; background:${C.raised}; padding:2px 6px; border-radius:5px; color:${C.text}; }
.oauth-steps { list-style:none; padding:0; margin:10px 0 0; display:flex; flex-direction:column; gap:8px; }
.oauth-steps li { display:flex; gap:10px; font-size:13.5px; }
.oauth-steps li::before { content:attr(data-n); width:22px; height:22px; border-radius:50%; background:${C.raised}; color:${C.text2}; display:grid; place-items:center; font-weight:800; font-size:11.5px; flex:none; margin-top:1px; }
.restart-box { background:${C.goodTint}; border:1.5px solid #86EFAC; border-radius:12px; padding:14px 18px; margin-top:24px; font-size:14px; font-weight:600; color:${C.good}; }
.restart-box strong { display:block; margin-bottom:2px; }
@media (max-width:520px) { .step-card { padding:18px 16px; } }
`;

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };
  return (
    <button type="button" className={"copy-btn" + (copied ? " ok" : "")} onClick={copy}>
      {copied ? "✓ Copied" : "Copy"}
    </button>
  );
}

function Step({ n, title, badge, children }) {
  const [open, setOpen] = useState(n === 1);
  return (
    <div className="step-card">
      <div className="step-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="step-num" aria-hidden="true">{n}</span>
        <span className="step-title">{title}</span>
        <span className={"step-badge " + (badge === "Required" ? "req" : "opt")}>{badge}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transition: "transform .2s", transform: open ? "rotate(180deg)" : "none", color: C.text3 }}><polyline points="6,9 12,15 18,9"/></svg>
      </div>
      {open && <div className="step-body">{children}</div>}
    </div>
  );
}

function BrandIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#9FE870" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14,2 14,8 20,8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  );
}

const envFileContent = `VITE_SUPABASE_URL=https://your-project-id.supabase.co\nVITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-actual-key`;

export default function SetupScreen() {
  return (
    <div className="setup-root">
      <style>{CSS}</style>
      <div className="setup-inner">

        <div className="setup-brand">
          <span className="setup-icon"><BrandIcon /></span>
          Invoices
        </div>

        <div className="setup-warn" role="alert">
          <strong>⚙️ Setup required</strong>
          Your Supabase credentials are missing or still contain placeholder values.
          Follow the steps below, then restart the dev server.
        </div>

        <h1 className="setup-h">Connect to Supabase</h1>
        <p className="setup-sub">
          This takes about 5 minutes. You only do this once.
        </p>

        {/* Step 1 */}
        <Step n={1} title="Create a Supabase project" badge="Required">
          <p>
            Go to{" "}
            <a className="link" href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">
              supabase.com/dashboard
            </a>{" "}
            → New project. Pick a region close to you.
          </p>
          <p>
            Once the project is ready, go to{" "}
            <strong>Project Settings → API</strong> and copy:
          </p>
          <div className="env-row">
            <span className="env-key">VITE_SUPABASE_URL</span>
            <span className="env-desc">The "Project URL" field — looks like <span className="inline-code">https://abcdefgh.supabase.co</span></span>
            <span className="env-key">VITE_SUPABASE_ANON_KEY</span>
            <span className="env-desc">The <strong>"anon / public"</strong> key (not the service_role key)</span>
          </div>
        </Step>

        {/* Step 2 */}
        <Step n={2} title="Edit your .env file" badge="Required">
          <p>Open <span className="inline-code">.env</span> in the project root and replace the placeholder lines:</p>
          <div className="copy-row">
            <div className="code-block" style={{ flex: 1 }}>{envFileContent}</div>
            <CopyButton text={envFileContent} />
          </div>
          <p>Then <strong>stop and restart</strong> <span className="inline-code">npm run dev</span> — Vite only reads <span className="inline-code">.env</span> at startup.</p>
        </Step>

        {/* Step 3 */}
        <Step n={3} title="Run the database schema" badge="Required">
          <p>
            In Supabase Dashboard → <strong>SQL Editor</strong> → New query, paste and run the contents of{" "}
            <span className="inline-code">supabase/schema.sql</span> from this project. This creates the{" "}
            <span className="inline-code">profiles</span> and <span className="inline-code">clients</span> tables, row-level security policies, and the sign-up trigger.
          </p>
        </Step>

        {/* Step 4 */}
        <Step n={4} title="Configure allowed redirect URLs (required for auth)" badge="Required">
          <p>
            In Supabase Dashboard → <strong>Authentication → URL Configuration</strong>, set:
          </p>
          <ul className="oauth-steps">
            <li data-n="a">
              <div>
                <strong>Site URL</strong> — <span className="inline-code">https://abir12344.github.io/Invoicy/</span>
                <br/><span style={{ fontSize: 12.5, color: C.text3 }}>Use the live GitHub Pages URL as the primary site URL.</span>
              </div>
            </li>
            <li data-n="b">
              <div>
                <strong>Redirect URLs</strong> — add both:
                <br/><span className="inline-code">https://abir12344.github.io/Invoicy/**</span>
                <br/><span className="inline-code">http://localhost:5173/Invoicy/**</span>
                <br/><span style={{ fontSize: 12.5, color: C.text3 }}>The first covers the live deployment; the second covers local dev. The ** wildcard covers all paths including OAuth callbacks.</span>
              </div>
            </li>
          </ul>
        </Step>

        {/* Step 5 — Google OAuth */}
        <Step n={5} title="Enable Google sign-in" badge="Optional">
          <p>Google OAuth needs a Google Cloud project with an OAuth 2.0 client. Complete in this order:</p>
          <ol className="oauth-steps">
            <li data-n="1">
              <div>
                Go to{" "}
                <a className="link" href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer">
                  Google Cloud Console → Credentials
                </a>{" "}
                → Create credentials → OAuth 2.0 Client ID → Web application.
              </div>
            </li>
            <li data-n="2">
              <div>
                Under <strong>Authorized redirect URIs</strong> add exactly:{" "}
                <span className="inline-code">https://YOUR-PROJECT-ID.supabase.co/auth/v1/callback</span>
                <br/><span style={{ fontSize: 12.5, color: C.text3 }}>Replace YOUR-PROJECT-ID with your actual Supabase project ID.</span>
              </div>
            </li>
            <li data-n="3">
              <div>Copy the <strong>Client ID</strong> and <strong>Client Secret</strong> from Google.</div>
            </li>
            <li data-n="4">
              <div>
                In Supabase Dashboard → <strong>Authentication → Providers → Google</strong>: enable it and paste the Client ID and Secret.
              </div>
            </li>
          </ol>
          <p style={{ marginTop: 14, fontSize: 13, color: C.text3 }}>
            Email OTP works without any of this. You can skip Google OAuth and add it later.
          </p>
        </Step>

        {/* Step 6 — logo bucket */}
        <Step n={6} title="Create the logo storage bucket" badge="Optional">
          <p>
            In Supabase Dashboard → <strong>Storage</strong> → New bucket → name it exactly{" "}
            <span className="inline-code">logos</span> → toggle <strong>Public bucket: ON</strong>.
          </p>
          <p>
            Without this, the logo upload in onboarding will fail silently. Everything else works fine without it.
          </p>
        </Step>

        <div className="restart-box">
          <strong>✓ After completing steps 1–4, restart npm run dev</strong>
          This page will be replaced by the sign-in screen automatically once the credentials load correctly.
        </div>

      </div>
    </div>
  );
}

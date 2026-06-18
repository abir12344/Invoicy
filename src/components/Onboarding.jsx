import React, { useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

const C = {
  bg: "#F5F6F2", panel: "#FFFFFF", raised: "#F0F2EC",
  border: "#E3E7DD", borderMid: "#D2D8CB",
  text: "#0E2B12", text2: "#566457", text3: "#8A968B",
  accent: "#9FE870", accentHi: "#8DDB59", accentText: "#163300",
  forest: "#163300", ring: "rgba(159,232,112,0.55)",
  error: "#A33A2E", errorTint: "#F8E5E1",
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
.ob-root *, .ob-root *::before, .ob-root *::after { box-sizing: border-box; }
.ob-root {
  min-height: 100vh; display: flex; flex-direction: column;
  background: ${C.bg}; font-family: 'Manrope', ui-sans-serif, system-ui, sans-serif;
  font-size: 14.5px; line-height: 1.5; color: ${C.text};
  -webkit-font-smoothing: antialiased; letter-spacing: -0.01em;
}

/* ── Top bar ── */
.ob-topbar {
  display: flex; align-items: center; justify-content: space-between; gap: 24px;
  padding: 18px 32px; background: ${C.panel}; border-bottom: 1px solid ${C.border};
  flex-wrap: wrap; position: sticky; top: 0; z-index: 10;
}
.ob-brand { display: flex; align-items: center; gap: 10px; font-size: 16px; font-weight: 800; letter-spacing: -0.025em; }
.ob-icon  { width: 32px; height: 32px; background: ${C.forest}; border-radius: 9px; display: grid; place-items: center; flex: none; }

/* ── Progress steps ── */
.ob-steps { display: flex; align-items: center; gap: 0; }
.ob-step  { display: flex; align-items: center; gap: 0; }
.ob-dot {
  width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center;
  font-size: 12px; font-weight: 800; border: 2px solid ${C.borderMid};
  background: ${C.panel}; color: ${C.text3}; transition: all .2s; flex: none;
}
.ob-dot.done    { background: ${C.forest}; border-color: ${C.forest}; color: ${C.accent}; }
.ob-dot.current { background: ${C.accent}; border-color: ${C.accent}; color: ${C.accentText}; }
.ob-line { width: 40px; height: 2px; background: ${C.border}; transition: background .2s; }
.ob-line.done { background: ${C.forest}; }
.ob-step-label { font-size: 12px; font-weight: 700; color: ${C.text3}; white-space: nowrap; }
.ob-step-label.current { color: ${C.forest}; }

/* ── Scrollable body ── */
.ob-body { flex: 1; overflow-y: auto; padding: 48px 24px 80px; display: flex; flex-direction: column; align-items: center; }
.ob-card {
  width: 100%; max-width: 560px;
  background: ${C.panel}; border-radius: 24px; padding: 40px 44px 36px;
  box-shadow: 0 2px 6px rgba(22,51,0,.05), 0 16px 48px rgba(22,51,0,.08);
  animation: ob-rise .38s cubic-bezier(.2,.7,.3,1) both;
}
@keyframes ob-rise { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }

.ob-step-tag { font-size: 11.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: ${C.text3}; margin: 0 0 10px; }
.ob-h  { font-size: 24px; font-weight: 800; letter-spacing: -0.025em; margin: 0 0 6px; }
.ob-sub{ margin: 0 0 32px; color: ${C.text2}; font-size: 14px; font-weight: 500; line-height: 1.55; }

/* ── Form elements ── */
.ob-lbl { display: block; font-size: 12.5px; font-weight: 700; color: ${C.text2}; margin-bottom: 7px; }
.ob-lbl .req { color: ${C.error}; margin-left: 3px; }
.ob-hint { font-size: 12px; color: ${C.text3}; font-weight: 500; margin-top: 6px; }
.ob-inp, .ob-sel, .ob-ta {
  width: 100%; background: ${C.panel}; color: ${C.text}; border: 1.5px solid ${C.borderMid};
  border-radius: 12px; padding: 11px 14px; font-family: inherit; font-size: 14.5px; font-weight: 600;
  transition: border-color .15s, box-shadow .15s; outline: none;
}
.ob-inp::placeholder, .ob-ta::placeholder { color: ${C.text3}; font-weight: 500; }
.ob-inp:hover, .ob-sel:hover, .ob-ta:hover { border-color: ${C.text3}; }
.ob-inp:focus, .ob-sel:focus, .ob-ta:focus { border-color: ${C.forest}; box-shadow: 0 0 0 4px ${C.ring}; }
.ob-sel { appearance: none; -webkit-appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%238A968B' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6,9 12,15 18,9'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; padding-right: 36px; cursor: pointer; }
.ob-ta { resize: vertical; min-height: 96px; line-height: 1.55; }
.ob-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.ob-field { margin-bottom: 20px; }
.ob-field:last-child { margin-bottom: 0; }

/* ── Checkbox group ── */
.ob-checks { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.ob-check {
  display: flex; align-items: center; gap: 10px; padding: 11px 14px;
  border: 1.5px solid ${C.borderMid}; border-radius: 12px; cursor: pointer;
  font-weight: 600; font-size: 14px; transition: border-color .15s, background .15s;
  user-select: none;
}
.ob-check:hover { border-color: ${C.forest}; background: ${C.raised}; }
.ob-check input { position: absolute; opacity: 0; width: 0; height: 0; }
.ob-check.checked { border-color: ${C.forest}; background: #F0F9E8; }
.ob-checkmark { width: 18px; height: 18px; border-radius: 5px; border: 1.5px solid ${C.borderMid}; background: ${C.panel}; display: grid; place-items: center; flex: none; transition: background .15s, border-color .15s; }
.ob-check.checked .ob-checkmark { background: ${C.forest}; border-color: ${C.forest}; }

/* ── Logo upload ── */
.ob-logo-wrap { display: flex; gap: 18px; align-items: flex-start; }
.ob-logo-drop {
  flex: 1; min-height: 108px; border: 2px dashed ${C.borderMid}; border-radius: 14px;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  cursor: pointer; transition: border-color .15s, background .15s; padding: 20px;
  background: ${C.raised}; font-size: 13px; color: ${C.text2}; font-weight: 600; text-align: center;
}
.ob-logo-drop:hover, .ob-logo-drop.drag { border-color: ${C.forest}; background: #F0F9E8; }
.ob-logo-drop input { display: none; }
.ob-logo-thumb { width: 88px; height: 88px; border-radius: 14px; border: 1.5px solid ${C.border}; object-fit: contain; background: ${C.panel}; flex: none; }
.ob-logo-clear { background: none; border: 0; color: ${C.error}; font-family: inherit; font-weight: 700; font-size: 12.5px; cursor: pointer; padding: 4px 0; }

/* ── Inline prefix+number row ── */
.ob-inv-num { display: flex; gap: 12px; }
.ob-inv-num .ob-inp { flex: 0 0 130px; }
.ob-inv-num .ob-inp.num { flex: 1; text-align: right; font-variant-numeric: tabular-nums; }

/* ── Number input ── */
.ob-num { width: 100%; }

/* ── Bottom nav bar ── */
.ob-bar {
  position: sticky; bottom: 0; background: rgba(245,246,242,.92); backdrop-filter: blur(12px);
  border-top: 1px solid ${C.border}; padding: 14px 32px;
  display: flex; align-items: center; justify-content: space-between; gap: 16px; z-index: 10;
}
.ob-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  padding: 12px 22px; border-radius: 999px; border: 0; cursor: pointer;
  font-family: inherit; font-size: 15px; font-weight: 700; letter-spacing: -0.01em;
  transition: background .15s, transform .08s; white-space: nowrap;
}
.ob-btn:active   { transform: translateY(1px); }
.ob-btn:focus-visible { outline: none; box-shadow: 0 0 0 4px ${C.ring}; }
.ob-btn:disabled { opacity: .5; cursor: not-allowed; transform: none; }
.ob-btn.primary  { background: ${C.accent}; color: ${C.accentText}; }
.ob-btn.primary:hover:not(:disabled) { background: ${C.accentHi}; }
.ob-btn.ghost    { background: ${C.panel}; color: ${C.text}; border: 1.5px solid ${C.borderMid}; }
.ob-btn.ghost:hover:not(:disabled)  { background: ${C.raised}; }
.ob-btn.text-btn { background: none; border: 0; color: ${C.text2}; font-family: inherit; font-weight: 700; font-size: 14px; padding: 0; }
.ob-btn.text-btn:hover { color: ${C.text}; }

.ob-error { background: ${C.errorTint}; color: ${C.error}; border-radius: 10px; padding: 11px 14px; font-size: 13px; font-weight: 600; margin-bottom: 18px; }
.ob-saving { display: flex; align-items: center; gap: 8px; color: ${C.text2}; font-size: 13.5px; font-weight: 600; }
.spin-sm { width: 16px; height: 16px; border-radius: 50%; border: 2px solid ${C.borderMid}; border-top-color: ${C.forest}; animation: spsm .7s linear infinite; }
@keyframes spsm { to { transform: rotate(360deg); } }

/* ── Done screen ── */
.ob-done { flex: 1; display: grid; place-items: center; padding: 40px 24px; }
.ob-done-card { text-align: center; max-width: 400px; }
.ob-done-ico { width: 80px; height: 80px; border-radius: 50%; background: ${C.accent}; display: grid; place-items: center; margin: 0 auto 28px; color: ${C.accentText}; animation: dopop .45s cubic-bezier(.2,.9,.3,1.2) both; }
@keyframes dopop { from { opacity:0; transform:scale(.6); } to { opacity:1; transform:scale(1); } }
.ob-done h1 { margin: 0 0 10px; font-size: 28px; font-weight: 800; letter-spacing: -0.025em; }
.ob-done p  { margin: 0 0 28px; color: ${C.text2}; line-height: 1.6; font-weight: 500; }

@media (max-width: 600px) {
  .ob-card { padding: 28px 20px; }
  .ob-topbar { padding: 14px 18px; }
  .ob-bar { padding: 12px 18px; }
  .ob-row-2 { grid-template-columns: 1fr; }
  .ob-checks { grid-template-columns: 1fr; }
  .ob-steps { display: none; }
}
`;

// ── Static data ───────────────────────────────────────────────────────────────
const CURRENCIES = [
  { code: "USD", label: "USD — US Dollar" },
  { code: "EUR", label: "EUR — Euro" },
  { code: "GBP", label: "GBP — British Pound" },
  { code: "CAD", label: "CAD — Canadian Dollar" },
  { code: "AUD", label: "AUD — Australian Dollar" },
  { code: "NZD", label: "NZD — New Zealand Dollar" },
  { code: "CHF", label: "CHF — Swiss Franc" },
  { code: "JPY", label: "JPY — Japanese Yen" },
  { code: "INR", label: "INR — Indian Rupee" },
  { code: "SGD", label: "SGD — Singapore Dollar" },
  { code: "HKD", label: "HKD — Hong Kong Dollar" },
  { code: "BDT", label: "BDT — Bangladeshi Taka" },
  { code: "MYR", label: "MYR — Malaysian Ringgit" },
  { code: "AED", label: "AED — UAE Dirham" },
  { code: "ZAR", label: "ZAR — South African Rand" },
  { code: "BRL", label: "BRL — Brazilian Real" },
  { code: "MXN", label: "MXN — Mexican Peso" },
];

const PAYMENT_TERMS = [
  { value: 0,  label: "Due on receipt" },
  { value: 7,  label: "Net 7 — 7 days" },
  { value: 14, label: "Net 14 — 14 days" },
  { value: 30, label: "Net 30 — 30 days" },
  { value: 45, label: "Net 45 — 45 days" },
  { value: 60, label: "Net 60 — 60 days" },
];

const PAYMENT_METHODS = [
  "Bank transfer", "Credit / debit card", "PayPal",
  "Stripe", "Wise", "Cash", "Cheque", "Crypto",
];

const STEPS = [
  { n: 1, title: "Your business",    sub: "Tell us about yourself so invoices look professional." },
  { n: 2, title: "Address & tax",    sub: "Where are you based? Add your tax ID if you charge tax." },
  { n: 3, title: "Invoice settings", sub: "Set your defaults — you can change these per invoice any time." },
  { n: 4, title: "First client",     sub: "Add a client now to get started faster. You can skip this.", optional: true },
];

// ── Logo upload helper ────────────────────────────────────────────────────────
async function uploadLogo(file, userId) {
  const ext  = file.name.split(".").pop();
  const path = `${userId}/logo.${ext}`;
  const { error } = await supabase.storage
    .from("logos")
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from("logos").getPublicUrl(path);
  return data.publicUrl;
}

// ── BrandIcon ─────────────────────────────────────────────────────────────────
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

// ── CheckIcon ─────────────────────────────────────────────────────────────────
function CheckIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20,6 9,17 4,12"/>
    </svg>
  );
}

// ── Progress bar ──────────────────────────────────────────────────────────────
function StepProgress({ current }) {
  return (
    <div className="ob-steps" aria-label={`Step ${current} of ${STEPS.length}`} role="status">
      {STEPS.map((s, i) => (
        <div className="ob-step" key={s.n}>
          {i > 0 && <div className={"ob-line" + (current > s.n - 1 ? " done" : "")} aria-hidden="true" />}
          <div
            className={"ob-dot" + (current > s.n ? " done" : current === s.n ? " current" : "")}
            aria-label={`Step ${s.n}: ${s.title}${current > s.n ? " (complete)" : current === s.n ? " (current)" : ""}`}
          >
            {current > s.n ? <CheckIcon size={13} /> : s.n}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Checkbox item ─────────────────────────────────────────────────────────────
function CheckItem({ label, checked, onChange }) {
  return (
    <label className={"ob-check" + (checked ? " checked" : "")}>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="ob-checkmark" aria-hidden="true">
        {checked && <CheckIcon size={11} />}
      </span>
      {label}
    </label>
  );
}

// ── Logo drop zone ────────────────────────────────────────────────────────────
function LogoUpload({ preview, onFile, onClear, uploading }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);

  const pick = (e) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
  };

  return (
    <div className="ob-logo-wrap">
      <div
        className={"ob-logo-drop" + (drag ? " drag" : "")}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault(); setDrag(false);
          const file = e.dataTransfer.files?.[0];
          if (file && file.type.startsWith("image/")) onFile(file);
        }}
        role="button"
        tabIndex={0}
        aria-label="Upload business logo"
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
      >
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" onChange={pick} />
        {uploading ? (
          <span className="spin-sm" aria-label="Uploading…" />
        ) : (
          <>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={C.text3} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            <span>Click or drag to upload</span>
            <span style={{ fontSize: 12, color: C.text3 }}>PNG, JPG, SVG · max 2 MB</span>
          </>
        )}
      </div>

      {preview && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <img src={preview} alt="Logo preview" className="ob-logo-thumb" />
          <button type="button" className="ob-logo-clear" onClick={onClear}>Remove</button>
        </div>
      )}
    </div>
  );
}

// ── Main Onboarding component ─────────────────────────────────────────────────
export default function Onboarding() {
  const { user, profile, refreshProfile, signOut } = useAuth();

  const [step,    setStep]    = useState(1);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState("");
  const [done,    setDone]    = useState(false);

  // Logo state (file = local File object, preview = object URL or existing URL)
  const [logoFile,    setLogoFile]    = useState(null);
  const [logoPreview, setLogoPreview] = useState(profile?.logo_url ?? "");
  const [logoUploading, setLogoUploading] = useState(false);

  // Form state — pre-fill from existing profile if user returns mid-onboarding
  const [form, setForm] = useState({
    legal_business_name:       profile?.legal_business_name       ?? "",
    contact_email:             profile?.contact_email             ?? user?.email ?? "",
    contact_phone:             profile?.contact_phone             ?? "",
    business_address:          profile?.business_address          ?? "",
    tax_identification_number: profile?.tax_identification_number ?? "",
    base_currency:             profile?.base_currency             ?? "USD",
    default_payment_terms:     profile?.default_payment_terms     ?? 30,
    accepted_payment_methods:  profile?.accepted_payment_methods  ?? [],
    default_tax_rate:          profile?.default_tax_rate          ?? 0,
    invoice_number_prefix:     profile?.invoice_number_prefix     ?? "INV-",
    starting_invoice_number:   profile?.starting_invoice_number   ?? 1,
    default_footer_notes:      profile?.default_footer_notes      ?? "",
  });

  // First client (optional step 4)
  const [client, setClient] = useState({ name: "", email: "", address: "" });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setNum = (key) => (e) => setForm((f) => ({ ...f, [key]: Number(e.target.value) }));

  const toggleMethod = (method) => {
    setForm((f) => {
      const methods = f.accepted_payment_methods.includes(method)
        ? f.accepted_payment_methods.filter((m) => m !== method)
        : [...f.accepted_payment_methods, method];
      return { ...f, accepted_payment_methods: methods };
    });
  };

  const handleLogoFile = (file) => {
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const clearLogo = () => {
    setLogoFile(null);
    setLogoPreview("");
  };

  // ── Save current step to Supabase ──────────────────────────────────────────
  const save = async (targetStep) => {
    setSaving(true);
    setError("");

    try {
      if (targetStep === 1) {
        let logo_url = form.logo_url ?? profile?.logo_url ?? null;

        if (logoFile) {
          setLogoUploading(true);
          logo_url = await uploadLogo(logoFile, user.id);
          setLogoUploading(false);
          setLogoFile(null);
          setLogoPreview(logo_url);
        }

        const { error: err } = await supabase.from("profiles").update({
          legal_business_name: form.legal_business_name || null,
          contact_email:       form.contact_email       || null,
          contact_phone:       form.contact_phone       || null,
          logo_url,
        }).eq("id", user.id);

        if (err) throw err;

      } else if (targetStep === 2) {
        const { error: err } = await supabase.from("profiles").update({
          business_address:          form.business_address          || null,
          tax_identification_number: form.tax_identification_number || null,
        }).eq("id", user.id);

        if (err) throw err;

      } else if (targetStep === 3) {
        const { error: err } = await supabase.from("profiles").update({
          base_currency:            form.base_currency,
          default_payment_terms:    Number(form.default_payment_terms),
          accepted_payment_methods: form.accepted_payment_methods,
          default_tax_rate:         Number(form.default_tax_rate),
          invoice_number_prefix:    form.invoice_number_prefix || "INV-",
          starting_invoice_number:  Number(form.starting_invoice_number) || 1,
          default_footer_notes:     form.default_footer_notes || null,
        }).eq("id", user.id);

        if (err) throw err;
      }

      setStep((s) => s + 1);
    } catch (err) {
      setError(err.message ?? "Something went wrong. Please try again.");
      setLogoUploading(false);
    } finally {
      setSaving(false);
    }
  };

  // ── Finish: optionally save first client, mark onboarding complete ─────────
  const finish = async (skipClient = false) => {
    setSaving(true);
    setError("");

    try {
      if (!skipClient && client.name.trim()) {
        const { error: cErr } = await supabase.from("clients").insert({
          user_id: user.id,
          name:    client.name.trim(),
          email:   client.email.trim()   || null,
          address: client.address.trim() || null,
        });
        if (cErr) throw cErr;
      }

      const { error: pErr } = await supabase
        .from("profiles")
        .update({ onboarding_complete: true })
        .eq("id", user.id);

      if (pErr) throw pErr;

      setDone(true);
      // Small delay so the user sees the done screen, then refresh triggers routing.
      setTimeout(() => refreshProfile(), 1000);
    } catch (err) {
      setError(err.message ?? "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // ── Done screen ────────────────────────────────────────────────────────────
  if (done) {
    return (
      <div className="ob-root">
        <style>{CSS}</style>
        <div className="ob-done">
          <div className="ob-done-card">
            <div className="ob-done-ico">
              <CheckIcon size={38} />
            </div>
            <h1>You're all set!</h1>
            <p>Your profile is ready. Let's get you paid.</p>
            <div className="spin-sm" style={{ margin: "0 auto" }} aria-label="Loading your dashboard…" />
          </div>
        </div>
      </div>
    );
  }

  const currentStep = STEPS[step - 1];

  return (
    <div className="ob-root">
      <style>{CSS}</style>

      {/* Top bar */}
      <header className="ob-topbar">
        <div className="ob-brand">
          <span className="ob-icon"><BrandIcon /></span>
          Invoices
        </div>
        <StepProgress current={step} />
        <button
          type="button"
          className="ob-btn text-btn"
          onClick={signOut}
          style={{ fontSize: 13, color: C.text3 }}
        >
          Sign out
        </button>
      </header>

      {/* Scrollable content */}
      <div className="ob-body">
        <div className="ob-card">
          <p className="ob-step-tag">Step {step} of {STEPS.length}{currentStep.optional ? " · Optional" : ""}</p>
          <h1 className="ob-h">{currentStep.title}</h1>
          <p className="ob-sub">{currentStep.sub}</p>

          {error && <div className="ob-error" role="alert">{error}</div>}

          {step === 1 && <Step1 form={form} set={set} logoPreview={logoPreview} onLogoFile={handleLogoFile} onLogoClear={clearLogo} uploading={logoUploading} />}
          {step === 2 && <Step2 form={form} set={set} />}
          {step === 3 && <Step3 form={form} set={set} setNum={setNum} toggleMethod={toggleMethod} />}
          {step === 4 && <Step4 client={client} setClient={setClient} />}
        </div>
      </div>

      {/* Bottom nav */}
      <nav className="ob-bar" aria-label="Onboarding navigation">
        <div>
          {step > 1 && (
            <button
              type="button"
              className="ob-btn ghost"
              onClick={() => { setError(""); setStep((s) => s - 1); }}
              disabled={saving}
            >
              Back
            </button>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {saving && (
            <span className="ob-saving" aria-live="polite">
              <span className="spin-sm" aria-hidden="true" />Saving…
            </span>
          )}
          {step === 4 && (
            <button
              type="button"
              className="ob-btn text-btn"
              onClick={() => finish(true)}
              disabled={saving}
            >
              Skip for now
            </button>
          )}
          {step < 4 ? (
            <button
              type="button"
              className="ob-btn primary"
              onClick={() => save(step)}
              disabled={saving || (step === 1 && !form.legal_business_name.trim())}
            >
              Continue
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="9,18 15,12 9,6"/></svg>
            </button>
          ) : (
            <button
              type="button"
              className="ob-btn primary"
              onClick={() => finish(false)}
              disabled={saving}
            >
              Finish setup
              <CheckIcon size={16} />
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// STEP 1 — Business identity
// ════════════════════════════════════════════════════════════════════════════
function Step1({ form, set, logoPreview, onLogoFile, onLogoClear, uploading }) {
  return (
    <>
      <div className="ob-field">
        <label className="ob-lbl" htmlFor="ob-biz-name">
          Legal business name <span className="req" aria-hidden="true">*</span>
        </label>
        <input
          id="ob-biz-name"
          className="ob-inp"
          type="text"
          placeholder="e.g. Studio Okonkwo"
          value={form.legal_business_name}
          onChange={set("legal_business_name")}
          autoFocus
          required
          aria-required="true"
        />
        <p className="ob-hint">This appears at the top of every invoice you send.</p>
      </div>

      <div className="ob-row-2">
        <div className="ob-field">
          <label className="ob-lbl" htmlFor="ob-email">Contact email</label>
          <input
            id="ob-email"
            className="ob-inp"
            type="email"
            placeholder="you@example.com"
            value={form.contact_email}
            onChange={set("contact_email")}
            autoComplete="email"
          />
        </div>
        <div className="ob-field">
          <label className="ob-lbl" htmlFor="ob-phone">Contact phone</label>
          <input
            id="ob-phone"
            className="ob-inp"
            type="tel"
            placeholder="+1 555 000 0000"
            value={form.contact_phone}
            onChange={set("contact_phone")}
            autoComplete="tel"
          />
        </div>
      </div>

      <div className="ob-field" style={{ marginBottom: 0 }}>
        <label className="ob-lbl">Business logo</label>
        <LogoUpload preview={logoPreview} onFile={onLogoFile} onClear={onLogoClear} uploading={uploading} />
        <p className="ob-hint">Shows on your invoices. Square or landscape works best.</p>
      </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// STEP 2 — Address & tax
// ════════════════════════════════════════════════════════════════════════════
function Step2({ form, set }) {
  return (
    <>
      <div className="ob-field">
        <label className="ob-lbl" htmlFor="ob-address">Business address</label>
        <textarea
          id="ob-address"
          className="ob-ta"
          placeholder={"Street address\nCity, postcode\nCountry"}
          value={form.business_address}
          onChange={set("business_address")}
          autoComplete="street-address"
        />
        <p className="ob-hint">Shown as your "from" address on invoices.</p>
      </div>

      <div className="ob-field" style={{ marginBottom: 0 }}>
        <label className="ob-lbl" htmlFor="ob-tax-id">Tax identification number</label>
        <input
          id="ob-tax-id"
          className="ob-inp"
          type="text"
          placeholder="e.g. GB123456789"
          value={form.tax_identification_number}
          onChange={set("tax_identification_number")}
        />
        <p className="ob-hint">
          VAT number, ABN, EIN, GST number — whatever applies to you. Leave blank if you don't have one.
        </p>
      </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// STEP 3 — Invoice defaults
// ════════════════════════════════════════════════════════════════════════════
function Step3({ form, set, setNum, toggleMethod }) {
  return (
    <>
      <div className="ob-row-2">
        <div className="ob-field">
          <label className="ob-lbl" htmlFor="ob-currency">Base currency</label>
          <select id="ob-currency" className="ob-sel" value={form.base_currency} onChange={set("base_currency")}>
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>{c.label}</option>
            ))}
          </select>
        </div>
        <div className="ob-field">
          <label className="ob-lbl" htmlFor="ob-terms">Default payment terms</label>
          <select id="ob-terms" className="ob-sel" value={form.default_payment_terms} onChange={setNum("default_payment_terms")}>
            {PAYMENT_TERMS.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="ob-field">
        <label className="ob-lbl">Invoice number format</label>
        <div className="ob-inv-num">
          <input
            className="ob-inp"
            type="text"
            placeholder="INV-"
            value={form.invoice_number_prefix}
            onChange={set("invoice_number_prefix")}
            aria-label="Invoice number prefix"
            style={{ flex: "0 0 130px" }}
          />
          <input
            className="ob-inp"
            type="number"
            min="1"
            max="99999"
            placeholder="1"
            value={form.starting_invoice_number}
            onChange={setNum("starting_invoice_number")}
            aria-label="Starting invoice number"
            style={{ flex: 1, textAlign: "right", fontVariantNumeric: "tabular-nums" }}
          />
        </div>
        <p className="ob-hint">
          Your first invoice will be <strong>{form.invoice_number_prefix || "INV-"}{form.starting_invoice_number || 1}</strong>.
        </p>
      </div>

      <div className="ob-row-2">
        <div className="ob-field">
          <label className="ob-lbl" htmlFor="ob-tax-rate">
            Default tax rate
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input
              id="ob-tax-rate"
              className="ob-inp"
              type="number"
              min="0"
              max="100"
              step="0.1"
              placeholder="0"
              value={form.default_tax_rate}
              onChange={setNum("default_tax_rate")}
              style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}
            />
            <span style={{ fontWeight: 700, color: C.text2, whiteSpace: "nowrap" }}>%</span>
          </div>
          <p className="ob-hint">Enter 0 if you don't charge tax.</p>
        </div>
      </div>

      <div className="ob-field">
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="ob-lbl" style={{ marginBottom: 12 }}>Accepted payment methods</legend>
          <div className="ob-checks">
            {PAYMENT_METHODS.map((m) => (
              <CheckItem
                key={m}
                label={m}
                checked={form.accepted_payment_methods.includes(m)}
                onChange={() => toggleMethod(m)}
              />
            ))}
          </div>
        </fieldset>
      </div>

      <div className="ob-field" style={{ marginBottom: 0 }}>
        <label className="ob-lbl" htmlFor="ob-footer">Default invoice footer / payment notes</label>
        <textarea
          id="ob-footer"
          className="ob-ta"
          placeholder={"e.g. Please pay by bank transfer to:\nBank: Monzo\nAccount: 12345678\nSort code: 04-00-04"}
          value={form.default_footer_notes}
          onChange={set("default_footer_notes")}
          style={{ minHeight: 112 }}
        />
        <p className="ob-hint">Payment instructions, thank-you note, or anything you want on every invoice.</p>
      </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// STEP 4 — First client (optional)
// ════════════════════════════════════════════════════════════════════════════
function Step4({ client, setClient }) {
  const set = (key) => (e) => setClient((c) => ({ ...c, [key]: e.target.value }));
  return (
    <>
      <div className="ob-field">
        <label className="ob-lbl" htmlFor="ob-cl-name">Client name</label>
        <input
          id="ob-cl-name"
          className="ob-inp"
          type="text"
          placeholder="e.g. Acme Studio"
          value={client.name}
          onChange={set("name")}
          autoFocus
        />
      </div>
      <div className="ob-row-2">
        <div className="ob-field">
          <label className="ob-lbl" htmlFor="ob-cl-email">Client email</label>
          <input
            id="ob-cl-email"
            className="ob-inp"
            type="email"
            placeholder="billing@acme.com"
            value={client.email}
            onChange={set("email")}
          />
        </div>
      </div>
      <div className="ob-field" style={{ marginBottom: 0 }}>
        <label className="ob-lbl" htmlFor="ob-cl-addr">Client billing address</label>
        <textarea
          id="ob-cl-addr"
          className="ob-ta"
          placeholder={"Street address\nCity, postcode\nCountry"}
          value={client.address}
          onChange={set("address")}
        />
      </div>
    </>
  );
}

// Re-export LogoUpload so InvoiceEditor can use it later for the profile settings panel.
export { LogoUpload };

import React, { useRef, useState } from "react";
import { supabase } from "../lib/supabase";

// Matches design tokens in InvoiceEditor.jsx exactly.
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
.auth-root *, .auth-root *::before, .auth-root *::after { box-sizing: border-box; }
.auth-root {
  min-height: 100vh; display: grid; place-items: center; padding: 24px;
  background: ${C.bg}; font-family: 'Manrope', ui-sans-serif, system-ui, sans-serif;
  font-size: 14.5px; line-height: 1.5; -webkit-font-smoothing: antialiased;
  letter-spacing: -0.01em; color: ${C.text};
}
.auth-card {
  width: 100%; max-width: 420px;
  background: ${C.panel}; border-radius: 24px; padding: 40px 44px 36px;
  box-shadow: 0 2px 6px rgba(22,51,0,.05), 0 20px 56px rgba(22,51,0,.10);
  animation: rise .38s cubic-bezier(.2,.7,.3,1) both;
}
@keyframes rise { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:none; } }
.auth-brand { display:flex; align-items:center; gap:10px; margin-bottom:34px; }
.auth-icon  { width:34px; height:34px; background:${C.forest}; border-radius:9px; display:grid; place-items:center; flex:none; }
.auth-name  { font-size:17px; font-weight:800; letter-spacing:-0.025em; }
.auth-h     { font-size:22px; font-weight:800; letter-spacing:-0.025em; margin:0 0 6px; }
.auth-sub   { margin:0 0 28px; color:${C.text2}; font-size:13.5px; font-weight:500; line-height:1.55; }
.auth-lbl   { display:block; font-size:12.5px; font-weight:700; color:${C.text2}; margin-bottom:8px; }
.auth-inp   {
  width:100%; background:${C.panel}; color:${C.text}; border:1.5px solid ${C.borderMid};
  border-radius:12px; padding:12px 14px; font-family:inherit; font-size:15px; font-weight:600;
  transition:border-color .15s, box-shadow .15s; outline:none;
}
.auth-inp::placeholder { color:${C.text3}; font-weight:500; }
.auth-inp:hover  { border-color:${C.text3}; }
.auth-inp:focus  { border-color:${C.forest}; box-shadow:0 0 0 4px ${C.ring}; }
.auth-btn {
  display:flex; align-items:center; justify-content:center; gap:9px;
  width:100%; padding:13px 20px; border-radius:999px; border:0; cursor:pointer;
  font-family:inherit; font-size:15px; font-weight:700; letter-spacing:-0.01em;
  transition:background .15s, transform .08s; white-space:nowrap;
}
.auth-btn:active   { transform:translateY(1px); }
.auth-btn:focus-visible { outline:none; box-shadow:0 0 0 4px ${C.ring}; }
.auth-btn:disabled { opacity:.5; cursor:not-allowed; transform:none; }
.auth-btn.primary  { background:${C.accent}; color:${C.accentText}; }
.auth-btn.primary:hover:not(:disabled) { background:${C.accentHi}; }
.auth-btn.ghost    { background:${C.panel}; color:${C.text}; border:1.5px solid ${C.borderMid}; }
.auth-btn.ghost:hover:not(:disabled)  { background:${C.raised}; border-color:${C.text3}; }
.auth-divider { display:flex; align-items:center; gap:14px; margin:22px 0; color:${C.text3}; font-size:13px; font-weight:600; }
.auth-divider::before, .auth-divider::after { content:""; flex:1; height:1px; background:${C.border}; }
.auth-error { background:${C.errorTint}; color:${C.error}; border-radius:10px; padding:11px 14px; font-size:13px; font-weight:600; margin-bottom:18px; }
.auth-back  { display:inline-flex; align-items:center; gap:6px; background:none; border:0; color:${C.text2}; font-family:inherit; font-weight:700; font-size:14px; cursor:pointer; padding:0; margin-bottom:22px; transition:color .15s; }
.auth-back:hover { color:${C.text}; }
.otp-row    { display:flex; gap:10px; justify-content:center; margin:24px 0; }
.otp-box    {
  width:50px; height:60px; font-size:24px; font-weight:800; text-align:center;
  border:1.5px solid ${C.borderMid}; border-radius:13px; background:${C.panel};
  color:${C.text}; font-family:inherit; letter-spacing:0.02em;
  font-variant-numeric:tabular-nums; transition:border-color .15s, box-shadow .15s, background .15s;
  outline:none;
}
.otp-box:focus { border-color:${C.forest}; box-shadow:0 0 0 4px ${C.ring}; }
.otp-box.filled { border-color:${C.forest}; background:#F0F9E8; }
.auth-resend { text-align:center; margin-top:18px; font-size:13px; color:${C.text2}; font-weight:600; }
.auth-resend button { background:none; border:0; color:${C.forest}; font-family:inherit; font-weight:700; font-size:13px; cursor:pointer; padding:0; margin-left:4px; text-decoration:underline; }
.auth-resend button:hover { color:${C.accentText}; }
.auth-sent-hint { text-align:center; color:${C.text2}; font-size:13.5px; font-weight:500; margin-bottom:4px; }
.auth-sent-email { text-align:center; font-weight:700; margin-bottom:2px; }
.spin { width:18px; height:18px; border-radius:50%; border:2.5px solid rgba(22,51,0,.2); border-top-color:${C.accentText}; animation:sp .7s linear infinite; flex:none; }
@keyframes sp { to { transform:rotate(360deg); } }
`;

// ── 6-box OTP input ──────────────────────────────────────────────────────────
function OTPInput({ value, onChange }) {
  const refs = useRef([]);
  const chars = Array.from({ length: 6 }, (_, i) => value[i] ?? "");

  const update = (i, ch) => {
    const arr = [...chars];
    arr[i] = ch;
    onChange(arr.join(""));
  };

  const handleChange = (i, e) => {
    const digit = e.target.value.replace(/\D/g, "").slice(-1);
    update(i, digit);
    if (digit && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace") {
      if (!chars[i] && i > 0) {
        update(i - 1, "");
        refs.current[i - 1]?.focus();
        e.preventDefault();
      }
    } else if (e.key === "ArrowLeft"  && i > 0) { refs.current[i - 1]?.focus(); e.preventDefault(); }
      else if (e.key === "ArrowRight" && i < 5) { refs.current[i + 1]?.focus(); e.preventDefault(); }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    onChange(pasted);
    refs.current[Math.min(pasted.length, 5)]?.focus();
    e.preventDefault();
  };

  return (
    <div className="otp-row" role="group" aria-label="6-digit verification code">
      {chars.map((ch, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          className={"otp-box" + (ch ? " filled" : "")}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={ch}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          aria-label={`Digit ${i + 1} of 6`}
        />
      ))}
    </div>
  );
}

// Google wordmark SVG (official colours, inline)
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.9-5.9C34.1 6.4 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-9 20-20 0-1.3-.1-2.7-.4-4z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.9 5.1C14.9 16.1 19.1 13 24 13c3 0 5.7 1.1 7.8 2.9l5.9-5.9C34.1 6.4 29.3 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5.1l-6.3-5.3C29.3 35.2 26.8 36 24 36c-5.3 0-9.6-2.9-11.3-7H6.1l-6.9 5.1C6.3 40.2 14.6 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.5-2.5 4.6-4.6 6.1l6.3 5.3C41.4 36.6 44 31 44 24c0-1.3-.1-2.7-.4-4z"/>
    </svg>
  );
}

// Receipt icon (matches InvoiceEditor brand mark)
function BrandIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9FE870" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14,2 14,8 20,8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  );
}

// ── Main component ───────────────────────────────────────────────────────────
export default function AuthScreen() {
  const [step,    setStep]    = useState("email");   // "email" | "otp"
  const [email,   setEmail]   = useState("");
  const [otp,     setOtp]     = useState("");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const clearError = () => setError("");

  // Translate raw Supabase / network errors into actionable messages.
  const friendlyError = (err) => {
    const msg = err?.message ?? String(err);
    if (msg.toLowerCase().includes("fetch") || msg.toLowerCase().includes("network"))
      return "Cannot reach the server. Check your internet connection — or if this is a local dev issue, verify your .env credentials are correct and restart npm run dev.";
    if (msg.toLowerCase().includes("invalid") && msg.toLowerCase().includes("otp"))
      return "That code is incorrect or has expired. Request a new one.";
    if (msg.toLowerCase().includes("email") && msg.toLowerCase().includes("rate"))
      return "Too many attempts. Wait a minute before requesting another code.";
    return msg;
  };

  // ── Email → send OTP ──────────────────────────────────────────────────────
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    clearError();

    const { error: err } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        shouldCreateUser: true,
        // Explicit redirect prevents Supabase from using its dashboard Site URL,
        // which may not include the /Invoicy/ subpath needed for GitHub Pages.
        emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
      },
    });

    if (err) {
      setError(friendlyError(err));
    } else {
      setStep("otp");
      setOtp("");
    }
    setLoading(false);
  };

  // ── OTP → verify ──────────────────────────────────────────────────────────
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const code = otp.trim();
    if (code.length !== 6) { setError("Please enter all 6 digits."); return; }
    setLoading(true);
    clearError();

    const { error: err } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: code,
      type: "email",
    });

    if (err) setError(friendlyError(err));
    // On success, AuthContext.onAuthStateChange fires → app re-renders.
    setLoading(false);
  };

  // ── Resend ────────────────────────────────────────────────────────────────
  const handleResend = async () => {
    clearError();
    const { error: err } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
      },
    });
    if (err) setError(friendlyError(err));
    else setOtp("");
  };

  // ── Google OAuth ──────────────────────────────────────────────────────────
  const handleGoogle = async () => {
    setLoading(true);
    clearError();
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        // BASE_URL is "/Invoicy/" in production (set in vite.config.js base),
        // so this resolves to https://abir12344.github.io/Invoicy/ on GitHub
        // Pages and http://localhost:5173/Invoicy/ in local dev.
        // Must also be listed under Authentication → URL Configuration →
        // Redirect URLs in your Supabase dashboard.
        redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
      },
    });
    if (err) { setError(friendlyError(err)); setLoading(false); }
    // On success Supabase immediately navigates the browser — loading stays
    // true until the redirect happens (expected behaviour).
  };

  return (
    <div className="auth-root">
      <style>{CSS}</style>
      <div className="auth-card">
        {/* Brand */}
        <div className="auth-brand">
          <span className="auth-icon"><BrandIcon /></span>
          <span className="auth-name">Invoices</span>
        </div>

        {step === "email" ? (
          <EmailStep
            email={email}
            setEmail={setEmail}
            loading={loading}
            error={error}
            onSubmit={handleSendOTP}
            onGoogle={handleGoogle}
            clearError={clearError}
          />
        ) : (
          <OTPStep
            email={email}
            otp={otp}
            setOtp={setOtp}
            loading={loading}
            error={error}
            onSubmit={handleVerifyOTP}
            onBack={() => { setStep("email"); setOtp(""); clearError(); }}
            onResend={handleResend}
            clearError={clearError}
          />
        )}
      </div>
    </div>
  );
}

// ── Email step ───────────────────────────────────────────────────────────────
function EmailStep({ email, setEmail, loading, error, onSubmit, onGoogle, clearError }) {
  return (
    <>
      <h1 className="auth-h">Welcome</h1>
      <p className="auth-sub">Sign in or create your account to get started.</p>

      {error && <div className="auth-error" role="alert">{error}</div>}

      {/* Google */}
      <button
        type="button"
        className="auth-btn ghost"
        onClick={onGoogle}
        disabled={loading}
        aria-label="Continue with Google"
      >
        <GoogleIcon />
        Continue with Google
        {loading && <span className="spin" aria-hidden="true" />}
      </button>

      <div className="auth-divider" aria-hidden="true">or</div>

      {/* Email */}
      <form onSubmit={onSubmit} noValidate>
        <label className="auth-lbl" htmlFor="auth-email">Email address</label>
        <input
          id="auth-email"
          className="auth-inp"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => { setEmail(e.target.value); clearError(); }}
          required
          style={{ marginBottom: 18 }}
        />
        <button
          type="submit"
          className="auth-btn primary"
          disabled={loading || !email.trim()}
        >
          Continue with email
          {loading && <span className="spin" aria-hidden="true" />}
        </button>
      </form>

      <p style={{ marginTop: 22, textAlign: "center", fontSize: 12.5, color: C.text3, fontWeight: 500 }}>
        By continuing you agree to our terms of service and privacy policy.
      </p>
    </>
  );
}

// ── OTP step ─────────────────────────────────────────────────────────────────
function OTPStep({ email, otp, setOtp, loading, error, onSubmit, onBack, onResend, clearError }) {
  return (
    <>
      <button className="auth-back" onClick={onBack} type="button">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15,18 9,12 15,6"/></svg>
        Back
      </button>

      <h1 className="auth-h">Check your email</h1>
      <p className="auth-sent-hint">We sent a 6-digit code to</p>
      <p className="auth-sent-email">{email}</p>
      <p className="auth-sub" style={{ marginTop: 6 }}>Enter it below to sign in.</p>

      {error && <div className="auth-error" role="alert">{error}</div>}

      <form onSubmit={onSubmit} noValidate>
        <OTPInput value={otp} onChange={(v) => { setOtp(v); clearError(); }} />

        <button
          type="submit"
          className="auth-btn primary"
          disabled={loading || otp.replace(/\s/g, "").length !== 6}
          style={{ marginTop: 8 }}
        >
          Verify code
          {loading && <span className="spin" aria-hidden="true" />}
        </button>
      </form>

      <p className="auth-resend">
        Didn't get it?
        <button type="button" onClick={onResend}>Resend code</button>
      </p>
    </>
  );
}

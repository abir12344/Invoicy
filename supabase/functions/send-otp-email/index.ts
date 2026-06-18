// Supabase Edge Function — custom OTP email via Resend
//
// Deploy:      supabase functions deploy send-otp-email
// Set secret:  supabase secrets set RESEND_API_KEY=re_xxxxxxxxxxxx
// Wire it up:  Dashboard → Auth → Hooks → "Send Email" hook → this function URL
//
// Supabase calls this function instead of sending its built-in email.
// Payload shape: { user: { email }, email_data: { token, token_hash, redirect_to, email_action_type } }

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const FROM_ADDRESS   = Deno.env.get("FROM_ADDRESS") ?? "Invoices <hello@yourdomain.com>";

serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  let body: { user?: { email?: string }; email_data?: { token?: string; email_action_type?: string } };
  try {
    body = await req.json();
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  const email     = body.user?.email;
  const otp       = body.email_data?.token;
  const eventType = body.email_data?.email_action_type ?? "signup";

  if (!email || !otp) {
    return new Response(JSON.stringify({ error: "Missing email or token" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const isSignup   = eventType === "signup";
  const subject    = isSignup ? "Confirm your email" : "Your sign-in code";
  const actionLine = isSignup
    ? "Enter this code to confirm your email address."
    : "Enter this code to sign in to your account.";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${subject}</title>
  <style>
    body  { margin:0; background:#F5F6F2; font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased; padding:40px 16px 64px; }
    .wrap { max-width:460px; margin:0 auto; }
    .card { background:#fff; border-radius:20px; padding:40px 44px 36px; box-shadow:0 2px 6px rgba(22,51,0,.05),0 20px 48px rgba(22,51,0,.08); }
    .brand{ display:flex; align-items:center; gap:10px; margin-bottom:32px; }
    .icon { width:34px; height:34px; background:#163300; border-radius:9px; display:flex; align-items:center; justify-content:center; flex:none; }
    .name { font-size:17px; font-weight:800; color:#0E2B12; letter-spacing:-0.025em; }
    h1   { margin:0 0 8px; font-size:22px; font-weight:800; color:#0E2B12; letter-spacing:-0.025em; }
    p    { margin:0 0 28px; color:#566457; font-size:14.5px; line-height:1.6; }
    .otpwrap { background:#F5F6F2; border-radius:14px; padding:28px 24px 22px; text-align:center; margin-bottom:28px; }
    .otp { font-size:44px; font-weight:800; letter-spacing:0.18em; color:#163300; font-variant-numeric:tabular-nums; margin-bottom:10px; }
    .exp { font-size:12.5px; color:#8A968B; font-weight:600; }
    .note{ font-size:13px; color:#8A968B; }
    .foot{ margin-top:32px; padding-top:20px; border-top:1px solid #E3E7DD; font-size:12px; color:#8A968B; line-height:1.6; }
    @media (max-width:520px){ .card{ padding:32px 24px 28px; } .otp{ font-size:36px; } }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <div class="brand">
        <div class="icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9FE870" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14,2 14,8 20,8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
        </div>
        <span class="name">Invoices</span>
      </div>

      <h1>${subject}</h1>
      <p>${actionLine}<br/>It expires in <strong>10 minutes</strong>.</p>

      <div class="otpwrap">
        <div class="otp">${otp}</div>
        <div class="exp">Expires in 10 minutes</div>
      </div>

      <p class="note">If you didn't request this, you can safely ignore this email — nothing has changed on your account.</p>

      <div class="foot">
        Sent by <strong>Invoices</strong> · Get paid for the work you've done.<br/>
        This is a transactional email; you cannot unsubscribe from it.
      </div>
    </div>
  </div>
</body>
</html>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: FROM_ADDRESS, to: email, subject, html }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("Resend error:", err);
    return new Response(JSON.stringify({ error: err }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});

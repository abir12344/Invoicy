import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL ?? "";
const key = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

// Detect placeholder values that were never replaced.
const isPlaceholder = (v) =>
  !v ||
  v.includes("xxxxxxxxxxxxxxxxxxxx") ||
  v.endsWith("...");

export const isConfigured = !isPlaceholder(url) && !isPlaceholder(key);

// Safe dev log — shows enough to debug without leaking secrets.
if (import.meta.env.DEV) {
  console.group("[Invoices] Supabase config");
  console.log("URL  :", url  ? url.slice(0, 32) + "…"  : "❌ MISSING");
  console.log("Key  :", key  ? key.slice(0, 20) + "… (" + key.length + " chars)" : "❌ MISSING");
  console.log("Ready:", isConfigured);
  console.groupEnd();
}

// Only create the real client when credentials look valid.
// The rest of the app guards against !isConfigured before calling anything.
export const supabase = isConfigured
  ? createClient(url, key, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        storage: typeof window !== "undefined" ? window.localStorage : undefined,
      },
    })
  : null;

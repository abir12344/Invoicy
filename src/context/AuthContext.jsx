import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase, isConfigured } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (uid) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", uid)
      .single();
    if (!error && data) setProfile(data);
  }, []);

  useEffect(() => {
    if (!isConfigured || !supabase) { setLoading(false); return; }

    // onAuthStateChange fires INITIAL_SESSION immediately on subscription,
    // so we don't need a separate getSession() call. Using a single source
    // of truth avoids the race where an early SIGNED_OUT event beats the
    // getSession() promise resolution and shows the auth screen incorrectly.
    let didInit = false;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        fetchProfile(u.id).finally(() => {
          if (!didInit) { didInit = true; setLoading(false); }
        });
      } else {
        setProfile(null);
        if (!didInit) { didInit = true; setLoading(false); }
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  // Call this after updating profile rows so the UI re-derives SENDER etc.
  const refreshProfile = useCallback(async () => {
    if (user) await fetchProfile(user.id);
  }, [user, fetchProfile]);

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

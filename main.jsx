import React from "react";
import { createRoot } from "react-dom/client";
import { isConfigured } from "./src/lib/supabase.js";
import SetupScreen from "./src/components/SetupScreen.jsx";
import { AuthProvider, useAuth } from "./src/context/AuthContext.jsx";
import AuthScreen from "./src/components/AuthScreen.jsx";
import Onboarding from "./src/components/Onboarding.jsx";
import InvoiceEditor from "./InvoiceEditor.jsx";

function AppRouter() {
  const { user, profile, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user)   return <AuthScreen />;
  if (!profile?.onboarding_complete) return <Onboarding />;
  return <InvoiceEditor />;
}

function LoadingScreen() {
  return (
    <div style={{
      minHeight: "100vh", display: "grid", placeItems: "center",
      background: "#F5F6F2", fontFamily: "'Manrope', ui-sans-serif, system-ui, sans-serif",
    }}>
      <div
        role="status"
        aria-label="Loading…"
        style={{
          width: 36, height: 36, borderRadius: "50%",
          border: "3px solid #E3E7DD", borderTopColor: "#163300",
          animation: "spin .8s linear infinite",
        }}
      />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// Render SetupScreen before creating the AuthProvider so we never call
// supabase.auth.* with a null client.
function Root() {
  if (!isConfigured) return <SetupScreen />;
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);

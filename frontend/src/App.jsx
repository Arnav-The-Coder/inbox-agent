import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import { useState, useEffect } from "react";
import Privacy from "./pages/Privacy";

export default function App() {
  const [email, setEmail] = useState(localStorage.getItem("userEmail") || null);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={email ? <Navigate to="/dashboard" /> : <Landing />}
        />
        <Route
          path="/dashboard"
          element={
            email ? (
              <Dashboard email={email} setEmail={setEmail} />
            ) : (
              <Navigate to="/" />
            )
          }
        />
        <Route
          path="/auth/success"
          element={<AuthSuccess setEmail={setEmail} />}
        />
        <Route path="/privacy" element={<Privacy />} />
      </Routes>
    </BrowserRouter>
  );
}

// This page handles the redirect from Google OAuth.
// It reads the email from the URL, saves it, and redirects to dashboard.
function AuthSuccess({ setEmail }) {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get("email");
    if (email) {
      localStorage.setItem("userEmail", email);
      setEmail(email);
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 100);
    } else {
      window.location.href = "/";
    }
  }, []);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
      }}
    >
      <p style={{ color: "var(--text-secondary)" }}>Signing you in...</p>
    </div>
  );
}

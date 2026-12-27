import React, { useEffect, useState } from "react";
import { Toaster } from "sonner";
import HomePage from "./pages/HomePage";
import Dashboard from "./pages/Dashboard";
import "./App.css";

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [view, setView] = useState(() =>
    localStorage.getItem("token") ? "dashboard" : "home"
  );

  useEffect(() => {
    if (token && !user) {
      setView("dashboard");
    }
  }, [token, user]);

  useEffect(() => {
    const handleUnauthorized = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setToken("");
      setUser(null);
      setView("home");
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  const handleLoginSuccess = ({ user: loggedInUser, token: jwtToken }) => {
    if (jwtToken) {
      setToken(jwtToken);
      localStorage.setItem("token", jwtToken);
    }
    if (loggedInUser) {
      setUser(loggedInUser);
      localStorage.setItem("user", JSON.stringify(loggedInUser));
    }
    setView("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setView("home");
  };

  return (
    <>
      <Toaster richColors position="top-right" />
      {view === "dashboard" ? (
        <Dashboard
          user={user}
          token={token}
          onLogout={handleLogout}
        />
      ) : (
        <HomePage
          onLoginSuccess={handleLoginSuccess}
          onNavigateToDashboard={() => setView("dashboard")}
        />
      )}
    </>
  );
}
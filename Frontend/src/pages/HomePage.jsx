import React, { useState } from "react";
import { LogIn, UserPlus, Sparkles } from "lucide-react";
import { Card, CardContent } from "../Projcomponents/components/ui/card";
import Login from "../Projcomponents/Login";
import Register from "../Projcomponents/Register.jsx";

export default function HomePage({ onLoginSuccess,onAuthSuccess, initialView = "choice" }) {
  console.log(initialView);
  
  const [activeView, setActiveView] = useState(initialView); // "choice" | "login" | "signup"

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#6d5287] via-[#5a4173] to-[#3f2b54] px-4 py-12 text-[#f6f1fa] selection:bg-[#d8c7eb] selection:text-[#3f2b54]">
      <div className="w-full max-w-4xl space-y-9">
        {/* Header */}
        <header className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-[#efe8f7] shadow-xs backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#d8c7eb] animate-pulse" />
            <span>WebRTC Peer-to-Peer Transfer</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white drop-shadow-xs">
            Transfer your files within a blink
          </h1>

          <p className="text-sm sm:text-base font-normal text-[#e5dcf0]/90 transition-opacity duration-500">
            Direct, encrypted browser-to-browser sharing
          </p>
        </header>

        {/* Dual Action Cards */}
        {activeView === "choice" && (
          <section
            aria-label="Account options"
            className="grid grid-cols-1 md:grid-cols-2 gap-7 max-w-3xl mx-auto"
          >
            {/* Login Card */}
            <Card
              onClick={() => setActiveView("login")}
              className="group min-h-48 cursor-pointer rounded-2xl border border-white/50 bg-[#faf6ef]/95 p-8 shadow-lg shadow-[#271836]/25 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:bg-[#fffdf9] hover:shadow-xl hover:shadow-[#271836]/35 flex items-center justify-center"
            >
              <CardContent className="p-0 flex flex-col items-center justify-center gap-4 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e1e8e0] text-[#6d8271] shadow-2xs transition-all duration-300 group-hover:scale-110 group-hover:bg-[#d4dfd2]">
                  <LogIn className="h-6 w-6" />
                </div>
                <span className="text-base sm:text-lg font-semibold uppercase tracking-[0.14em] text-[#563e6e] transition-all duration-300 group-hover:tracking-[0.18em]">
                  Login
                </span>
              </CardContent>
            </Card>

            {/* Register Card */}
            <Card
              onClick={() => setActiveView("signup")}
              className="group min-h-48 cursor-pointer rounded-2xl border border-white/50 bg-[#faf6ef]/95 p-8 shadow-lg shadow-[#271836]/25 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:bg-[#fffdf9] hover:shadow-xl hover:shadow-[#271836]/35 flex items-center justify-center"
            >
              <CardContent className="p-0 flex flex-col items-center justify-center gap-4 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e1e8e0] text-[#6d8271] shadow-2xs transition-all duration-300 group-hover:scale-110 group-hover:bg-[#d4dfd2]">
                  <UserPlus className="h-6 w-6" />
                </div>
                <span className="text-base sm:text-lg font-semibold uppercase tracking-[0.14em] text-[#563e6e] transition-all duration-300 group-hover:tracking-[0.18em]">
                  Register
                </span>
              </CardContent>
            </Card>
          </section>
        )}
        {console.log(activeView)}
        {/* Login View */}
        {activeView === "login" && (
          <Login
            onLoginSuccess={onLoginSuccess}
            onSuccess={onAuthSuccess}
            onSwitchToSignUp={() => setActiveView("signup")}
            onBack={() => setActiveView("choice")}
          />
        )}

        {/* Register View */}
        {activeView === "signup" && (
            <Register
                onSuccess={onAuthSuccess}
                onSwitchToLogin={() => setActiveView("login")}
                onBack={() => setActiveView("choice")}
            />
)}
      </div>
    </div>
  );
}
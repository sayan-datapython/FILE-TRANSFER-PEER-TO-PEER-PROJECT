import React, { useState } from "react";
import axios from "axios";
import { Lock, Mail, Eye, EyeOff, LogIn, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./components/ui/card";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

function Login({ onLoginSuccess, onSwitchToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Please enter both your email and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiClient.post("/api/login", {
        email: email.trim(),
        password,
      });

      const { token, user, message } = response.data || {};

      if (token) {
        localStorage.setItem("token", token);
        apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      }

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      toast.success(message || "Logged in successfully!");

      if (onLoginSuccess) {
        onLoginSuccess({ user, token });
      }
    } catch (error) {
      const errMessage =
        error.response?.data?.message ||
        error.message ||
        "Unable to sign in. Please check your credentials.";
      toast.error(errMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#6d5287] via-[#5a4173] to-[#3f2b54] flex items-center justify-center px-4 py-10 text-[#4f3a66]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2 text-[#f6f1fa]">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-[#e5dcf0]">
            <Sparkles className="h-3.5 w-3.5 text-[#d8c7eb]" />
            <span>Luma P2P File Transfer</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Login to your account
          </h1>
          <p className="text-sm text-[#e5dcf0]">
            Connect directly with peers and manage your transfer plan.
          </p>
        </div>

        <Card className="rounded-2xl border border-white/50 bg-[#faf6ef]/95 text-[#4f3a66] shadow-2xl shadow-[#271836]/35">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-semibold text-[#4f3a66]">
              Welcome back
            </CardTitle>
            <CardDescription className="text-sm text-[#6e6459]">
              Enter your registered email and password to continue.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="login-email"
                  className="text-xs font-semibold uppercase tracking-wider text-[#6e6459]"
                >
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c7267]" />
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="h-11 rounded-xl border-[#dfd7c8] bg-white pl-10 text-sm text-[#3d342b] placeholder:text-[#8a7f72] focus-visible:ring-[#63497a]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="login-password"
                  className="text-xs font-semibold uppercase tracking-wider text-[#6e6459]"
                >
                  Password
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c7267]" />
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="h-11 rounded-xl border-[#dfd7c8] bg-white pl-10 pr-10 text-sm text-[#3d342b] placeholder:text-[#8a7f72] focus-visible:ring-[#63497a]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#7c7267] hover:bg-[#f3ede2] hover:text-[#4f3a66]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 h-11 w-full rounded-xl bg-[#63497a] hover:bg-[#503966] text-white font-medium gap-2 shadow-sm"
              >
                <LogIn className="h-4 w-4" />
                {isSubmitting ? "Loging in..." : "Log In"}
              </Button>
            </form>

            {onSwitchToRegister && (
              <div className="mt-5 border-t border-[#e6dfd2] pt-4 text-center text-xs text-[#6e6459]">
                Don&apos;t have an account yet?{" "}
                <button
                  type="button"
                  onClick={onSwitchToRegister}
                  className="font-semibold text-[#63497a] hover:underline"
                >
                  Create an account
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Login
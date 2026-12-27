import React, { useState } from "react";
import { UserPlus, ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../Projcomponents/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../Projcomponents/components/ui/card";
import { Input } from "../Projcomponents/components/ui/input";
import { Label } from "../Projcomponents/components/ui/label";

function Register({ onSuccess, onSwitchToLogin, onBack }) {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.username.trim() || !formData.email.trim() || !formData.password) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data.message || "Could not create account.");
        return;
      }

      toast.success("Account created! Welcome aboard.");
      if (onSuccess) {
        onSuccess(data.user || { username: formData.username.trim(), email: formData.email.trim() });
      }
    } catch (err) {
      toast.error(err.message || "Network error while registering.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <Card className="rounded-2xl border border-white/50 bg-[#faf6ef]/95 text-[#4f3a66] shadow-xl shadow-[#271836]/30">
        <CardHeader className="space-y-3 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e1e8e0] text-[#6d8271]">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-xl font-semibold text-[#4f3a66]">
                  Create Account
                </CardTitle>
                <CardDescription className="text-xs text-[#6e6459]">
                  Join to start direct peer transfers
                </CardDescription>
              </div>
            </div>

            {onBack && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onBack}
                className="text-[#5a4173] hover:bg-[#efe8dc] hover:text-[#3f2b54] gap-1"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            )}
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="register-username" className="text-sm font-medium text-[#4f3a66]">
                Username
              </Label>
              <Input
                id="register-username"
                name="username"
                type="text"
                placeholder="Enter your username"
                value={formData.username}
                onChange={handleChange}
                required
                className="h-11 rounded-lg border-[#dfd7c8] bg-white text-[#3d342b] placeholder:text-[#9c9184] focus-visible:ring-[#63497a]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="register-email" className="text-sm font-medium text-[#4f3a66]">
                Email
              </Label>
              <Input
                id="register-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                className="h-11 rounded-lg border-[#dfd7c8] bg-white text-[#3d342b] placeholder:text-[#9c9184] focus-visible:ring-[#63497a]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="register-password" className="text-sm font-medium text-[#4f3a66]">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="register-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password (min. 6 chars)"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="h-11 rounded-lg border-[#dfd7c8] bg-white pr-10 text-[#3d342b] placeholder:text-[#9c9184] focus-visible:ring-[#63497a]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#786c5f] hover:text-[#4f3a66]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="register-confirm" className="text-sm font-medium text-[#4f3a66]">
                Confirm Password
              </Label>
              <Input
                id="register-confirm"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className="h-11 rounded-lg border-[#dfd7c8] bg-white text-[#3d342b] placeholder:text-[#9c9184] focus-visible:ring-[#63497a]"
              />
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-3 pt-4">
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-lg bg-[#63497a] hover:bg-[#503966] text-white font-medium"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Register"
              )}
            </Button>

            {onSwitchToLogin && (
              <p className="text-center text-xs text-[#6e6459]">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  className="font-semibold text-[#63497a] underline-offset-4 hover:underline"
                >
                  Log in
                </button>
              </p>
            )}
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default Register
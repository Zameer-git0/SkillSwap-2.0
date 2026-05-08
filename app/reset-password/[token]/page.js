"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Lock, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

export default function ResetPasswordPage() {
  const params = useParams();
  const router = useRouter();
  
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Password strength checks
  const hasLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  const strengthScore = [hasLength, hasNumber, hasSpecial].filter(Boolean).length;

  const getStrengthColor = () => {
    if (strengthScore === 0) return "bg-slate-200";
    if (strengthScore === 1) return "bg-red-400";
    if (strengthScore === 2) return "bg-amber-400";
    return "bg-emerald-500";
  };

  const getStrengthText = () => {
    if (strengthScore === 0) return "";
    if (strengthScore === 1) return "Weak";
    if (strengthScore === 2) return "Good";
    return "Strong";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasLength || !hasNumber || !hasSpecial) {
      setError("Please choose a stronger password");
      return;
    }
    if (!passwordsMatch) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: params.token, password }),
      });

      if (res.ok) {
        setSuccess(true);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to reset password");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <AuthLayout>
        <div className="animate-in fade-in zoom-in-95 duration-500">
          <EmptyState
            icon={<CheckCircle2 className="w-10 h-10 text-emerald-500" />}
            title="Password reset successful"
            description="Your password has been successfully updated. You can now log in with your new password."
            actionLabel="Return to login"
            actionHref="/login"
          />
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Create new password</h2>
        <p className="text-slate-500">Enter a new secure password for your account.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Input
            label="New Password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a new password"
            icon={<Lock size={20} />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            autoFocus
            required
            disabled={isLoading}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
                className="p-1 hover:text-slate-600 focus:outline-none disabled:opacity-50"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />
          
          {/* Password Strength Meter */}
          {password && (
            <div className="mt-3 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="flex gap-1 mb-1.5 h-1.5">
                <div className={`flex-1 rounded-full transition-colors duration-300 ${password ? getStrengthColor() : "bg-slate-200"}`}></div>
                <div className={`flex-1 rounded-full transition-colors duration-300 ${strengthScore >= 2 ? getStrengthColor() : "bg-slate-200"}`}></div>
                <div className={`flex-1 rounded-full transition-colors duration-300 ${strengthScore >= 3 ? getStrengthColor() : "bg-slate-200"}`}></div>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className={`font-medium ${
                  strengthScore === 1 ? "text-red-500" :
                  strengthScore === 2 ? "text-amber-500" :
                  strengthScore === 3 ? "text-emerald-500" : "text-slate-400"
                }`}>
                  {getStrengthText()}
                </span>
                <span className="text-slate-400">
                  8+ chars, number, symbol
                </span>
              </div>
            </div>
          )}
        </div>

        <Input
          label="Confirm New Password"
          type={showPassword ? "text" : "password"}
          placeholder="Confirm your new password"
          icon={<Lock size={20} />}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
          required
          disabled={isLoading}
          success={passwordsMatch}
          rightElement={
            passwordsMatch ? <CheckCircle2 size={18} className="text-emerald-500" /> : null
          }
        />

        {error && (
          <div className="p-3 bg-red-50 text-red-600 text-sm font-medium rounded-xl border border-red-100">
            {error}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={isLoading}
          disabled={isLoading || (password && strengthScore < 3)}
        >
          {isLoading ? "Resetting password..." : "Reset password"}
        </Button>
      </form>
    </AuthLayout>
  );
}

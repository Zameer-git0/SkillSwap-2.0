"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { User, Mail, Lock, Eye, EyeOff, CheckCircle2, ShieldCheck } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const isFormDisabled = isLoading || isGoogleLoading || success;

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
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (res.ok) {
        setSuccess(true);
      } else {
        const data = await res.json();
        setError(data.error || "An error occurred");
      }
    } catch (err) {
      setError("Failed to connect to the server");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setIsGoogleLoading(true);
    signIn("google", { callbackUrl: "/dashboard" });
  };

  if (success) {
    return (
      <AuthLayout>
        <div className="animate-in fade-in zoom-in-95 duration-500">
          <EmptyState
            icon={<ShieldCheck className="w-10 h-10 text-emerald-500" />}
            title="Check your email"
            description="We've sent a verification link to your email address. Please verify your account before logging in."
            actionLabel="Go to Login"
            actionHref="/login"
          />
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Create an account</h2>
        <p className="text-slate-500">Join our community of learners and experts</p>
      </div>

      <button
        type="button"
        disabled={isFormDisabled}
        onClick={handleGoogleSignIn}
        className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-slate-200 rounded-2xl text-slate-700 font-medium hover:bg-slate-50 hover:border-slate-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-6"
      >
        {isGoogleLoading ? (
          <svg className="animate-spin h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        ) : (
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
        )}
        Sign up with Google
      </button>

      <div className="relative flex items-center py-2 mb-6">
        <div className="flex-grow border-t border-slate-200"></div>
        <span className="flex-shrink-0 mx-4 text-slate-400 text-sm">Or sign up with email</span>
        <div className="flex-grow border-t border-slate-200"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          type="text"
          placeholder="John Doe"
          icon={<User size={20} />}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
          required
          disabled={isFormDisabled}
        />

        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          icon={<Mail size={20} />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
          disabled={isFormDisabled}
        />

        <div>
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a password"
            icon={<Lock size={20} />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
            disabled={isFormDisabled}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isFormDisabled}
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
                  Must contain 8+ chars, a number, and a symbol
                </span>
              </div>
            </div>
          )}
        </div>

        <Input
          label="Confirm Password"
          type={showPassword ? "text" : "password"}
          placeholder="Confirm your password"
          icon={<Lock size={20} />}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
          required
          disabled={isFormDisabled}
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

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={isLoading}
            disabled={isFormDisabled || (password && strengthScore < 3)}
          >
            {isLoading ? "Creating account..." : "Create account"}
          </Button>
        </div>
      </form>

      <div className="mt-8 text-center">
        <p className="text-slate-600 text-sm">
          Already have an account?{" "}
          <Link 
            href={isFormDisabled ? "#" : "/login"} 
            className={`font-semibold text-blue-600 hover:text-blue-700 ${isFormDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

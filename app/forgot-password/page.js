"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, KeyRound } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Assuming a generic endpoint for now, user said "Keep existing forgot password logic"
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setSuccess(true);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to send reset link");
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
            icon={<KeyRound className="w-10 h-10 text-blue-500" />}
            title="Check your email"
            description={`We've sent a password reset link to ${email}. Please check your inbox and spam folder.`}
            actionLabel="Return to login"
            actionHref="/login"
          />
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="mb-6">
        <Link 
          href="/login" 
          className={`inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors ${isLoading ? "opacity-50 pointer-events-none" : ""}`}
        >
          <ArrowLeft size={16} className="mr-2" />
          Back to login
        </Link>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Reset password</h2>
        <p className="text-slate-500">Lost your key to knowledge? Let&apos;s get you back in.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          icon={<Mail size={20} />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus
          required
          disabled={isLoading}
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
          disabled={isLoading}
        >
          {isLoading ? "Sending link..." : "Send reset link"}
        </Button>
      </form>
    </AuthLayout>
  );
}

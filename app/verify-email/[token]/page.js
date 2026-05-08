"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";

export default function VerifyEmailPage() {
  const params = useParams();
  const router = useRouter();
  
  const [status, setStatus] = useState("loading"); // loading, success, error
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const res = await fetch(`/api/auth/verify-email`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: params.token }),
        });

        if (res.ok) {
          setStatus("success");
        } else {
          const data = await res.json();
          setErrorMsg(data.error || "Failed to verify email");
          setStatus("error");
        }
      } catch (err) {
        setErrorMsg("An unexpected error occurred");
        setStatus("error");
      }
    };

    if (params.token) {
      verifyEmail();
    }
  }, [params.token]);

  // Handle auto-redirect on success
  useEffect(() => {
    let timeout;
    if (status === "success") {
      timeout = setTimeout(() => {
        router.push("/login");
      }, 3000);
    }
    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [status, router]);

  return (
    <AuthLayout>
      <div className="flex flex-col items-center justify-center py-8 animate-in fade-in zoom-in-95 duration-500">
        
        {status === "loading" && (
          <div className="text-center">
            <svg className="animate-spin h-10 w-10 text-blue-500 mx-auto mb-6" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Verifying your email...</h2>
            <p className="text-slate-500">Please wait a moment while we confirm your address.</p>
          </div>
        )}

        {status === "success" && (
          <EmptyState
            icon={<CheckCircle2 className="w-12 h-12 text-emerald-500" />}
            title="Email verified!"
            description="Your email address has been successfully verified. You will be redirected to the login page momentarily."
            actionLabel="Continue to SkillSwap"
            actionHref="/login"
            className="border-none shadow-none bg-transparent p-0"
          />
        )}

        {status === "error" && (
          <div className="text-center w-full">
            <EmptyState
              icon={<XCircle className="w-12 h-12 text-red-500" />}
              title="Verification failed"
              description={errorMsg || "Invalid or expired token. Please request a new verification link."}
              className="border-none shadow-none bg-transparent p-0 mb-6"
            />
            <Button
              variant="outline"
              onClick={() => router.push("/login")} // Or a resend logic if you prefer
              fullWidth
            >
              Resend verification
            </Button>
          </div>
        )}

      </div>
    </AuthLayout>
  );
}

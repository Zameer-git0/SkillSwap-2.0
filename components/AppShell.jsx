"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Sidebar from "./layout/Sidebar";
import TopNavbar from "./layout/TopNavbar";
import BottomNav from "./layout/BottomNav";
import { cache } from "@/lib/cache";
import { ToastProvider } from "./ui/Toast";

// List of routes that should use the full-screen auth layout
const AUTH_ROUTES = ["/login", "/signup", "/forgot-password", "/reset-password", "/verify-email", "/onboarding", "/"];

// List of routes that require a completed profile
const GATED_ROUTES = [
  "/dashboard", 
  "/discover", 
  "/requests-sent", 
  "/requests-received", 
  "/matches", 
  "/chat", 
  "/session", 
  "/ongoing"
];

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { status } = useSession();
  const [isCheckingProfile, setIsCheckingProfile] = useState(false);

  // Exact-match auth routes so "/" never accidentally matches "/dashboard", etc.
  const isAuthRoute = AUTH_ROUTES.includes(pathname) ||
    pathname.startsWith("/reset-password/") ||
    pathname.startsWith("/verify-email/");

  // Prefix-match gated routes (safe because none start with "/")
  const isGatedRoute = GATED_ROUTES.some(route => pathname === route || pathname.startsWith(route + "/"));

  useEffect(() => {
    // Profile Completion Gate Logic
    if (status === "authenticated" && isGatedRoute) {
      const checkProfile = async () => {
        if (!cache.profile) {
          setIsCheckingProfile(true);
          try {
            const res = await fetch("/api/users/profile");
            if (res.ok) {
              const data = await res.json();
              cache.profile = data;
            }
          } catch (err) {
            console.error("Failed to check profile", err);
          } finally {
            setIsCheckingProfile(false);
          }
        }

        // Validate Profile Completeness
        if (cache.profile) {
          const hasBio = !!cache.profile.bio;
          const hasOffered = cache.profile.skillsOffered && cache.profile.skillsOffered.length > 0;
          const hasWanted = cache.profile.skillsWanted && cache.profile.skillsWanted.length > 0;
          
          if (!hasBio || !hasOffered || !hasWanted) {
            router.push("/onboarding");
          }
        }
      };

      checkProfile();
    }
  }, [status, pathname, isGatedRoute, router]);

  // If it's an auth route, return the raw children without shell constraints
  if (isAuthRoute) {
    return <div className="min-h-screen bg-slate-50 flex flex-col">{children}</div>;
  }

  // Unified Product Experience Layout
  return (
    <ToastProvider>
      <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
        {/* Desktop Sidebar */}
        <Sidebar />

        {/* Main Container */}
        <div className="flex-1 flex flex-col min-h-screen lg:pl-64 w-full transition-all duration-200">
          <TopNavbar />
          
          {/* Main Content Area */}
          <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 transition-all duration-200">
            {isCheckingProfile ? (
              <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                <div className="w-12 h-12 bg-slate-200 rounded-full mb-4"></div>
                <div className="text-slate-400 font-medium tracking-wide uppercase text-xs">Loading...</div>
              </div>
            ) : (
              children
            )}
          </main>
        </div>

        {/* Mobile Bottom Navigation */}
        <BottomNav />
      </div>
    </ToastProvider>
  );
}

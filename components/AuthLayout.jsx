"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, Code, Palette, BookOpen } from "lucide-react";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 overflow-hidden">
      {/* Left Panel: Branding & Social Proof (Hidden on Mobile) */}
      <div className="hidden md:flex flex-1 relative bg-gradient-to-br from-blue-600 to-purple-700 text-white p-12 overflow-hidden flex-col justify-between">
        {/* Background Accents */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full bg-white/10 blur-3xl opacity-50 mix-blend-overlay"></div>
          <div className="absolute bottom-[10%] right-[10%] w-[50%] h-[50%] rounded-full bg-blue-300/20 blur-3xl mix-blend-overlay"></div>
        </div>

        {/* Header */}
        <div className="relative z-10">
          <Link href="/" className="inline-block">
            <span className="text-3xl font-extrabold tracking-tight">SkillSwap</span>
          </Link>
        </div>

        {/* Center Content: Headline & Floating Cards */}
        <div className="relative z-10 max-w-lg mt-12 mb-12">
          <h1 className="text-4xl lg:text-5xl font-extrabold leading-tight mb-6">
            Learn from people who know. <br />
            <span className="text-blue-200">Teach what you love.</span>
          </h1>
          <p className="text-lg text-blue-100 mb-12">
            Join thousands of passionate learners and experts exchanging knowledge for free. No money, just pure skill swapping.
          </p>

          {/* Floating Skill Cards */}
          <div className="relative h-64">
            <div className="absolute top-0 left-0 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100 fill-mode-both">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl shadow-xl flex items-center gap-4">
                <div className="bg-emerald-500/20 p-3 rounded-xl text-emerald-300">
                  <Code size={24} />
                </div>
                <div>
                  <p className="font-semibold text-white">Frontend Dev</p>
                  <p className="text-sm text-blue-200">Teaching React & Next.js</p>
                </div>
              </div>
            </div>

            <div className="absolute top-24 left-16 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300 fill-mode-both">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl shadow-xl flex items-center gap-4">
                <div className="bg-purple-500/20 p-3 rounded-xl text-purple-300">
                  <Palette size={24} />
                </div>
                <div>
                  <p className="font-semibold text-white">UI/UX Design</p>
                  <p className="text-sm text-blue-200">Learning Figma prototyping</p>
                </div>
              </div>
            </div>

            <div className="absolute top-12 right-0 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-500 fill-mode-both">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl shadow-xl flex items-center gap-4">
                <div className="bg-blue-500/20 p-3 rounded-xl text-blue-300">
                  <BookOpen size={24} />
                </div>
                <div>
                  <p className="font-semibold text-white">Spanish</p>
                  <p className="text-sm text-blue-200">Conversational practice</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Social Proof */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex -space-x-3">
            <img className="w-10 h-10 rounded-full border-2 border-purple-700 shadow-sm" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" alt="User" />
            <img className="w-10 h-10 rounded-full border-2 border-purple-700 shadow-sm" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah" alt="User" />
            <img className="w-10 h-10 rounded-full border-2 border-purple-700 shadow-sm" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Mike" alt="User" />
            <div className="w-10 h-10 rounded-full border-2 border-purple-700 shadow-sm bg-white text-purple-700 flex items-center justify-center text-xs font-bold">
              +1k
            </div>
          </div>
          <div className="text-sm text-blue-100 font-medium">
            <div className="flex text-amber-400 mb-0.5">
              <Sparkles size={14} className="mr-1" />
              <Sparkles size={14} className="mr-1" />
              <Sparkles size={14} className="mr-1" />
              <Sparkles size={14} className="mr-1" />
              <Sparkles size={14} />
            </div>
            Rated 4.9/5 by our community
          </div>
        </div>
      </div>

      {/* Right Panel: Form Container */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 md:p-16 lg:p-24 relative">
        {/* Mobile Logo */}
        <div className="absolute top-6 left-6 md:hidden">
          <Link href="/">
            <span className="text-2xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              SkillSwap
            </span>
          </Link>
        </div>

        <div className="w-full max-w-md bg-white rounded-3xl shadow-soft border border-slate-100 p-8 sm:p-10 animate-in fade-in zoom-in-95 duration-500">
          {children}
        </div>
      </div>
    </div>
  );
}

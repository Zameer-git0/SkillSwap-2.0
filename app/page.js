"use client";

import React from "react";
import Link from "next/link";

// ── COMPONENTS ────────────────────────────────────────────────────────

const LandingNavbar = () => (
  <nav className="sticky top-0 z-[100] bg-white/85 backdrop-blur-md border-b border-slate-200 h-20 flex items-center">
    <div className="container mx-auto px-[5%] flex justify-between items-center max-w-[1200px]">
      <div className="text-[28px] font-extrabold text-[#3b82f6]">SkillSwap</div>

      <div className="hidden md:flex gap-[35px] items-center">
        <Link href="#" className="font-medium text-[#475569] hover:text-[#3b82f6] transition-colors">Home</Link>
        <Link href="#how" className="font-medium text-[#475569] hover:text-[#3b82f6] transition-colors">How It Works</Link>
        <Link href="#skills" className="font-medium text-[#475569] hover:text-[#3b82f6] transition-colors">Skills</Link>
        <Link href="#stories" className="font-medium text-[#475569] hover:text-[#3b82f6] transition-colors">Stories</Link>
      </div>

      <div className="hidden md:flex gap-[14px] items-center">
        <Link href="/login" className="px-6 py-3.5 border border-[#cbd5e1] rounded-2xl font-semibold hover:-translate-y-0.5 transition-transform">Login</Link>
        <Link href="/signup" className="px-6 py-3.5 bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] text-white rounded-2xl font-semibold hover:-translate-y-0.5 transition-transform shadow-lg shadow-blue-500/20">Get Started</Link>
      </div>

      <div className="md:hidden text-[28px] cursor-pointer">☰</div>
    </div>
  </nav>
);

const HeroSection = () => (
  <section className="min-h-[90vh] flex items-center py-24">
    <div className="container mx-auto px-[5%] max-w-[1200px] grid md:grid-cols-2 gap-[60px] items-center">
      <div className="hero-text">
        <h1 className="text-[clamp(42px,6vw,76px)] leading-[1.05] mb-[25px] font-extrabold text-[#0f172a]">
          Learn Anything. <br />
          <span className="bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] bg-clip-text text-transparent">Teach Everything.</span>
        </h1>
        <p className="text-[20px] text-[#475569] leading-[1.7] mb-[35px] max-w-[550px]">
          Connect with people who teach what you want, and learn from those who need your skills.
        </p>
        <div className="flex gap-4 mb-[50px] flex-wrap">
          <Link href="/signup" className="px-6 py-3.5 bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] text-white rounded-2xl font-semibold hover:-translate-y-0.5 transition-transform shadow-lg shadow-blue-500/20">Start Swapping</Link>
          <button className="px-6 py-3.5 border border-[#cbd5e1] rounded-2xl font-semibold hover:-translate-y-0.5 transition-transform">Watch Demo</button>
        </div>
        <div className="flex gap-[40px] flex-wrap">
          <div className="stat">
            <h3 className="text-[28px] text-[#3b82f6] font-bold">10K+</h3>
            <p className="mt-1 text-sm text-[#475569]">Users</p>
          </div>
          <div className="stat">
            <h3 className="text-[28px] text-[#3b82f6] font-bold">150+</h3>
            <p className="mt-1 text-sm text-[#475569]">Skills</p>
          </div>
          <div className="stat">
            <h3 className="text-[28px] text-[#3b82f6] font-bold">50+</h3>
            <p className="mt-1 text-sm text-[#475569]">Countries</p>
          </div>
        </div>
      </div>

      <div className="mockup relative h-[600px] hidden md:block">
        {/* Card 1 */}
        <div className="absolute w-[260px] p-[25px] bg-white rounded-[24px] shadow-[0_20px_40px_rgba(0,0,0,0.08)] animate-float left-[40px] top-5">
          <div className="w-[60px] h-[60px] rounded-full bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] mb-4" />
          <h3 className="font-bold text-lg">Ali</h3>
          <p className="text-slate-600">Offers: Python</p>
          <span className="inline-block bg-[#eff6ff] text-[#3b82f6] px-3 py-2 rounded-xl mt-3 text-sm font-medium">Wants UI/UX</span>
        </div>
        {/* Card 2 */}
        <div className="absolute w-[260px] p-[25px] bg-white rounded-[24px] shadow-[0_20px_40px_rgba(0,0,0,0.08)] animate-float right-0 top-[120px] [animation-delay:1s]">
          <div className="w-[60px] h-[60px] rounded-full bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] mb-4" />
          <h3 className="font-bold text-lg">Sarah</h3>
          <p className="text-slate-600">Offers: Figma</p>
          <span className="inline-block bg-[#eff6ff] text-[#3b82f6] px-3 py-2 rounded-xl mt-3 text-sm font-medium">Wants Marketing</span>
        </div>
        {/* Card 3 */}
        <div className="absolute w-[260px] p-[25px] bg-white rounded-[24px] shadow-[0_20px_40px_rgba(0,0,0,0.08)] animate-float left-[140px] bottom-[50px] [animation-delay:2s]">
          <div className="w-[60px] h-[60px] rounded-full bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] mb-4" />
          <h3 className="font-bold text-lg">John</h3>
          <p className="text-slate-600">Offers: Fitness</p>
          <span className="inline-block bg-[#eff6ff] text-[#3b82f6] px-3 py-2 rounded-xl mt-3 text-sm font-medium">Wants English</span>
        </div>
      </div>

      {/* Mobile Mockup (Vertical stack) */}
      <div className="md:hidden space-y-5">
         {[
           { name: "Ali", offers: "Python", wants: "UI/UX" },
           { name: "Sarah", offers: "Figma", wants: "Marketing" },
           { name: "John", offers: "Fitness", wants: "English" }
         ].map((u, i) => (
           <div key={i} className="p-[25px] bg-white rounded-[24px] shadow-[0_10px_20px_rgba(0,0,0,0.05)]">
             <div className="w-[60px] h-[60px] rounded-full bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] mb-4" />
             <h3 className="font-bold text-lg">{u.name}</h3>
             <p className="text-slate-600">Offers: {u.offers}</p>
             <span className="inline-block bg-[#eff6ff] text-[#3b82f6] px-3 py-2 rounded-xl mt-3 text-sm font-medium">Wants {u.wants}</span>
           </div>
         ))}
      </div>
    </div>
  </section>
);

const HowItWorks = () => (
  <section id="how" className="py-24 bg-white">
    <div className="container mx-auto px-[5%] max-w-[1200px]">
      <div className="text-center mb-[60px]">
        <h2 className="text-[48px] font-extrabold mb-[15px] text-[#0f172a]">How It Works</h2>
        <p className="text-[#64748b]">Three simple steps.</p>
      </div>
      <div className="grid md:grid-cols-3 gap-[30px]">
        <div className="bg-white p-[35px] rounded-[24px] shadow-[0_10px_30px_rgba(0,0,0,0.05)] hover:-translate-y-2 transition-transform">
          <h3 className="text-xl font-bold mb-3">Create Profile</h3>
          <p className="text-slate-600">Show what you can teach.</p>
        </div>
        <div className="bg-white p-[35px] rounded-[24px] shadow-[0_10px_30px_rgba(0,0,0,0.05)] hover:-translate-y-2 transition-transform">
          <h3 className="text-xl font-bold mb-3">Find Matches</h3>
          <p className="text-slate-600">AI finds ideal learning partners.</p>
        </div>
        <div className="bg-white p-[35px] rounded-[24px] shadow-[0_10px_30px_rgba(0,0,0,0.05)] hover:-translate-y-2 transition-transform">
          <h3 className="text-xl font-bold mb-3">Start Sessions</h3>
          <p className="text-slate-600">Meet, learn and grow together.</p>
        </div>
      </div>
    </div>
  </section>
);

const SkillsSection = () => (
  <section id="skills" className="py-24">
    <div className="container mx-auto px-[5%] max-w-[1200px]">
      <div className="text-center mb-[60px]">
        <h2 className="text-[48px] font-extrabold mb-[15px] text-[#0f172a]">Popular Skills</h2>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {["Programming", "Design", "Marketing", "Finance", "Languages", "Fitness"].map((skill) => (
          <div key={skill} className="bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] text-white p-[35px] rounded-[20px] text-[22px] font-bold">
            {skill}
          </div>
        ))}
      </div>
    </div>
  </section>
);

const TestimonialSection = () => (
  <section id="stories" className="py-24 bg-white">
    <div className="container mx-auto px-[5%] max-w-[1200px]">
      <div className="text-center mb-[60px]">
        <h2 className="text-[48px] font-extrabold mb-[15px] text-[#0f172a]">Success Stories</h2>
      </div>
      <div className="bg-white rounded-[24px] p-[30px] shadow-[0_10px_30px_rgba(0,0,0,0.05)] text-center text-xl font-medium italic text-slate-700 leading-relaxed">
        “I taught Python and learned UI design. <br className="hidden sm:block" />
        SkillSwap completely changed how I learn.”
      </div>
    </div>
  </section>
);

const CTASection = () => (
  <section className="py-24">
    <div className="container mx-auto px-[5%] max-w-[1200px]">
      <div className="bg-[#0f172a] text-white rounded-[30px] p-20 text-center">
        <h2 className="text-[48px] font-extrabold mb-[20px]">Ready To Start Swapping?</h2>
        <Link href="/signup" className="inline-block px-10 py-4 bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] text-white rounded-2xl font-bold text-lg hover:-translate-y-1 transition-transform shadow-xl shadow-blue-500/20">
          Join SkillSwap
        </Link>
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="py-10 text-center text-[#64748b]">
    © 2026 SkillSwap. Learn. Teach. Grow.
  </footer>
);

// ── MAIN PAGE ─────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="bg-[#f8fafc] text-[#0f172a] min-h-screen selection:bg-blue-100 selection:text-blue-900">
      <LandingNavbar />
      
      <main>
        <HeroSection />
        <HowItWorks />
        <SkillsSection />
        <TestimonialSection />
        <CTASection />
      </main>

      <Footer />

      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-14px); }
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
        html {
          scroll-behavior: smooth;
        }
        body {
          overflow-x: hidden;
        }
      `}</style>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { desktopNavItems } from "./navConfig";

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-64 fixed inset-y-0 left-0 bg-white border-r border-slate-100 z-40 overflow-y-auto">
      <div className="p-6">
        <Link href="/" className="flex items-center">
          <span className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            SkillSwap
          </span>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1 mt-4">
        {desktopNavItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-2xl transition-all duration-200 group ${
                isActive 
                  ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon 
                size={20} 
                className={`transition-colors ${isActive ? "text-white" : "text-slate-400 group-hover:text-slate-600"}`} 
              />
              {item.name}
            </Link>
          );
        })}
      </nav>
      
      {/* Optional bottom area for quick info or settings */}
      <div className="p-6 mt-auto">
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
          <p className="text-xs text-slate-500 text-center font-medium">
            Learn together, grow together.
          </p>
        </div>
      </div>
    </aside>
  );
}

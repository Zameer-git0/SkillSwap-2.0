"use client";

import React, { useState } from "react";

export default function Tabs({
  tabs = [],
  defaultTab,
  onChange,
  className = ""
}) {
  const [activeId, setActiveId] = useState(defaultTab || (tabs.length > 0 ? tabs[0].id : null));

  const handleTabClick = (id) => {
    setActiveId(id);
    if (onChange) onChange(id);
  };

  return (
    <div className={`w-full ${className}`}>
      <div className="flex space-x-1 bg-slate-100/50 p-1 rounded-2xl overflow-x-auto hide-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeId === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`flex-1 relative flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 whitespace-nowrap focus:outline-none ${
                isActive 
                  ? "bg-white text-slate-900 shadow-sm" 
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50/50"
              }`}
            >
              {tab.icon && <span>{tab.icon}</span>}
              {tab.label}
              {tab.badge && (
                <span className={`px-2 py-0.5 rounded-full text-xs ${isActive ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-600"}`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
      
      <div className="mt-6">
        {tabs.find(t => t.id === activeId)?.content}
      </div>
    </div>
  );
}

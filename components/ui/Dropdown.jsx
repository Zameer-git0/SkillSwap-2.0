"use client";

import React, { useState, useRef, useEffect } from "react";

export default function Dropdown({
  trigger,
  items = [],
  align = "right",
  className = ""
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const alignmentClass = align === "left" ? "left-0" : align === "center" ? "left-1/2 -translate-x-1/2" : "right-0";

  return (
    <div className={`relative inline-block ${className}`} ref={dropdownRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)} 
        className="cursor-pointer"
      >
        {trigger}
      </div>

      {isOpen && (
        <div className={`absolute z-50 mt-2 min-w-[200px] bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 ${alignmentClass}`}>
          <div className="py-2">
            {items.map((item, index) => {
              if (item.divider) {
                return <div key={index} className="h-px bg-slate-100 my-1" />;
              }
              
              return (
                <button
                  key={index}
                  onClick={(e) => {
                    setIsOpen(false);
                    if (item.onClick) item.onClick(e);
                  }}
                  disabled={item.disabled}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center gap-3
                    ${item.disabled ? "opacity-50 cursor-not-allowed text-slate-400" : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"}
                    ${item.danger ? "text-red-600 hover:bg-red-50" : ""}
                  `}
                >
                  {item.icon && <span className="opacity-70">{item.icon}</span>}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

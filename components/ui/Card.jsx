"use client";

import React from "react";

export default function Card({
  children,
  className = "",
  padding = "p-6 sm:p-8",
  hoverEffect = false,
  gradientBorder = false,
  onClick,
}) {
  const baseStyles = "bg-white rounded-3xl shadow-soft border border-slate-100 relative overflow-hidden";
  const hoverStyles = hoverEffect ? "transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer" : "";

  // The gradient border effect requires a wrapper
  if (gradientBorder) {
    return (
      <div 
        onClick={onClick}
        className={`relative rounded-3xl p-[2px] bg-gradient-to-r from-blue-500 to-purple-600 ${hoverStyles} ${className}`}
      >
        <div className={`bg-white rounded-[22px] w-full h-full ${padding}`}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={onClick}
      className={`${baseStyles} ${hoverStyles} ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

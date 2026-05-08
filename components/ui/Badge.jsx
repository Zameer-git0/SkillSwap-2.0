"use client";

import React from "react";

export default function Badge({
  children,
  variant = "primary",
  size = "md",
  className = "",
  icon = null
}) {
  const baseStyles = "inline-flex items-center font-medium rounded-full";
  
  const variants = {
    primary: "bg-blue-100 text-blue-700 border border-blue-200",
    success: "bg-emerald-100 text-emerald-700 border border-emerald-200",
    warning: "bg-amber-100 text-amber-700 border border-amber-200",
    error: "bg-red-100 text-red-700 border border-red-200",
    neutral: "bg-slate-100 text-slate-700 border border-slate-200",
    gradient: "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-sm border-none"
  };

  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
    lg: "px-4 py-1.5 text-base",
  };

  return (
    <span className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}>
      {icon && <span className="mr-1.5">{icon}</span>}
      {children}
    </span>
  );
}

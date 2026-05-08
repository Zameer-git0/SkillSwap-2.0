"use client";

import React from "react";

export default function Avatar({
  src,
  alt = "User Avatar",
  name,
  size = "md",
  showRing = false,
  online = false,
  className = ""
}) {
  const sizes = {
    sm: "w-8 h-8 text-xs",
    md: "w-12 h-12 text-sm",
    lg: "w-16 h-16 text-xl",
    xl: "w-24 h-24 text-3xl"
  };

  const ringStyles = showRing ? "ring-2 ring-white shadow-md" : "";

  // Helper to get initials
  const getInitials = (nameStr) => {
    if (!nameStr) return "?";
    return nameStr.charAt(0).toUpperCase();
  };

  const hasValidImage = src && !src.includes('ui-avatars');

  return (
    <div className={`relative inline-block ${sizes[size]} ${className}`}>
      {hasValidImage ? (
        <img 
          src={src} 
          alt={alt} 
          className={`w-full h-full rounded-full object-cover ${ringStyles}`}
        />
      ) : (
        <div className={`w-full h-full rounded-full flex items-center justify-center font-bold text-slate-500 bg-slate-100 border border-slate-200 ${ringStyles}`}>
          <span className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-600/10 rounded-full pointer-events-none" />
          {getInitials(name)}
        </div>
      )}
      
      {online && (
        <span className="absolute bottom-0 right-0 block w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white shadow-sm transform translate-x-1/4 translate-y-1/4" />
      )}
    </div>
  );
}

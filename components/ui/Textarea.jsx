"use client";

import React, { forwardRef } from "react";

const Textarea = forwardRef(({
  label,
  error,
  success,
  helperText,
  disabled = false,
  className = "",
  containerClassName = "",
  rows = 4,
  ...props
}, ref) => {
  const baseInputStyles = "w-full px-4 py-3 rounded-2xl border transition-all duration-200 outline-none focus:ring-2 bg-white disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed resize-y";
  
  let stateStyles = "border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 text-slate-900";
  if (error) {
    stateStyles = "border-red-300 focus:border-red-500 focus:ring-red-500/20 text-red-900 placeholder-red-300";
  } else if (success) {
    stateStyles = "border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500/20 text-emerald-900";
  }

  return (
    <div className={`w-full ${containerClassName}`}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        disabled={disabled}
        rows={rows}
        className={`${baseInputStyles} ${stateStyles} ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1.5 text-sm text-red-500 font-medium">{error}</p>
      )}
      {!error && helperText && (
        <p className="mt-1.5 text-sm text-slate-500">{helperText}</p>
      )}
    </div>
  );
});

Textarea.displayName = "Textarea";
export default Textarea;

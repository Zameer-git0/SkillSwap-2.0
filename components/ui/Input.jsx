"use client";

import React, { forwardRef } from "react";

const Input = forwardRef(({
  label,
  error,
  success,
  icon,
  rightElement,
  helperText,
  disabled = false,
  className = "",
  containerClassName = "",
  ...props
}, ref) => {
  const baseInputStyles = "w-full px-4 py-3 rounded-2xl border transition-all duration-200 outline-none focus:ring-2 bg-white disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed";
  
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
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          disabled={disabled}
          className={`${baseInputStyles} ${stateStyles} ${icon ? "pl-11" : ""} ${rightElement ? "pr-11" : ""} ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400">
            {rightElement}
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-sm text-red-500 font-medium">{error}</p>
      )}
      {!error && helperText && (
        <p className="mt-1.5 text-sm text-slate-500">{helperText}</p>
      )}
    </div>
  );
});

Input.displayName = "Input";
export default Input;

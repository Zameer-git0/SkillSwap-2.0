"use client";

import React from "react";
import Button from "./Button";

export default function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  className = ""
}) {
  return (
    <div className={`flex flex-col items-center justify-center p-12 text-center bg-white rounded-3xl border border-slate-100 shadow-soft ${className}`}>
      {icon && (
        <div className="w-20 h-20 mb-6 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center border border-slate-100">
          {icon}
        </div>
      )}
      <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-500 max-w-sm mx-auto mb-8 leading-relaxed">
        {description}
      </p>
      
      {actionLabel && (onAction || actionHref) && (
        <Button 
          variant="primary" 
          onClick={onAction}
          {...(actionHref ? { as: "a", href: actionHref } : {})}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

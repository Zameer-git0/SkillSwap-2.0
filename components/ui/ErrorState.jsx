"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorState({ 
  title = "Something went wrong", 
  message = "We encountered an unexpected error. Please try again later.", 
  onRetry 
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-6 border border-red-100 shadow-sm">
        <AlertTriangle size={32} />
      </div>
      <h2 className="text-xl font-black text-slate-900 mb-2">{title}</h2>
      <p className="text-slate-500 font-medium max-w-sm mb-8 leading-relaxed">
        {message}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-900/10"
        >
          <RefreshCw size={18} />
          Try Again
        </button>
      )}
    </div>
  );
}

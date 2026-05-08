"use client";

import React from "react";

export default function Skeleton({
  variant = "rectangular", // circular, rectangular, text
  width,
  height,
  className = ""
}) {
  const baseStyles = "bg-slate-200 animate-pulse";
  
  const variants = {
    circular: "rounded-full",
    rectangular: "rounded-2xl",
    text: "rounded-md"
  };

  const style = {};
  if (width) style.width = width;
  if (height) style.height = height;

  return (
    <div 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      style={style}
    />
  );
}

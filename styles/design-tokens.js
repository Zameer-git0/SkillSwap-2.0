// SkillSwap Design System Tokens
// These tokens should be used alongside Tailwind classes for JS-based configurations or constants.

export const designTokens = {
  colors: {
    primary: {
      DEFAULT: "#3b82f6", // blue-500
      hover: "#2563eb",   // blue-600
      light: "#dbeafe",   // blue-100
      gradient: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)", // blue to purple
      gradientHover: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)"
    },
    success: {
      DEFAULT: "#10b981", // emerald-500
      light: "#d1fae5",   // emerald-100
      text: "#047857"     // emerald-700
    },
    error: {
      DEFAULT: "#ef4444", // red-500
      light: "#fee2e2",   // red-100
      text: "#b91c1c"     // red-700
    },
    warning: {
      DEFAULT: "#f59e0b", // amber-500
      light: "#fef3c7",   // amber-100
      text: "#b45309"     // amber-700
    },
    background: "#f8fafc", // slate-50
    surface: "#ffffff",
    border: "#f1f5f9",     // slate-100
  },
  typography: {
    fontFamily: "Inter, sans-serif",
  },
  spacing: {
    base: "1rem",
    large: "2rem",
  },
  shadows: {
    soft: "0px 4px 20px rgba(0, 0, 0, 0.05)",
    hover: "0px 10px 25px rgba(0, 0, 0, 0.08)",
  },
  radius: {
    base: "0.75rem",  // rounded-xl
    large: "1rem",    // rounded-2xl
    xl: "1.5rem",     // rounded-3xl
  }
};

import type { Config } from "tailwindcss";

// All values pulled directly from the VedaAI Figma file (kkzphLNGlkFGUVhifnICs4)
// via the Figma MCP — these are the authoritative design tokens.

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#FF5623",   // Buttons/primary - Orange
          ring: "#FF7950",      // Outer ring on Create Assignment button
        },
        btn: {
          dark: "#181818",      // Buttons/Buttons Primary
          plus: "#2B2B2B",      // Dark-Grey — small "+" buttons
        },
        ink: {
          900: "#303030",
          700: "#5E5E5E",
          400: "#A9A9A9",
        },
        surface: {
          white: "#FFFFFF",
          off1: "#F6F6F6",
          off2: "#F0F0F0",
          off3: "#DADADA",
        },
        success: { DEFAULT: "#2E7D52", light: "#EAF4EE" },
        danger:  { DEFAULT: "#C0392B", light: "#FDECEA" },
        warn:    { DEFAULT: "#B7700D", light: "#FEF7E8" },
      },
      fontFamily: {
        sans: ["var(--font-bricolage)", "system-ui", "sans-serif"],
        bricolage: ["var(--font-bricolage)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        figma: "-0.04em",
      },
      borderRadius: {
        pill: "100px",
        pill48: "48px",
        sidebar: "16px",
        card: "16px",
        card32: "32px",
        card24: "24px",
      },
      boxShadow: {
        sidebar:
          "0 16px 24px rgba(0,0,0,0.12), 0 32px 24px rgba(0,0,0,0.20)",
        topbar: "0 4px 12px rgba(0,0,0,0.04)",
        cta:
          "inset 0px -1px 3.5px rgba(177,177,177,0.6), inset 0px 0px 34.5px rgba(255,255,255,0.25)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

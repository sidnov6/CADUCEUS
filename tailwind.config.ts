import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Deep clinical canvas
        ink: {
          900: "#070b14",
          850: "#0a0f1c",
          800: "#0d1424",
          750: "#111a2e",
          700: "#16213a",
          650: "#1c2a47",
          600: "#243454",
        },
        // Medical teal / vitals cyan — primary signal
        vital: {
          50: "#e6fcff",
          100: "#c2f6ff",
          200: "#8eecfb",
          300: "#54dcf0",
          400: "#22c3dd",
          500: "#0aa3bf",
          600: "#0a82a0",
          700: "#0f6781",
          800: "#155469",
          900: "#16475a",
        },
        // Caduceus gold — accent / authority
        caduceus: {
          50: "#fdf8ed",
          100: "#f8ecc9",
          200: "#f1d68f",
          300: "#e9bd56",
          400: "#e3a730",
          500: "#d28a1c",
          600: "#b96a16",
          700: "#984c16",
          800: "#7c3d18",
          900: "#683317",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      keyframes: {
        "pulse-ring": {
          "0%": { transform: "scale(0.8)", opacity: "0.7" },
          "100%": { transform: "scale(2.4)", opacity: "0" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "data-flow": {
          "0%": { strokeDashoffset: "24" },
          "100%": { strokeDashoffset: "0" },
        },
        breathe: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 1.6s cubic-bezier(0.2, 0.6, 0.4, 1) infinite",
        shimmer: "shimmer 2s infinite",
        "fade-up": "fade-up 0.5s ease-out both",
        "data-flow": "data-flow 1s linear infinite",
        breathe: "breathe 2.4s ease-in-out infinite",
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(to right, rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.06) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};

export default config;

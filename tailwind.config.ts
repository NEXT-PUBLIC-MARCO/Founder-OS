import type { Config } from "tailwindcss";

/**
 * Founder OS design tokens.
 * Colors are driven by CSS variables (see src/index.css) so the same scale
 * powers both light and dark themes without duplicating component styles.
 */
const config: Config = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Surfaces — layered neutrals
        canvas: "hsl(var(--canvas) / <alpha-value>)",
        surface: "hsl(var(--surface) / <alpha-value>)",
        "surface-2": "hsl(var(--surface-2) / <alpha-value>)",
        "surface-3": "hsl(var(--surface-3) / <alpha-value>)",
        overlay: "hsl(var(--overlay) / <alpha-value>)",
        // Lines & text
        line: "hsl(var(--line) / <alpha-value>)",
        "line-strong": "hsl(var(--line-strong) / <alpha-value>)",
        ink: "hsl(var(--ink) / <alpha-value>)",
        "ink-2": "hsl(var(--ink-2) / <alpha-value>)",
        "ink-3": "hsl(var(--ink-3) / <alpha-value>)",
        "ink-inverse": "hsl(var(--ink-inverse) / <alpha-value>)",
        // Brand accent (iris)
        accent: {
          DEFAULT: "hsl(var(--accent) / <alpha-value>)",
          soft: "hsl(var(--accent-soft) / <alpha-value>)",
          ink: "hsl(var(--accent-ink) / <alpha-value>)",
        },
        // Semantic
        positive: "hsl(var(--positive) / <alpha-value>)",
        "positive-soft": "hsl(var(--positive-soft) / <alpha-value>)",
        warning: "hsl(var(--warning) / <alpha-value>)",
        "warning-soft": "hsl(var(--warning-soft) / <alpha-value>)",
        critical: "hsl(var(--critical) / <alpha-value>)",
        "critical-soft": "hsl(var(--critical-soft) / <alpha-value>)",
        info: "hsl(var(--info) / <alpha-value>)",
        "info-soft": "hsl(var(--info-soft) / <alpha-value>)",
      },
      fontFamily: {
        // Body / UI — a refined, warm grotesque
        sans: ["Hanken Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
        // Display — a characterful grotesque for headings & hero figures
        display: [
          "Bricolage Grotesque",
          "Hanken Grotesk",
          "ui-sans-serif",
          "sans-serif",
        ],
        // Figures, keyboard hints, IDs
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem", letterSpacing: "0.01em" }],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        xs: "var(--shadow-xs)",
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        xl: "var(--shadow-xl)",
        focus: "var(--shadow-focus)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.2s ease-out",
        "scale-in": "scale-in 0.16s cubic-bezier(0.16,1,0.3,1)",
        "slide-up": "slide-up 0.24s cubic-bezier(0.16,1,0.3,1)",
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;

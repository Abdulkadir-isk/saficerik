import type { Config } from "tailwindcss";
import { THEME_COLORS, THEME_SHADOWS } from "./src/lib/theme";

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: THEME_COLORS,
      boxShadow: THEME_SHADOWS,
      fontFamily: {
        display: [
          "var(--font-bricolage)",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        serif: [
          "var(--font-bricolage)",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        sans: [
          "var(--font-manrope)",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;

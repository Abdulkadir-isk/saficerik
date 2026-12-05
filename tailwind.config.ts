import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        porcelain: "#FAF5F2",
        surface: "#FFFFFF",
        "rose-border": "#E8C5C8",
        "badge-warm": "#F4E7E6",
        "badge-blush": "#FDF0F2",
        plum: "#3D1E2E",
        "muted-plum": "#6E495A",
        raspberry: "#C94A6A",
        berry: "#9B2242",
      },
      fontFamily: {
        serif: ["var(--font-newsreader)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;

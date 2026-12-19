import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#FAF9F6",
        linen: "#F2EFE9",
        surface: "#FFFFFF",
        hairline: "#E6E2D8",
        ink: "#181816",
        stone: "#5C5952",
        botanical: {
          DEFAULT: "#26463B",
          deep: "#1C352C",
          wash: "#E8F0EC",
        },
        terracotta: {
          DEFAULT: "#B55A3F",
          ink: "#9E4A31",
          wash: "#F7ECE8",
        },
        safe: {
          DEFAULT: "#1E6B4B",
          wash: "#E7F4EE",
        },
        caution: {
          DEFAULT: "#9A5B13",
          wash: "#FEF3E2",
        },
        risk: {
          DEFAULT: "#B42318",
          wash: "#FDECEB",
        },
      },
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

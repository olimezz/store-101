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
        background: "#F3F5F4",
        surface: "#FFFFFF",
        border: "#DCE3E6",
        navy: {
          DEFAULT: "#082839",
          deep: "#051C2B",
          light: "#104A69",
        },
        primary: {
          DEFAULT: "#0874BC",
          hover: "#065E99",
          dark: "#082839",
        },
        accent: {
          DEFAULT: "#FFDB27",
          hover: "#F3C93D",
        },
        ink: {
          DEFAULT: "#122E3E",
          secondary: "#4E6472",
        },
        season: {
          summer: "#D97706",
          "summer-bg": "#FEF3C7",
          winter: "#0874BC",
          "winter-bg": "#E0F2FE",
          allseason: "#1F8A6F",
          "allseason-bg": "#DCF0EA",
        },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', '"Arial Narrow"', "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(8, 40, 57, 0.06), 0 1px 2px -1px rgba(8, 40, 57, 0.04)",
        "card-hover":
          "0 20px 28px -6px rgba(5, 28, 43, 0.12), 0 8px 12px -6px rgba(5, 28, 43, 0.06)",
        finder: "0 24px 48px -12px rgba(5, 28, 43, 0.22)",
      },
    },
  },
  plugins: [],
};

export default config;

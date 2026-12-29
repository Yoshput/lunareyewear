import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Design tokens - Premium Lunar Eyewear Master Palette
        isy: {
          forest:         "#1769ff", // Primary Forest Green
          "forest-hover": "#1052d4",
          green:          "#1769ff", // Secondary Green
          ivory:          "#f7f9fc", // Warm Ivory
          white:          "#FFFFFF", // Pure White
          "text-primary": "#0b1b35", // Primary Text
          "text-secondary":"#687587", // Secondary Text
          border:         "#dce4ee", // Subtle Border
          line:           "#dce4ee", // Border / Line
          mist:           "#edf3ff",
          // Backward compatibility mappings
          emerald:        "#1769ff",
          "emerald-hover":"#1052d4",
          "green-deep":   "#1769ff",
          "green-bright": "#1769ff",
          ink:            "#0b1b35",
        },
      },
      backgroundImage: {
        "isy-gradient": "linear-gradient(180deg, #f7f9fc 0%, #FFFFFF 100%)",
      },
      fontFamily: {
        sans:       ["var(--font-pjs)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        poppins:    ["var(--font-pjs)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        serif:      ["var(--font-pjs)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        playfair:   ["var(--font-pjs)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        'dm-serif': ["var(--font-pjs)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        pjs:        ["var(--font-pjs)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        inter:      ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(0, 0, 0, 0.04)",
        card: "0 4px 20px -2px rgba(16, 71, 53, 0.05)",
        "card-hover": "0 12px 32px -4px rgba(16, 71, 53, 0.12)",
        luxury: "0 20px 40px -15px rgba(16, 71, 53, 0.15)",
      },
      borderRadius: {
        card: "1.25rem", // 20px
        pill: "9999px",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;

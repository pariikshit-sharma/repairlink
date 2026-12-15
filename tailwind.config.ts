import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/context/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "#F4F6FB",
        surface: "#FFFFFF",
        foreground: "#111827",
        primary: {
          DEFAULT: "#0C831F",
          hover: "#096B18",
          light: "#E8F7EA",
          foreground: "#FFFFFF",
          50: "#EEFBF0",
          100: "#D7F4DC",
          200: "#B1E9BB",
          300: "#7DD790",
          400: "#42BD5D",
          500: "#0C831F",
          600: "#096B18",
          700: "#075513",
          800: "#05420F",
          900: "#04330C",
        },
        secondary: {
          DEFAULT: "#17253D",
          foreground: "#FFFFFF",
          50: "#F1F5F9",
          100: "#E2E8F0",
          200: "#C8D4DF",
          300: "#98AFC3",
          400: "#5D82A2",
          500: "#17253D",
          600: "#121E32",
          700: "#0E1727",
          800: "#0A111D",
          900: "#060B13",
        },
        brand: {
          teal: "#087F8C",
          orange: "#E78235",
          sun: "#F8CB46",
          sunText: "#1F2937",
        },
        accent: {
          DEFAULT: "#E8F7EA",
          foreground: "#094D14",
          hover: "#D4F0D8",
        },
        muted: {
          DEFAULT: "#F1F5F8",
          foreground: "#475569",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#111827",
        },
        popover: {
          DEFAULT: "#FFFFFF",
          foreground: "#111827",
        },
        success: {
          DEFAULT: "#0C831F",
          foreground: "#FFFFFF",
          50: "#EEFBF0",
          100: "#D7F4DC",
        },
        warning: {
          DEFAULT: "#D97706",
          foreground: "#FFFFFF",
          50: "#FFFBEB",
          100: "#FEF3C7",
        },
        error: {
          DEFAULT: "#DC2626",
          foreground: "#FFFFFF",
          50: "#FEF2F2",
          100: "#FEE2E2",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        subtle: "0 1px 3px 0 rgba(17, 24, 39, 0.06), 0 1px 2px -1px rgba(17, 24, 39, 0.04)",
        card: "0 3px 10px -2px rgba(17, 24, 39, 0.08), 0 1px 4px -1px rgba(17, 24, 39, 0.04)",
        elevated: "0 12px 28px -6px rgba(17, 24, 39, 0.12), 0 6px 12px -4px rgba(17, 24, 39, 0.06)",
        focus: "0 0 0 3px rgba(12, 131, 31, 0.25)",
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem",
      },
    },
  },
  plugins: [],
};

export default config;

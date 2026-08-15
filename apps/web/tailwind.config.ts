import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#F7F4EE",
        navy: {
          DEFAULT: "#1B2A4A",
          50: "#F3F5F8",
          100: "#E4E8F0",
          700: "#243357",
          800: "#1B2A4A",
          900: "#121C33",
        },
        gold: {
          DEFAULT: "#C4A35A",
          100: "#F6EFD9",
          500: "#C4A35A",
          600: "#A8883F",
        },
        mist: "#8B8F9A",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 8px 24px rgba(18, 28, 51, 0.04)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;

import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        steel: {
          50: "#f5f7f8",
          100: "#e8edf0",
          200: "#ccd6dc",
          300: "#a9b8c2",
          400: "#7f92a0",
          500: "#607483",
          600: "#4b5d69",
          700: "#3e4d56",
          800: "#36424a",
          900: "#303940"
        },
        coolant: {
          500: "#0e9f8f",
          600: "#047d73",
          700: "#0b665f"
        }
      },
      boxShadow: {
        panel: "0 1px 2px rgba(15, 23, 42, 0.05), 0 10px 24px rgba(15, 23, 42, 0.06)"
      }
    },
  },
  plugins: [],
} satisfies Config;

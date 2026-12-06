import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { ink: "#182336", navy: "#142842", mist: "#f3f6f9" },
      boxShadow: { panel: "0 2px 5px rgba(20, 40, 66, 0.04)" },
    },
  },
  plugins: [],
} satisfies Config;

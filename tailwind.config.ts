import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        orange: { DEFAULT: "#F58220" },
        crimson: { DEFAULT: "#C92026" },
        gold: { DEFAULT: "#FFB52E" },
        ivory: { DEFAULT: "#FFFBF5" },
        ink: { DEFAULT: "#171D2B" },
        muted: { DEFAULT: "#667085" },
        line: { DEFAULT: "#EAE4DC" },
      },
      fontFamily: {
        sans: ['"Montserrat Variable"', "Montserrat", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        brand: "linear-gradient(135deg, #F58220 0%, #C92026 100%)",
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(23,29,43,0.12)",
        lift: "0 24px 60px -20px rgba(201,32,38,0.28)",
      },
      keyframes: {
        drift: {
          "0%,100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        drift: "drift 14s ease-in-out infinite",
        marquee: "marquee 38s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;

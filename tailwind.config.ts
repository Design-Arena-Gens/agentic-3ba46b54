import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}"
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#f3f5ff",
          100: "#e2e7ff",
          200: "#c0c8ff",
          300: "#97a1ff",
          400: "#6d75ff",
          500: "#504bff",
          600: "#3b2aff",
          700: "#301fe6",
          800: "#281ab6",
          900: "#211790"
        }
      }
    }
  },
  plugins: []
};

export default config;

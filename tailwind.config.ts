import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#090d16",
        panel: "#111827",
        line: "#253044",
        electric: "#5b8cff",
      },
      boxShadow: {
        glow: "0 0 40px rgba(91, 140, 255, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
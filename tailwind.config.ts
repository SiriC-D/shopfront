import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fafafa",
          100: "#f0f0f0",
          400: "#ffffff",
          500: "#ffffff",
          600: "#dcdcdc",
          700: "#bdbdbd",
        },
      },
    },
  },
  plugins: [],
};
export default config;

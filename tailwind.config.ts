import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}", "./lib/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: { colors: { ink: "#18221f", leaf: "#1f6b50", cream: "#faf8f3", coral: "#ef795f" }, boxShadow: { soft: "0 14px 40px rgba(24,34,31,.08)" } } },
  plugins: []
};
export default config;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    screens: { sm: "480px", md: "768px", lg: "1024px", xl: "1440px", tall: { raw: "(min-width: 1024px) and (min-height: 760px)" } },
    extend: {
      colors: {
        paper: "#fbf8f4",
        ink: "#15171f",
        soft: "#50545f",
        line: "#d8d5d0",
        // Celeste is the 2023 site's; sky is its tint and blue the ink of the handwriting.
        celeste: "#91b2de",
        sky: "#cfe3fa",
        blue: "#2a5fc4",
        navy: "#1c324c",
        folder: { pink: "#f9b6cf", orange: "#fba35f", yellow: "#ffd264", green: "#b4dd86", blue: "#8dbcf6", lilac: "#c8b8f3" },
      },
      fontFamily: {
        sans: ["Figtree", "system-ui", "sans-serif"],
        display: ["Anton", "Impact", "sans-serif"],
        script: ["Yesteryear", "cursive"],
      },
      fontWeight: { title: "815" },
      transitionTimingFunction: { out: "cubic-bezier(0.16, 1, 0.3, 1)" },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bakery: {
          50: "#FFFAF0",
          100: "#F9F3E3",
          200: "#F5EFE0",
          300: "#E8DCC0",
          400: "#D4C4A0",
          500: "#C4A87A",
          600: "#D4A574",
          700: "#B08050",
          800: "#8B6914",
          900: "#5D4037",
        },
        caramel: {
          100: "#F5E6D3",
          200: "#E8D4BA",
          300: "#D4B896",
          400: "#C19B6D",
          500: "#A67C52",
          600: "#8B6914",
          700: "#6B4F10",
          800: "#4D3A0C",
          900: "#2E2408",
        },
        cream: "#FFFAF0",
        wheat: "#D4A574",
        crust: "#8B6914",
        bread: "#5D4037",
      },
      fontFamily: {
        display: ['"Noto Serif SC"', 'Georgia', 'serif'],
        body: ['"Noto Sans SC"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        soft: "0 2px 12px rgba(93, 64, 55, 0.08)",
        medium: "0 4px 20px rgba(93, 64, 55, 0.12)",
        card: "0 2px 8px rgba(93, 64, 55, 0.06)",
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1rem",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
        "slide-right": "slideRight 0.3s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideRight: {
          "0%": { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        forest: {
          DEFAULT: "#0B5C36",
          dark: "#084428",
        },
        gold: {
          DEFAULT: "#F5C518",
          hover: "#E0B30F",
        },
        pink: {
          DEFAULT: "#E6168D",
          hover: "#C91079",
        },
        cream: {
          DEFAULT: "#F5EFDD",
          dark: "#E3DCC8",
        },
      },
      fontFamily: {
        fraunces: ["var(--font-bodoni)", "serif"],
        bodoni: ["var(--font-bodoni)", "serif"],
        inter: ["var(--font-inter)", "sans-serif"],
      },
    },
  },
  plugins: [],
};


/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        light: {
          bg: "#ffffff",
          text: "#1f2937",
          border: "#e5e7eb",
        },
        dark: {
          bg: "#050505",
          text: "#ffffff",
          border: "#ffffff1a",
        },
      },
    },
  },
  plugins: [],
  darkMode: "class",
};

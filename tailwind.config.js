/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js}"],
  theme: {
    extend: {
      colors: {
        button: "#2c2f44",
        border: "#505263",
        page: "#1E203C",
        primary: { DEFAULT: "#355EA9", hover: "#4270c4" },
        accent: { DEFAULT: "#7da2e8", light: "#9dbaf0" },
        cream: "#f6f1e4",
        line: "rgb(255 255 255 / 0.12)", // dunne randen en scheidingslijnen
      },
    },
  },
  plugins: [],
};

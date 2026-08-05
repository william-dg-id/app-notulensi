/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1a5276",
        "table-header": "#3c3c3c",
        "table-alt": "#f3f3f3",
        success: "#28a745",
        warning: "#ffc107",
        danger: "#dc3545",
      },
    },
  },
  plugins: [],
};

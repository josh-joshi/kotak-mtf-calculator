/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // 🌙 enables manual dark mode toggle
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // 🌞 Light mode Kotak palette
        kotakred: '#d60000',
        kotakgray: '#6b7280',
        kotakgreen: '#0ea400',

        // 🌙 Dark mode adjusted colors
        darkred: '#ff4d4d',   // softer red for dark background
        darkgray: '#9ca3af',  // lighter gray text
        darkgreen: '#34d399', // vibrant green highlight
        darkbg: '#121212',    // dark base background
        darksurface: '#1e1e1e', // slightly lighter panels
      },
      fontFamily: {
        inter: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
    },
  },
  plugins: [],
};

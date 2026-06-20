/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff9f5',
          100: '#ffe6d5',
          200: '#fcd3b6',
          300: '#fac297',
          400: '#f8b178',
          500: '#f7c59f', // Peach Glow
          600: '#e5ab82',
          700: '#c28b61',
          800: '#9f6b40',
          900: '#7c4b20',
        },
        indigo: '#2a324b', // Space Indigo
        slate: '#767b91', // Slate Grey
        pale: '#c7ccdb', // Pale Slate
        alice: '#e1e5ee', // Alice Blue
      }
    },
  },
  plugins: [],
}

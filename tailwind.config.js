/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cinematic: {
          dark: '#0a0a0c',
          card: '#16161a',
          accent: '#f59e0b'
        }
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        f1: {
          red: '#E10600',
          dark: '#0B0B0B',
          gray: '#151515',
          lightgray: '#252525',
          text: '#FFFFFF',
        }
      },
      fontFamily: {
        f1: ['"Titillium Web"', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

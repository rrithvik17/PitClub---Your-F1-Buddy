/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pitclub: {
          red: '#E10600',
          black: '#0B0B0B',
          white: '#FFFFFF',
          dark: '#050505',
          gray: '#111111',
          accent: '#FF1E1E',
          text: {
            primary: '#FFFFFF',
            secondary: '#A0A0A0',
            muted: '#606060',
          },
        },
        f1: {
          red: '#E10600',
          black: '#0B0B0B',
          white: '#FFFFFF',
          dark: '#050505',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        'pc-sm': '2px',
        'pc-md': '6px',
        'pc-lg': '12px',
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.8)',
        'neon-red': '0 0 15px rgba(225, 6, 0, 0.4)',
      },
    },
  },
  plugins: [],
}

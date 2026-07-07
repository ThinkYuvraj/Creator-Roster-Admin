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
        brand: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c084fc',
          400: '#a855f7',
          500: '#6366f1', // Primary Indigo
          600: '#4f46e5', // Hover Indigo
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          light: 'rgba(99, 102, 241, 0.15)',
        },
        dark: {
          main: '#090d16',
          card: 'rgba(17, 25, 40, 0.65)',
          cardHover: 'rgba(26, 37, 58, 0.85)',
          input: 'rgba(15, 23, 42, 0.6)',
          border: 'rgba(255, 255, 255, 0.08)',
          borderHover: 'rgba(255, 255, 255, 0.15)',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}

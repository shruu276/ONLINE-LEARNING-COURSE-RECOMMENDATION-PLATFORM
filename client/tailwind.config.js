/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          950: '#070a13',
          900: '#0e1322',
          800: '#1a233d',
          700: '#263359',
          600: '#344675',
        },
        primary: {
          500: '#6366F1', // Indigo
          600: '#4F46E5',
          700: '#4338CA',
        },
        accent: {
          500: '#10B981', // Emerald
          600: '#059669',
          400: '#34D399',
        }
      }
    },
  },
  plugins: [],
}

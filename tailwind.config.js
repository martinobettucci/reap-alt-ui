/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f2f6ff',
          100: '#e5edff',
          200: '#c7d8ff',
          300: '#a8c2ff',
          400: '#6f98ff',
          500: '#3c6dff',
          600: '#1a4bf2',
          700: '#153bc0',
          800: '#0f2a8d',
          900: '#091b5c'
        }
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};

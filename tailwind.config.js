/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#02040a',
        'bg-secondary': '#060d1f',
        'bg-card': '#0a1630',
        'bg-elevated': '#12254a',
        'text-primary': '#e2f1ff',
        'text-secondary': '#8ba3c7',
        'text-muted': '#51688c',
        'border': '#1c3666',
        purple: {
          400: '#9d4edd',
          500: '#7b2cbf',
          600: '#5a189a',
          700: '#3c096c',
          800: '#240046',
          900: '#10002b',
        },
        green: {
          400: '#00ffaa',
          500: '#00cc88',
        },
        red: {
          400: '#ff3366',
          500: '#cc0033',
        },
        yellow: {
          400: '#ffd000',
          500: '#ccaa00',
        },
        blue: {
          400: '#00f5ff',
          500: '#00bfff',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bakery: {
          50: '#fdf8f3',
          100: '#f9ecd9',
          200: '#f1d3a8',
          300: '#e6b272',
          400: '#d99248',
          500: '#c97529',
          600: '#a85b1f',
          700: '#82451a',
          800: '#5e3214',
          900: '#3d200d',
        },
      },
      fontFamily: {
        sans: ['"Cairo"', '"Tajawal"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}


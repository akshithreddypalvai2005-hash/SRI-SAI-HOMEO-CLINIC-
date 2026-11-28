/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        clinic: {
          50: '#f0fdf7',
          100: '#dcfce9',
          200: '#bbf7d5',
          300: '#86efb4',
          400: '#4ade8c',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        mint: {
          soft: '#f3fbf7',
          card: '#eaf7f0',
          border: '#cdeadd',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Fraunces"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(6, 78, 59, 0.08)',
        card: '0 4px 20px -2px rgba(6, 78, 59, 0.06), 0 1px 4px rgba(6, 78, 59, 0.04)',
        elevated: '0 20px 45px -12px rgba(6, 78, 59, 0.14)',
      },
    },
  },
  plugins: [],
};

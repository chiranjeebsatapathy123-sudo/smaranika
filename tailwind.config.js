/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#080306',
        burgundy: {
          950: '#16040b',
          900: '#2b0714',
          800: '#4a0e24',
          700: '#6b1434',
        },
        royal: {
          950: '#12061c',
          900: '#240938',
          800: '#3b1254',
          700: '#551c78',
        },
        rosepetal: {
          300: '#f8c3d4',
          400: '#f08db0',
          500: '#d95384',
          600: '#b83566',
        },
        champagne: {
          100: '#fbf3e0',
          200: '#f5dfb0',
          300: '#e6c27a',
          400: '#d4a650',
          500: '#b8893a',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        script: ['"Great Vibes"', 'cursive'],
      },
      boxShadow: {
        gold: '0 0 32px rgba(230, 194, 122, 0.35)',
        'gold-lg': '0 0 60px rgba(230, 194, 122, 0.45)',
        rose: '0 0 36px rgba(217, 83, 132, 0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 3.2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};

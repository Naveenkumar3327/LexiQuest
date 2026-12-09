/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          indigo: '#4f46e5',
          violet: '#7c3aed',
          lavender: '#a78bfa',
          sky: '#0ea5e9',
        },
      },
      boxShadow: {
        glass: '0 8px 32px rgba(79, 70, 229, 0.12)',
        glow: '0 0 24px rgba(124, 58, 237, 0.25)',
      },
    },
  },
  plugins: [],
};

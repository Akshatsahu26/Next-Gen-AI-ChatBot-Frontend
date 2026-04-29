/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      boxShadow: {
        soft: '0 12px 40px rgba(15, 23, 42, 0.08)',
      },
      colors: {
        brand: {
          900: '#0f172a',
          700: '#1e293b',
          500: '#4f46e5',
          400: '#6366f1',
        },
      },
    },
  },
  plugins: [],
}

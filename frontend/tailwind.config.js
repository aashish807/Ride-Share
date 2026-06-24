/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb',
        secondary: '#f59e0b',
        success: '#22c55e',
        danger: '#ef4444',
        slate: {
          950: '#0f172a',
        },
      },
    },
  },
  plugins: [],
};


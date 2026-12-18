/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#FAF6EE',
          warm: '#F3ECE0',
          card: '#FFFDF8',
          ink: '#1E293B',
          muted: '#64748B',
        },
      },
      boxShadow: {
        editorial: '3px 3px 0px #1E293B',
        'editorial-sm': '2px 2px 0px #1E293B',
        'editorial-soft': '0 4px 14px rgba(30, 41, 59, 0.08)',
      },
    },
  },
  plugins: [],
};

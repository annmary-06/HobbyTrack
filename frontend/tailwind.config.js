/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: {
          50: '#FCFBF8',
          100: '#F7F6F1',
          200: '#EFECE4',
        },
        sage: {
          50: '#F2F8F4',
          100: '#E1EFE6',
          200: '#C3DFCD',
          300: '#98C7AA',
          400: '#65A981',
          500: '#3D8B62',
          600: '#2D6A4F',
          700: '#24553F',
          800: '#1D4433',
          900: '#163528',
        },
        pastel: {
          lavender: '#EDE9FE',
          peach: '#FFE8D6',
          sky: '#E0F2FE',
          butter: '#FEF3C7',
          blush: '#FCE7F3',
          mint: '#D8F3DC',
        },
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(29, 68, 51, 0.06), 0 1px 4px -1px rgba(29, 68, 51, 0.04)',
        soft: '0 8px 28px -6px rgba(29, 68, 51, 0.09)',
      },
    },
  },
  plugins: [],
};

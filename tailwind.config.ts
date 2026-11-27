import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 50: '#EEF3FA', 100: '#D6E2F3', 200: '#A9C1E4', 300: '#7399CF', 400: '#3F6FB5', 500: '#234E8C', 600: '#173B70', 700: '#112C57', 800: '#0C2145', 900: '#081730', 950: '#050F20' },
        cream: { 50: '#FFFDF8', 100: '#FFF8EC', 200: '#FCEFD6', 300: '#F7E1B8', 400: '#EFCF93' },
        brand: { 50: '#FFF4EA', 100: '#FFE5CC', 200: '#FFCB99', 300: '#FFAA66', 400: '#FF8A3D', 500: '#F97316', 600: '#E05E0A', 700: '#B84A08' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(8,23,48,.06), 0 8px 24px -12px rgba(8,23,48,.18)',
        glow: '0 8px 24px -8px rgba(249,115,22,.55)',
      },
    },
  },
  plugins: [],
};
export default config;

import type { Config } from 'tailwindcss';
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 50:'#eef3fb',100:'#d6e1f3',200:'#a9bfe3',500:'#2a4d8f',700:'#162f63',800:'#0f2350',900:'#0a1838' },
        teal: { 50:'#e8faf8',100:'#c5f2ec',300:'#5fd8c8',400:'#2cc4b0',500:'#14a897',600:'#0d8a7c',700:'#0b6e64' },
        ink: '#0e1726',
      },
      fontFamily: { sans: ['var(--font-sans)','system-ui','sans-serif'], display: ['var(--font-display)','Georgia','serif'] },
      boxShadow: { card: '0 1px 2px rgba(10,24,56,.04), 0 8px 24px -12px rgba(10,24,56,.18)' },
    },
  },
  plugins: [],
} satisfies Config;

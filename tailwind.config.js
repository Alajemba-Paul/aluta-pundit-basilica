/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      colors: {
        board: '#121110',
        paper: '#F4EFE6',
        polaroid: '#F1ECE2',
        manila: '#DFD2B5',
        ink: '#1B140E',
        crimson: '#B91C1C',
        rust: '#C2410C',
        brass: '#D4AF37',
        phosphor: '#4ADE80',
        'phosphor-soft': '#86EFAC',
        crt: '#050805',
      },
      fontFamily: {
        display: ['"Cinzel"', 'Georgia', 'serif'],
        quote: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};

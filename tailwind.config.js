/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      colors: {
        obsidian: '#0A0B0E',
        card: '#121419',
        'card-raised': '#181B22',
        parchment: '#F4F1EC',
        muted: '#9C9A95',
        gold: '#D4AF37',
        terracotta: '#E0533C',
        paper: '#F4EFE6',
        ink: '#1B140E',
      },
      fontFamily: {
        display: ['"Cinzel"', 'Georgia', 'serif'],
        quote: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        panel: '10px',
      },
    },
  },
  plugins: [],
};

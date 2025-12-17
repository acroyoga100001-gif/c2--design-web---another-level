/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './views/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Open Sans', 'sans-serif'],
        heading: ['Playfair Display', 'serif'],
      },
      colors: {
        'brand-teal': '#2C5F61',
        'brand-purple': '#5D4B63',
        'brand-accent': '#2A9D8F',
        'brand-dark': '#2D3748',
        'brand-gray': '#718096',
        'brand-mobile': '#F7FAFC',
        'tone-teal': '#E0F2F1',
        'tone-purple': '#F3E5F5',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.8s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};


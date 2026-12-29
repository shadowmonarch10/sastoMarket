/** @type {import('tailwindcss').Config} */
const color = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;
const brick = {
  DEFAULT: color('brick-red'),
  dark: color('brick-dark'),
  light: color('brick-light'),
};
const wood = {
  DEFAULT: color('dark-wood'),
  dark: color('wood-dark'),
  light: color('wood-light'),
};
const brass = {
  DEFAULT: color('brass-gold'),
  dark: color('brass-dark'),
  light: color('brass-light'),
};

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brick,
        wood,
        brass,
        teal: {
          DEFAULT: color('peacock-teal'),
          dark: color('peacock-teal'),
          light: color('peacock-teal'),
        },
        ivory: color('warm-ivory'),
        surface: color('pure-white'),
        ink: color('dark-wood'),
        crimson: brick,
        indigo: wood,
        marigold: brass,
        cream: color('warm-ivory'),
        charcoal: color('dark-wood'),
      },
      spacing: {
        page: '1.25rem',
        section: '4.5rem',
      },
      borderRadius: {
        soft: '0.75rem',
      },
      fontFamily: {
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        body: ['"Source Sans 3"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

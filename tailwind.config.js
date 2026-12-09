const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        canvas: v('canvas'),
        surface: v('surface'),
        ink: v('ink'),
        muted: v('muted'),
        line: v('line'),
        soft: v('soft'),
        danger: v('danger'),
        brand: { DEFAULT: v('brand'), text: v('brand-text') },
        sidebar: { from: v('sidebar-from'), to: v('sidebar-to'), active: v('sidebar-active') },
      },
    },
  },
  plugins: [],
};

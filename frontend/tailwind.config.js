/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FF9900',
          dark: '#E88B00',
          light: '#FFB84D',
        },
        secondary: {
          DEFAULT: '#232F3E',
          light: '#37475A',
        },
        accent: {
          DEFAULT: '#146EB4',
        },
      },
    },
  },
  plugins: [],
};

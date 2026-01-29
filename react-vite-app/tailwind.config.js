/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      screens: {
        xs: '320px',
        sm: '375px',
        sml: '500px',
        md: '667px',
        mdl: '768px',
        lg: '950px',
        lgl: '1024px',
        xl: '1280px',
      },
      colors: {
        // Light, modern palette (keys kept for compatibility)
        amazon_blue: '#1f2937',   // dark slate for text / dark sections
        amazon_light: '#111827',  // slightly deeper for headers
        amazon_yellow: '#6366f1', // soft indigo accent instead of strong yellow
        lightText: '#9ca3af',     // neutral gray text
      },
      fontFamily: {
        bodyFont: ['Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
};


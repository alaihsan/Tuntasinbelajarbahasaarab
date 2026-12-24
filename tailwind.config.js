/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        fcc: {
          dark: '#0a0a23',
          surface: '#1b1b32',
          surfaceHover: '#2a2a40',
          border: '#3b3b4f',
          accent: '#f1be32',
          accentHover: '#e0ad2a',
          text: '#d0d0d5',
          lightBg: '#ffffff',
          lightSurface: '#f5f6f7',
          lightBorder: '#d0d0d5',
          lightText: '#1b1b32',
          success: '#1b7f3b',
          error: '#a41c1c',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        arabic: ['"Noto Naskh Arabic"', 'serif'],
        amiri: ['Amiri', '"Noto Naskh Arabic"', 'serif'],
      },
      borderRadius: {
        fcc: '4px',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#006600',
          50: '#e6f5e6',
          100: '#b3e0b3',
          200: '#80cc80',
          300: '#4db84d',
          400: '#26a626',
          500: '#006600',
          600: '#005200',
          700: '#003d00',
          800: '#002900',
          900: '#001400',
        },
        secondary: {
          DEFAULT: '#BB0000',
          50: '#ffe6e6',
          100: '#ffb3b3',
          200: '#ff8080',
          300: '#ff4d4d',
          400: '#ff2626',
          500: '#BB0000',
          600: '#990000',
          700: '#770000',
          800: '#550000',
          900: '#330000',
        },
        accent: {
          DEFAULT: '#FFD700',
          50: '#fffbe6',
          100: '#fff3b3',
          200: '#ffeb80',
          300: '#ffe34d',
          400: '#ffdd26',
          500: '#FFD700',
          600: '#ccac00',
          700: '#998100',
          800: '#665600',
          900: '#332b00',
        },
        dark: {
          DEFAULT: '#0A0F0D',
          surface: '#0D1A12',
          card: '#112118',
          border: '#1a3324',
          hover: '#1a3a24',
        },
        glass: {
          green: 'rgba(0, 102, 0, 0.08)',
          border: 'rgba(0, 102, 0, 0.2)',
        },
        threat: {
          green: '#22c55e',
          yellow: '#eab308',
          orange: '#f97316',
          red: '#ef4444',
        },
      },
      fontFamily: {
        display: ['Clash Display', 'sans-serif'],
        body: ['Cabinet Grotesk', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'counter': 'counter 2s ease-out',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(0, 102, 0, 0.2)' },
          '100%': { boxShadow: '0 0 20px rgba(0, 102, 0, 0.6)' },
        },
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(0, 102, 0, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 102, 0, 0.05) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Box-art palette: cream poster stock, brush-black ink, one hot red.
        paper: {
          DEFAULT: '#F2ECE1',
          dim: '#E4DCCC',
          line: '#C6BBA6',
        },
        ink: {
          DEFAULT: '#141210',
          soft: '#4C4640',
          faint: '#8A827A',
        },
        night: {
          DEFAULT: '#141210',
          deep: '#080706',
          light: '#252220',
        },
        blood: {
          DEFAULT: '#D6202B',
          bright: '#F0333F',
          dim: '#9E121B',
        },
      },
      fontFamily: {
        display: ['"Archivo Black"', 'Impact', 'ui-sans-serif', 'sans-serif'],
        arabic: ['Cairo', '"Noto Kufi Arabic"', 'ui-sans-serif', 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        label: ['Archivo', 'Inter', 'ui-sans-serif', 'sans-serif'],
      },
      boxShadow: {
        // Hard comic-panel offsets, never soft blurs.
        panel: '5px 5px 0 0 #141210',
        'panel-sm': '3px 3px 0 0 #141210',
        'panel-red': '5px 5px 0 0 #D6202B',
        lift: '0 12px 28px -14px rgba(20,18,16,0.55)',
      },
      keyframes: {
        'flip-in': {
          '0%': { transform: 'rotateY(90deg) scale(0.9)', opacity: '0' },
          '100%': { transform: 'rotateY(0deg) scale(1)', opacity: '1' },
        },
        'stamp-in': {
          '0%': { transform: 'scale(2.2) rotate(-8deg)', opacity: '0' },
          '60%': { transform: 'scale(0.95) rotate(-8deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(-8deg)', opacity: '1' },
        },
        'rise-in': {
          '0%': { transform: 'translateY(14px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'toast-in': {
          '0%': { transform: 'translateY(-20px) rotate(-1deg)', opacity: '0' },
          '100%': { transform: 'translateY(0) rotate(-1deg)', opacity: '1' },
        },
        'pop-in': {
          '0%': { transform: 'scale(0.6) rotate(-3deg)', opacity: '0' },
          '70%': { transform: 'scale(1.06) rotate(-1deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(-1.5deg)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px)' },
          '40%': { transform: 'translateX(6px)' },
          '60%': { transform: 'translateX(-4px)' },
          '80%': { transform: 'translateX(4px)' },
        },
      },
      animation: {
        'flip-in': 'flip-in 0.4s ease-out',
        'stamp-in': 'stamp-in 0.5s cubic-bezier(.36,1.6,.5,1)',
        'rise-in': 'rise-in 0.35s ease-out',
        'toast-in': 'toast-in 0.3s ease-out',
        'pop-in': 'pop-in 0.4s cubic-bezier(.36,1.6,.5,1)',
        shake: 'shake 0.4s ease-in-out',
      },
    },
  },
  plugins: [],
}

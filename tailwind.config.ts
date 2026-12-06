import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F4F0E8',
        ink: {
          DEFAULT: '#171717',
          50: '#F4F0E8',
          100: '#E7E2D6',
          400: '#8A8578',
          600: '#3F3C35',
          900: '#171717',
        },
        lime: {
          DEFAULT: '#D8F36A',
          dark: '#A8C23E',
        },
        burgundy: {
          DEFAULT: '#6B2438',
          light: '#8C3650',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        // Loader: ink fills the mark bottom-up, holds, then clears out the top.
        'vybe-fill': {
          '0%': { clipPath: 'inset(100% 0 0 0)' },
          '45%, 60%': { clipPath: 'inset(0 0 0 0)' },
          '100%': { clipPath: 'inset(0 0 100% 0)' },
        },
        'vybe-breathe': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.04)' },
        },
        'vybe-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
        'vybe-shuttle': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(300%)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
        'kenburns': {
          '0%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        marquee: 'marquee 26s linear infinite',
        'vybe-fill': 'vybe-fill 1.6s cubic-bezier(0.65, 0, 0.35, 1) infinite',
        'vybe-breathe': 'vybe-breathe 1.6s ease-in-out infinite',
        'vybe-pulse': 'vybe-pulse 1.4s ease-in-out infinite',
        'vybe-shuttle': 'vybe-shuttle 1.1s ease-in-out infinite',
        shake: 'shake 0.4s ease-in-out',
        kenburns: 'kenburns 7s ease-out forwards',
      },
      letterSpacing: {
        widest2: '0.22em',
      },
    },
  },
  plugins: [],
};

export default config;

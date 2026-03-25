import type { Config } from 'tailwindcss'

export default {
  theme: {
    extend: {
      fontFamily: {
        display: ['"Source Serif 4"', 'Georgia', 'serif'],
        body: ['Outfit', 'system-ui', 'sans-serif'],
      },
      colors: {
        fw: {
          utilitarian: { DEFAULT: '#9a7b2d', dim: '#c4a44e', glow: '#9a7b2d15' },
          deontology: { DEFAULT: '#456b8a', dim: '#7a9dba', glow: '#456b8a15' },
          virtue: { DEFAULT: '#4d7a4d', dim: '#7aaa7a', glow: '#4d7a4d15' },
          contract: { DEFAULT: '#6f5294', dim: '#9b82b8', glow: '#6f529415' },
          care: { DEFAULT: '#a05068', dim: '#c88a9c', glow: '#a0506815' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'glow-pulse': 'glowPulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.7' },
        },
      },
    },
  },
} satisfies Partial<Config>

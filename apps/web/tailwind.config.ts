import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Deep Space Mission Control palette
        void: '#020408',
        bg: '#06090F', // surface-0 / page canvas
        surface0: '#06090F',
        surface1: '#0C1220',
        surface2: '#121A2E',
        surface3: '#1A2440',
        orbit: '#3B82F6',
        'orbit-bright': '#60A5FA',
        glow: 'rgba(59,130,246,0.20)',
        pulse: '#22D3EE',
        success: '#22D3EE',
        danger: '#EF4444',
        warning: '#F59E0B',
        gold: '#EAB308',
        ink: '#F1F5F9', // text-primary
        secondary: '#94A3B8',
        muted: '#94A3B8', // text-secondary (kept name for compatibility)
        ghost: '#475569', // text-muted
        hairline: 'rgba(255,255,255,0.08)',
        active: 'rgba(59,130,246,0.40)',
      },
      fontFamily: {
        display: ['var(--font-space-grotesk)', 'system-ui', 'sans-serif'],
        body: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(59,130,246,0.20), 0 4px 32px rgba(0,0,0,0.4)',
        'glow-sm': '0 0 18px rgba(59,130,246,0.25)',
        glass: '0 0 0 1px rgba(255,255,255,0.02) inset, 0 4px 32px rgba(0,0,0,0.4)',
      },
      keyframes: {
        'pulse-dot': {
          '0%,100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.4', transform: 'scale(0.8)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        'glow-pulse': {
          '0%,100%': { boxShadow: '0 0 0 1px rgba(59,130,246,0.5), 0 0 24px rgba(59,130,246,0.35)' },
          '50%': { boxShadow: '0 0 0 1px rgba(59,130,246,0.7), 0 0 44px rgba(59,130,246,0.6)' },
        },
      },
      animation: {
        'pulse-dot': 'pulse-dot 1.6s ease-in-out infinite',
        'fade-up': 'fade-up 0.4s ease-out both',
        shimmer: 'shimmer 2.5s linear infinite',
        'glow-pulse': 'glow-pulse 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
export default config;

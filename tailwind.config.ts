/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        't7-dark': '#0a0a0f',
        't7-card': '#12121a',
        't7-border': '#1e1e2e',
        't7-gold': '#f5a623',
        't7-orange': '#ff6b35',
        't7-purple': '#8b5cf6',
        't7-cyan': '#06b6d4',
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-in': 'slideIn 0.4s ease-out',
        'coin-fly': 'coinFly 1s ease-out forwards',
        'flash': 'flash 0.5s ease-out',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(245, 166, 35, 0.3), 0 0 20px rgba(245, 166, 35, 0.1)' },
          '100%': { boxShadow: '0 0 20px rgba(245, 166, 35, 0.6), 0 0 60px rgba(245, 166, 35, 0.3)' },
        },
        slideIn: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        coinFly: {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '1' },
          '100%': { transform: 'translateY(-80px) scale(0.5)', opacity: '0' },
        },
        flash: {
          '0%': { backgroundColor: 'rgba(245, 166, 35, 0.3)' },
          '100%': { backgroundColor: 'transparent' },
        },
      },
    },
  },
  plugins: [],
};

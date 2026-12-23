export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nature: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        earth: {
          50: '#fdf8f6',
          100: '#f2e8e5',
          200: '#eaddd7',
          300: '#e0cec7',
          400: '#d2bab0',
          500: '#a38478',
          600: '#85665b',
          700: '#694e45',
          800: '#4f3931',
          900: '#382721',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'ag-sm': '0 2px 8px -2px rgba(0,0,0,0.06), 0 4px 16px -4px rgba(0,0,0,0.04)',
        'ag-md': '0 4px 12px -2px rgba(0,0,0,0.07), 0 8px 24px -4px rgba(0,0,0,0.05), 0 16px 48px -8px rgba(0,0,0,0.03)',
        'ag-lg': '0 8px 20px -4px rgba(0,0,0,0.08), 0 16px 40px -8px rgba(0,0,0,0.06), 0 32px 80px -16px rgba(0,0,0,0.04)',
        'ag-xl': '0 12px 28px -6px rgba(0,0,0,0.1), 0 24px 56px -12px rgba(0,0,0,0.07), 0 48px 100px -24px rgba(0,0,0,0.05)',
        'ag-hover': '0 16px 36px -6px rgba(0,0,0,0.12), 0 32px 64px -12px rgba(0,0,0,0.08), 0 48px 120px -24px rgba(0,0,0,0.05)',
        'ag-glow': '0 0 40px -10px rgba(22,163,74,0.15), 0 8px 24px -4px rgba(0,0,0,0.06)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'ag-float': 'agFloat 6s ease-in-out infinite',
        'ag-float-slow': 'agFloat 8s ease-in-out infinite',
        'ag-float-delayed': 'agFloat 6s ease-in-out 2s infinite',
        'ag-lift': 'agLift 0.3s ease-out forwards',
        'ag-pulse-glow': 'agPulseGlow 3s ease-in-out infinite',
        'dropdown-open': 'dropdownOpen 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        agFloat: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        agLift: {
          '0%': { transform: 'translateY(0) scale(1)' },
          '100%': { transform: 'translateY(-4px) scale(1.02)' },
        },
        agPulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px -5px rgba(22,163,74,0.1)' },
          '50%': { boxShadow: '0 0 40px -5px rgba(22,163,74,0.2)' },
        },
        dropdownOpen: {
          '0%': { opacity: '0', transform: 'scale(0.95) translateY(-10px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
      },
      transitionTimingFunction: {
        'ag-bounce': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
}

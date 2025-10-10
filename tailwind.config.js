/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Custom colors for horses
      colors: {
        'horse-red': '#ef4444',
        'horse-blue': '#3b82f6',
        'horse-green': '#10b981',
        'horse-yellow': '#f59e0b',
        'horse-purple': '#8b5cf6',
        'horse-pink': '#ec4899',
        'horse-indigo': '#6366f1',
        'horse-orange': '#f97316',
        'horse-teal': '#14b8a6',
        'horse-cyan': '#06b6d4',
        'horse-lime': '#84cc16',
        'horse-amber': '#f59e0b',
        'horse-emerald': '#10b981',
        'horse-rose': '#f43f5e',
        'horse-violet': '#8b5cf6',
        'horse-sky': '#0ea5e9',
        'horse-stone': '#78716c',
        'horse-neutral': '#737373',
        'horse-zinc': '#71717a',
        'horse-slate': '#64748b',
      },
      // Custom animations for horse movement
      animation: {
        'horse-run': 'horseRun 3s ease-in-out',
        'race-finish': 'raceFinish 0.5s ease-out',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        horseRun: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(calc(100% - 2rem))' },
        },
        raceFinish: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.2)' },
          '100%': { transform: 'scale(1)' },
        }
      },
      // Custom spacing for race track
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      }
    },
  },
  plugins: [],
}


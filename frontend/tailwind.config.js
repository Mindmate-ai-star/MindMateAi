/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // support class-based dark mode
  theme: {
    extend: {
      colors: {
        background: {
          light: '#F8FAFC',
          dark: '#0F172A', // Softer dark slate
        },
        card: {
          light: 'rgba(255, 255, 255, 0.7)',
          dark: 'rgba(30, 41, 59, 0.4)', // Softer card background
        },
        primary: {
          DEFAULT: '#34D399', // Peaceful Emerald Green
          hover: '#059669',
          glow: 'rgba(52, 211, 153, 0.15)',
        },
        accent: {
          DEFAULT: '#60A5FA', // Calming Sky Blue
          hover: '#2563EB',
          glow: 'rgba(96, 165, 250, 0.15)',
        },
        tealAccent: {
          DEFAULT: '#2DD4BF', // Soft Teal
          hover: '#0D9488',
        },
        text: {
          light: '#0F172A',
          dark: '#F1F5F9',
        },
        muted: {
          light: '#64748B',
          dark: '#94A3B8',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 3s infinite alternate',
        'spotlight': 'spotlight 2s ease .75s 1 forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-glow': {
          '0%': { boxShadow: '0 0 15px rgba(99, 102, 241, 0.2)' },
          '100%': { boxShadow: '0 0 30px rgba(168, 85, 247, 0.4)' },
        },
        spotlight: {
          "0%": {
            opacity: 0,
            transform: "translate(-72%, -62%) scale(0.5)",
          },
          "100%": {
            opacity: 1,
            transform: "translate(-50%,-40%) scale(1)",
          },
        }
      }
    },
  },
  plugins: [],
}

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
          dark: '#030712', // Very dark slate/navy
        },
        card: {
          light: 'rgba(255, 255, 255, 0.7)',
          dark: 'rgba(17, 24, 39, 0.4)',
        },
        primary: {
          DEFAULT: '#6366F1', // Indigo
          hover: '#4F46E5',
          glow: 'rgba(99, 102, 241, 0.15)',
        },
        accent: {
          DEFAULT: '#A855F7', // Purple
          hover: '#9333EA',
          glow: 'rgba(168, 85, 247, 0.15)',
        },
        tealAccent: {
          DEFAULT: '#06B6D4', // Teal/Cyan
          hover: '#0891B2',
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
        'spotlight': 'spotlight 2s ease-in-out infinite alternate',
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
          '0%': { opacity: '0.4', transform: 'scale(1)' },
          '100%': { opacity: '0.8', transform: 'scale(1.05)' },
        }
      }
    },
  },
  plugins: [],
}

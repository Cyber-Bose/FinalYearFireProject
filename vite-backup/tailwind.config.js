/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        darkBg: '#080B13',
        darkCard: 'rgba(22, 27, 48, 0.65)',
        darkBorder: 'rgba(255, 255, 255, 0.08)',
        lightBg: '#F3F4F6',
        lightCard: 'rgba(255, 255, 255, 0.75)',
        lightBorder: 'rgba(0, 0, 0, 0.06)',
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'sans-serif'],
      },
      animation: {
        'pulse-glow-safe': 'pulseGlowSafe 2s infinite',
        'pulse-glow-warn': 'pulseGlowWarn 2s infinite',
        'pulse-glow-alert': 'pulseGlowAlert 1.5s infinite',
        'shake': 'shake 0.4s infinite',
        'flicker': 'flicker 0.8s ease-in-out infinite alternate',
        'rising-particle-1': 'rise 2s ease-in-out infinite',
        'rising-particle-2': 'rise 2.5s ease-in-out infinite 0.5s',
        'rising-particle-3': 'rise 1.8s ease-in-out infinite 1s',
      },
      keyframes: {
        pulseGlowSafe: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.2)' },
          '50%': { boxShadow: '0 0 15px rgba(16, 185, 129, 0.4)', borderColor: 'rgba(16, 185, 129, 0.5)' },
        },
        pulseGlowWarn: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.2)' },
          '50%': { boxShadow: '0 0 15px rgba(245, 158, 11, 0.4)', borderColor: 'rgba(245, 158, 11, 0.5)' },
        },
        pulseGlowAlert: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(239, 68, 68, 0.2)', borderColor: 'rgba(239, 68, 68, 0.3)' },
          '50%': { boxShadow: '0 0 25px rgba(239, 68, 68, 0.7)', borderColor: 'rgba(239, 68, 68, 0.8)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-3px) rotate(-0.5deg)' },
          '75%': { transform: 'translateX(3px) rotate(0.5deg)' },
        },
        flicker: {
          '0%': { transform: 'scale(1) rotate(-1deg)', opacity: '0.85' },
          '100%': { transform: 'scale(1.1) rotate(1deg)', opacity: '1' },
        },
        rise: {
          '0%': { transform: 'translateY(15px) scale(0.6)', opacity: '0' },
          '20%': { opacity: '0.6' },
          '80%': { opacity: '0.4' },
          '100%': { transform: 'translateY(-25px) scale(1.3)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}

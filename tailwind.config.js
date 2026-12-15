/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      opacity: Object.fromEntries(Array.from({ length: 101 }, (_, i) => [i, String(i / 100)])),
      colors: {
        cream: {
          DEFAULT: '#FAF3E0',
          deep: '#F0E4C9',
          warm: '#E7D7B5',
        },
        sage: {
          DEFAULT: '#8FA893',
          light: '#A8C0A9',
          deep: '#6C8873',
          dark: '#4E6A55',
        },
        dusk: {
          DEFAULT: '#231E30',
          soft: '#2F2A3F',
          deep: '#191524',
          mist: '#3A3350',
        },
        wood: {
          DEFAULT: '#5C4033',
          light: '#7A5A45',
          dark: '#422C22',
        },
        ink: '#3B2D2A',
        gold: '#E8B44B',
        star: '#C9B6E4',
        rose: '#E2A0A0',
      },
      fontFamily: {
        pixel: ['Silkscreen', 'ui-monospace', 'monospace'],
        sans: ['Nunito', 'ui-rounded', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        cozy: '1rem',
      },
      boxShadow: {
        cozy: '0 18px 40px -18px rgba(35,30,48,0.55), inset 0 1px 0 rgba(250,243,224,0.18)',
        float: '0 24px 60px -20px rgba(25,21,36,0.7)',
        innerwood: 'inset 0 0 0 1px rgba(92,64,51,0.85)',
        glow: '0 0 0 1px rgba(250,243,224,0.16), 0 10px 30px -12px rgba(0,0,0,0.6)',
      },
      keyframes: {
        floaty: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        breathe: {
          '0%,100%': { opacity: '0.65' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        floaty: 'floaty 4s ease-in-out infinite',
        shimmer: 'shimmer 6s linear infinite',
        breathe: 'breathe 3.4s ease-in-out infinite',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};

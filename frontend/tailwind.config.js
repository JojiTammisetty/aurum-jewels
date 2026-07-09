/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'pure-white': '#111111', /* Mapped to Black for text */
        'champagne': '#D4AF37', /* Champagne Gold */
        'champagne-light': '#E6C76A', /* Warm Gold */
        'champagne-dark': '#B8960C',
        'matte-black': '#F5F2ED', /* Mapped to Ivory White for backgrounds */
        'off-black': '#FFFFFF', /* Pure White for secondary backgrounds */
        'deep-black': '#FAFAFA',
        'light-grey': '#777777', /* Darker gray for readability on light background */
        'mid-grey': '#555555',
        'warm-white': '#111111', /* Mapped to black */
        'gold-shimmer': '#E6C76A',
      },
      fontFamily: {
        'display': ['"Playfair Display"', 'serif'],
        'heading': ['"Bodoni Moda"', 'serif'],
        'body': ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        'hero': 'clamp(3.5rem, 10vw, 9rem)',
        'display': 'clamp(2.5rem, 6vw, 6rem)',
        'headline': 'clamp(2rem, 4vw, 4rem)',
        'subhead': 'clamp(1.25rem, 2.5vw, 2rem)',
      },
      letterSpacing: {
        'luxury': '0.2em',
        'ultra': '0.4em',
        'wide-xl': '0.15em',
      },
      animation: {
        'shimmer': 'shimmer 3s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'ticker': 'ticker 30s linear infinite',
        'pulse-gold': 'pulse-gold 2s ease-in-out infinite',
        'fade-in': 'fadeIn 1s ease forwards',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'pulse-gold': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(212,175,55,0.4)' },
          '50%': { boxShadow: '0 0 0 12px rgba(212,175,55,0)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #B8960C 0%, #D4AF37 35%, #E6C76A 50%, #D4AF37 65%, #B8960C 100%)',
        'hero-gradient': 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.85) 100%)',
        'card-gradient': 'linear-gradient(180deg, transparent 40%, rgba(255, 255, 255, 0.85) 100%)',
      },
      transitionDuration: {
        '400': '400ms',
        '600': '600ms',
        '800': '800ms',
        '1200': '1200ms',
      },
      transitionTimingFunction: {
        'luxury': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      aspectRatio: {
        '3/4': '3 / 4',
        '4/5': '4 / 5',
        '2/3': '2 / 3',
      },
    },
  },
  plugins: [],
}

export default {content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      colors: {
        // Jungle green — links, highlights, selected states
        brand: {
          50: '#eaf8f3',
          100: '#cdeee3',
          200: '#9fdcc7',
          300: '#66c5a6',
          400: '#3db592',
          500: '#29ab87',
          600: '#1c8566',
          700: '#176b53',
          800: '#155744',
          900: '#124838',
        },
        // Forest green — text, primary buttons AND dark surfaces (hero, footer, final CTA)
        ink: {
          DEFAULT: '#174d2c',
          soft: '#3f5f4a',
          muted: '#5e7766',
        },
        paper: '#ffffff',
        // Pumpkin orange — sparing accent for key calls to action
        signal: '#ff7518',
        pumpkin: { 50: '#fff3ea', 500: '#ff7518', 600: '#e5620a', 700: '#b84c05', 900: '#2b1302' },
        line: '#e3ebe6',
        canvas: '#f3f8f5',
        accent: {
          50: '#eef5fc',
          100: '#d9e9f8',
          600: '#1f6fb2',
          700: '#1a5c93',
        },
        success: { 50: '#e8f6ee', 600: '#1a8a50', 700: '#11693f' },
        warning: { 50: '#fdf4e3', 600: '#b86e00', 700: '#8a5300' },
        danger: { 50: '#fdf0f0', 600: '#c53030', 700: '#a3262a' },
        tint: {
          sky: '#e8f2fb',
          'sky-ink': '#1f6fb2',
          sand: '#fbf3e4',
          'sand-ink': '#9a5d00',
          rose: '#fbedef',
          'rose-ink': '#b3394b',
          coral: '#fdeee8',
          'coral-ink': '#b4472a',
          lilac: '#f0eefa',
          'lilac-ink': '#5b4bb0',
          mint: '#eaf8f3',
          'mint-ink': '#176b53',
        },
      },
      fontFamily: {
        sans: ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(6, 43, 32, 0.04), 0 8px 24px -12px rgba(6, 43, 32, 0.12)',
        lift: '0 1px 2px rgba(6, 43, 32, 0.05), 0 20px 44px -18px rgba(6, 43, 32, 0.22)',
      },
    },
  },
};

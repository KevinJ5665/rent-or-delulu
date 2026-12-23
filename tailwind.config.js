/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        paper: {
          bg: '#F6F4EF',
          card: '#FFFFFF',
          subtle: '#EFECE5',
          border: '#E3DDD3',
          ink: '#141413',
          muted: '#635E57'
        },
        studio: {
          bg: '#0E0F11',
          card: '#17191D',
          subtle: '#1E2127',
          border: '#272B33',
          ink: '#F2EFE9',
          muted: '#9A968E'
        },
        accent: {
          day: '#C84B31',
          night: '#E06244'
        }
      }
    }
  },
  plugins: []
};

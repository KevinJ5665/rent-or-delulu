/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Newsreader"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif']
      },
      colors: {
        stone: {
          canvas: '#F4F3EF',
          surface: '#FAF9F6',
          well: '#EBE9E3',
          rule: '#D8D5CD',
          strong: '#B5B0A4'
        },
        ink: {
          primary: '#181918',
          secondary: '#4E504D',
          muted: '#6F726E'
        },
        forest: {
          canvas: '#111312',
          surface: '#181B19',
          well: '#212523',
          rule: '#2E3330',
          strong: '#454C48',
          ink: '#EEEDE8',
          secondary: '#B2B6B0',
          muted: '#868B85'
        },
        pine: {
          DEFAULT: '#1B4D3E',
          hover: '#143A2F',
          tint: '#E6EFEA',
          light: '#3E8E72',
          darkbtn: '#23634F',
          darkhover: '#2B775F',
          darktint: '#192D26'
        },
        verdict: {
          exactText: '#1B5E3A',
          exactBg: '#E6F0EA',
          exactDarkText: '#8CD4AE',
          exactDarkBg: '#172A20',
          closeText: '#234E70',
          closeBg: '#E7EEF4',
          closeDarkText: '#9AC4E6',
          closeDarkBg: '#182530',
          midText: '#7D4C10',
          midBg: '#F4ECDF',
          midDarkText: '#E2BA82',
          midDarkBg: '#2B2217',
          farText: '#942828',
          farBg: '#F5E7E7',
          farDarkText: '#E7A0A0',
          farDarkBg: '#2E1A1A'
        }
      }
    }
  },
  plugins: []
};

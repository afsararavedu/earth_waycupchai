/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        earth: {
          dark:   '#1B3A2D',
          mid:    '#2D6A4F',
          light:  '#52B788',
          pale:   '#B7E4C7',
          cream:  '#F8F5EE',
          tan:    '#E8DCC8',
        },
        soil: {
          dark:   '#5C3317',
          mid:    '#8B5E3C',
          light:  '#C4A882',
          sand:   '#F0E6D3',
        },
        waycup: {
          orange: '#D4621A',
          light:  '#E8834A',
          maroon: '#5C1A1A',
        },
        source: {
          fao:    '#0066CC',
          cgiar:  '#00A651',
          iwmi:   '#0099CC',
          nasa:   '#0B3D91',
          isric:  '#8B4513',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Merriweather', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}

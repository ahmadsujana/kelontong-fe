import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        pastel: {
          pink: '#FFE1E6',
          blue: '#E1F0FF',
          green: '#E1FFE6',
          yellow: '#FFF9E1',
          purple: '#F0E1FF',
          orange: '#FFE8E1',
          mint: '#E1FFF0',
          lavender: '#F5E1FF',
        },
        primary: {
          50: '#FFF9E1',
          100: '#FFE8E1',
          200: '#FFE1E6',
          300: '#F0E1FF',
          400: '#E1F0FF',
          500: '#E1FFE6',
          600: '#E1FFF0',
          700: '#F5E1FF',
          800: '#FFE1E6',
          900: '#FFF9E1',
        }
      },
    },
  },
  plugins: [],
}
export default config
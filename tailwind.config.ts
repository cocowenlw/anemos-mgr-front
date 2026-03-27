import type { Config } from 'tailwindcss'
import tailwindcssAnimate from 'tailwindcss-animate'

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1677FF',
          dark: '#0958D9',
          light: '#4096FF',
        },
        surface: {
          DEFAULT: '#F5F5F5',
          white: '#FFFFFF',
          light: '#FAFAFA',
        },
        accent: {
          success: '#52C41A',
          warning: '#FAAD14',
          danger: '#FF4D4F',
          info: '#1677FF',
        },
      },
      fontFamily: {
        sans: ['"PingFang SC"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontSize: {
        heading: ['24px', { lineHeight: '1.3', fontWeight: '600' }],
        subheading: ['16px', { lineHeight: '1.5', fontWeight: '500' }],
        body: ['14px', { lineHeight: '1.6', fontWeight: '400' }],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [tailwindcssAnimate],
}

export default config

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#02040b',
        night: {
          950: '#050813',
          900: '#0a1020',
          800: '#101830',
          700: '#18223f',
        },
        brand: {
          DEFAULT: '#2f6bff',
          soft: '#6c9bff',
          deep: '#1d4fd8',
        },
        violet: { quest: '#8b5cf6' },
        cyan: { quest: '#22d3ee' },
        ice: '#a5f3fc',
        gain: '#34d399',
        loss: '#fb7185',
        ink: {
          DEFAULT: '#f4f8ff',
          2: '#c4d0ea',
          muted: '#8493b4',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Menlo', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(165,243,252,0.35), 0 0 34px -2px rgba(47,107,255,0.7), 0 0 80px -10px rgba(34,211,238,0.35)',
        card: '0 24px 60px -24px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.06)',
      },
      maxWidth: {
        page: '1240px',
      },
    },
  },
  plugins: [],
}

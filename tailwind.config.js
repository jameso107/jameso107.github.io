/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Brand colors from the SYZYGY.services Design System (tokens.json),
      // values unchanged. The system is dark-only, so the light page supplies
      // its own ground (bg, ink, muted) and uses the system's deeper tokens
      // (violet-500, purple-600, sky) wherever text must stay readable on it.
      colors: {
        syz: {
          bg: '#f0edfe', // light ground: violet mist (between violet-50 and violet-100)
          ink: '#0f172a',
          muted: '#475569',
          'muted-2': '#64748b',
          violet: '#a78bfa',
          'violet-300': '#c4b5fd',
          'violet-500': '#8b5cf6',
          'purple-600': '#9333ea',
          sky: '#0ea5e9',
          'sky-400': '#38bdf8',
          'sky-600': '#0284c7',
          cyan: '#22d3ee',
          pink: '#ec4899',
          rose: '#f43f5e',
          blue: '#3b82f6',
          emerald: '#10b981',
          amber: '#f59e0b',
        },
      },
      animation: {
        'star-movement-bottom': 'star-movement-bottom linear infinite alternate',
        'star-movement-top': 'star-movement-top linear infinite alternate',
      },
      keyframes: {
        'star-movement-bottom': {
          '0%': { transform: 'translate(0%, 0%)', opacity: '1' },
          '100%': { transform: 'translate(-100%, 0%)', opacity: '0' },
        },
        'star-movement-top': {
          '0%': { transform: 'translate(0%, 0%)', opacity: '1' },
          '100%': { transform: 'translate(100%, 0%)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
  // hover: utilities only apply on devices that can really hover. On phones a
  // tap otherwise leaves cards stuck in their hover state (lifted, scaled,
  // recoloured) until the next tap somewhere else.
  future: {
    hoverOnlyWhenSupported: true,
  },
}


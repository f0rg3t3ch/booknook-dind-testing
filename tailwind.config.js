/** @type {import('tailwindcss').Config} */
// Colours are CSS variables set per mood and light/dark by src/moods.js,
// so one class (`bg-surface`) is right in all ten looks.
const v = (name) => `var(--${name})`
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: v('primary'),
        'on-primary': v('on-primary'),
        'primary-container': v('primary-container'),
        'on-primary-container': v('on-primary-container'),
        secondary: v('secondary'),
        tertiary: v('tertiary'),
        background: v('background'),
        surface: v('surface'),
        ink: { DEFAULT: v('ink'), soft: v('ink-soft') },
        outline: v('outline'),
      },
      fontFamily: {
        display: ['Fredoka', 'ui-rounded', 'system-ui', 'sans-serif'],
        sans: ['Nunito', 'ui-rounded', 'system-ui', 'sans-serif'],
      },
      // The app's Material shapes: 12 / 18 / 26 / 32 dp.
      borderRadius: { sm: '12px', md: '18px', lg: '26px', xl: '32px' },
      // Shadows: `soft` sits a card on the page, `lift` floats a window or a hovered button,
      // `glow` is the mood's own colour lit from under a primary button or focused mood.
      boxShadow: {
        soft: '0 1px 2px rgb(0 0 0 / 0.08), 0 8px 24px -12px rgb(0 0 0 / 0.22)',
        lift: '0 2px 6px rgb(0 0 0 / 0.10), 0 24px 56px -24px rgb(0 0 0 / 0.38)',
        glow: '0 0 0 1px color-mix(in srgb, var(--primary) 30%, transparent), 0 12px 32px -10px color-mix(in srgb, var(--primary) 55%, transparent)',
      },
      // Fluid display sizes: 1.5rem-ish on a phone, growing with the viewport, capped on large screens.
      fontSize: {
        'display-xl': ['clamp(2.75rem, 1.6rem + 5vw, 5.5rem)', { lineHeight: '1.02', letterSpacing: '-0.02em' }],
        'display-lg': ['clamp(2.25rem, 1.4rem + 3.5vw, 4rem)', { lineHeight: '1.06', letterSpacing: '-0.015em' }],
        'display-md': ['clamp(1.75rem, 1.3rem + 1.8vw, 2.75rem)', { lineHeight: '1.12', letterSpacing: '-0.01em' }],
      },
      // Vertical rhythm between sections: `py-section` / `py-section-sm`, and the gap between blocks.
      spacing: {
        section: 'clamp(3.5rem, 2.25rem + 6vw, 8rem)',
        'section-sm': 'clamp(2rem, 1.5rem + 3vw, 4.5rem)',
      },
      transitionTimingFunction: {
        // Decelerating curve for things arriving on screen (reveal, carousel snaps).
        arrive: 'var(--ease-arrive)',
      },
    },
  },
  plugins: [],
}

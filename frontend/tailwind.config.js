/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        /* ── Kens Events Semantic Design Tokens ── */
        canvas: 'var(--color-bg)',
        'canvas-alt': 'var(--color-bg-alt)',
        surface: 'var(--color-surface)',
        'surface-elevated': 'var(--color-surface-elevated)',
        ink: 'var(--color-ink)',
        'ink-secondary': 'var(--color-ink-secondary)',
        'ink-muted': 'var(--color-ink-muted)',
        line: 'var(--color-border)',
        'line-strong': 'var(--color-border-strong)',
        brand: {
          DEFAULT: 'var(--color-brand)',
          deep: 'var(--color-brand-deep)',
          soft: 'var(--color-brand-soft)',
          ink: 'var(--color-brand-ink)',
        },
        champagne: {
          line: 'var(--color-gold-line)',
          text: 'var(--color-gold-text)',
        },
        status: {
          success: 'var(--color-success)',
          'success-bg': 'var(--color-success-bg)',
          warning: 'var(--color-warning)',
          'warning-bg': 'var(--color-warning-bg)',
          error: 'var(--color-error)',
          'error-bg': 'var(--color-error-bg)',
          info: 'var(--color-info)',
          'info-bg': 'var(--color-info-bg)',
        },

        /* ── Legacy aliases mapped to Kens Events tokens so existing pages stay harmonious until redesigned ── */
        gold: {
          DEFAULT: 'var(--color-brand)',
          light: 'var(--color-brand-deep)',
          bright: 'var(--color-gold-text)',
          pale: 'var(--color-brand-soft)',
          dark: '#0F4C33',
        },
        cream: {
          DEFAULT: 'var(--color-bg)',
          dark: 'var(--color-bg-alt)',
          mid: 'var(--color-border)',
        },
        luxury: {
          bg: 'var(--color-bg)',
          surface: 'var(--color-surface)',
          card: 'var(--color-surface)',
          section: 'var(--color-bg-alt)',
          border: 'var(--color-border)',
          dark: '#101412',
        },
        rich: {
          900: '#101412',
          800: '#141916',
          700: '#171D1A',
          600: '#1E2622',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Noto Serif Tamil"', 'Georgia', 'serif'],
        sans: ['Inter', '"Noto Sans Tamil"', 'system-ui', '-apple-system', 'sans-serif'],
        poppins: ['Inter', '"Noto Sans Tamil"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        sheet: '20px',
      },
      boxShadow: {
        elevated: 'var(--shadow-elevated)',
        luxury: 'var(--shadow-elevated)',
        'luxury-lg': 'var(--shadow-elevated)',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
        calm: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      screens: {
        xs: '360px',
      },
    },
  },
  plugins: [],
};

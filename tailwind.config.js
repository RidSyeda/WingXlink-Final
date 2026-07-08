/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Caramel Powder — soft backgrounds, cards, warm highlights.
        caramel: {
          DEFAULT: '#EDBA97',
          light: '#F6DDCB',
          dark: '#E49763',
        },
        // Orange Luster — primary CTA buttons, active states, key accents.
        luster: {
          DEFAULT: '#E17426',
          light: '#E8965C',
          dark: '#B15819',
        },
        // Persian Plum — reserved for danger/destructive UI only (reject, delete, withdraw).
        plum: {
          DEFAULT: '#701B15',
          light: '#8A2A22',
          dark: '#4E120D',
        },
        // Aspiring Blue — secondary backgrounds, panels, subtle sections.
        aspire: {
          DEFAULT: '#A4C0C1',
          light: '#C8D9DA',
          dark: '#80A7A8',
        },
        // Midnight Green — main dark brand color: navigation, footer, hero backgrounds, body text.
        midnight: {
          DEFAULT: '#0A4152',
          light: '#116C89',
          dark: '#052129',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(10, 65, 82, 0.08), 0 2px 8px rgba(10, 65, 82, 0.10)',
        'card-hover': '0 8px 24px rgba(10, 65, 82, 0.18)',
        panel: '0 4px 20px rgba(10, 65, 82, 0.14)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      backgroundImage: {
        'midnight-gradient': 'linear-gradient(135deg, #116C89 0%, #052129 100%)',
        // Used for the hiring-manager auth hero panel — a distinct brand-dark gradient,
        // separate from `plum-gradient` which stays reserved for danger/urgent states.
        'hiring-gradient': 'linear-gradient(135deg, #0A4152 0%, #052129 100%)',
        // Persian Plum gradient — danger/urgent states only (live recording indicator,
        // Landing's audience-toggle background). Restored to true brand plum tones.
        'plum-gradient': 'linear-gradient(135deg, #8A2A22 0%, #4E120D 100%)',
      },
    },
  },
  plugins: [],
}

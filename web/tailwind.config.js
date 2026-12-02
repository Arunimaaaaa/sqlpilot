/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        app: 'var(--bg)',
        surface: 'var(--surface)',
        surface2: 'var(--surface-2)',
        ink: 'var(--text)',
        ink2: 'var(--text-2)',
        ink3: 'var(--text-3)',
        line: 'var(--border)',
        line2: 'var(--border-2)',
        accent: 'var(--accent)',
        accentweak: 'var(--accent-weak)',
        accenttext: 'var(--accent-text)',
        ok: 'var(--ok)',
        okweak: 'var(--ok-weak)',
        okline: 'var(--ok-border)',
        danger: 'var(--danger)',
        dangerweak: 'var(--danger-weak)',
        dangertext: 'var(--danger-text)',
        warn: 'var(--warn)',
        warnweak: 'var(--warn-weak)',
        warnline: 'var(--warn-border)',
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0284c7',
          600: '#0369a1',
          700: '#075985',
          900: '#0c4a6e',
        }
      }
    },
  },
  plugins: [],
};

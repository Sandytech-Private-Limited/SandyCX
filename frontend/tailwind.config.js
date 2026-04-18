/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: { 50: '#ecfeff', 100: '#cffafe', 200: '#a5f3fc', 300: '#67e8f9', 400: '#22d3ee', 500: '#0e7490', 600: '#0e7490', 700: '#0e6478', 800: '#155e75', 900: '#083344' },
        surface: { DEFAULT: '#ffffff', muted: '#f8fafc', inverse: '#0f172a' },
        content: { DEFAULT: '#0f172a', muted: '#64748b', inverse: '#f8fafc' },
        channel: { chat: '#8b5cf6', whatsapp: '#22c55e', email: '#3b82f6', voice: '#f59e0b', sms: '#ec4899' },
        sentiment: { positive: '#22c55e', neutral: '#94a3b8', negative: '#ef4444', frustrated: '#dc2626' },
      },
      fontFamily: {
        display: ['"Sora"', 'sans-serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        game: {
          bg: '#0f172a', // slate-900
          text: '#f8fafc', // slate-50
          primary: '#4f46e5', // indigo-600
          secondary: '#10b981', // emerald-500
          accent: '#f59e0b', // amber-500
          danger: '#ef4444', // red-500
          card: '#1e293b', // slate-800
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

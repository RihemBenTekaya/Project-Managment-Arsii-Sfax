/** @type {import('tailwindcss').Config} */
module.exports = {
  // On indique à Tailwind où chercher les classes dans le projet
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // toutes tes pages/components React
  ],
  
  // Mode sombre (false = désactivé)
  darkMode: false, // ou 'media' ou 'class'

  theme: {
    extend: {
      // Tu peux ajouter tes couleurs personnalisées ici si besoin
      colors: {
        primary: '#16a34a',
        'primary-dark': '#065f46',
        'primary-light': '#dcfce7',
        secondary: '#9333ea',
        danger: '#dc2626',
        warning: '#f59e0b',
        info: '#3b82f6',
      },
      borderRadius: {
        DEFAULT: '0.5rem',
      },
      boxShadow: {
        md: '0 4px 6px -1px rgba(0,0,0,0.1)',
      },
    },
  },
  plugins: [],
};

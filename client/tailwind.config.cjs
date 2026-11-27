module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#4f46e5', // indigo-600
        matched: '#10b981', // emerald-500
        weak: '#f59e0b', // amber-500
        hidden: '#2563eb', // blue-600
        missing: '#ef4444', // red-500
      },
    },
  },
  plugins: [],
};

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base path для GitHub Pages (проект по адресу https://USERNAME.github.io/homework-tracker/)
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/homework-tracker/' : '/',
  plugins: [react()],
  // Не сканировать чужие проекты в корне (chaos-brawlers/ использует three.js с CDN).
  optimizeDeps: {
    entries: ['index.html', 'src/main.tsx'],
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
}));

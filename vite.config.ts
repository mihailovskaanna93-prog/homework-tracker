import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base path для Cloudflare Pages: страница находится в корне домена (homework-tracker.pages.dev)
export default defineConfig({
  base: '/',
  plugins: [react()],
  // Не сканировать чужие проекты в корне (chaos-brawlers/ использует three.js с CDN).
  optimizeDeps: {
    entries: ['index.html', 'src/main.tsx'],
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});

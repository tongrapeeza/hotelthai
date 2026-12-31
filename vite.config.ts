import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  // GitHub Pages project site URL: https://tongrapeeza.github.io/hotelthai/
  // `vite dev` runs in development mode and stays at http://localhost:5173/
  base: mode === 'production' ? '/hotelthai/' : '/',
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
  preview: {
    port: 4173,
    host: true,
  },
}));

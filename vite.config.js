import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' garantiza rutas relativas 100% compatibles con cualquier subruta de GitHub Pages
export default defineConfig({
  base: './',
  plugins: [react()],
});

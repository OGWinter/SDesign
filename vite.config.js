import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const hasSkyWebp = fs.existsSync(path.resolve(__dirname, 'public/sky.webp'));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __HAS_SKY_WEBP__: JSON.stringify(hasSkyWebp),
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion': ['gsap', 'lenis'],
        },
      },
    },
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
    port: 5173,
    watch: {
      ignored: ['**/public/certificates/**'],
    },
  },
  preview: {
    host: 'localhost',
    port: 4173,
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'motion-vendor': ['framer-motion'],
          'gsap-vendor': ['gsap'],
          'icons-vendor': ['lucide-react'],
        },
      },
    },
  },
});
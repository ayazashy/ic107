import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/ic107/',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          chapters: ['./src/data/chapters.ts'],
          questions: ['./src/data/questions/index.ts'],
        },
      },
    },
  },
});

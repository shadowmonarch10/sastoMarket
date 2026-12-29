import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      // Lets the frontend call /api/... directly during dev without CORS pain.
      '/api': 'http://localhost:5001',
    },
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const demo = (file: string) => resolve(__dirname, 'src/demo', file);

export default defineConfig({
  base: '/demo/tccos/',
  envDir: resolve(__dirname, 'no-env'), // the product's settings are never read
  publicDir: false,
  define: { 'import.meta.env.VITE_GOOGLE_MAPS_API_KEY': '"demo"', 'import.meta.env.VITE_BACKEND_URL': '""' },
  resolve: {
    alias: [
      { find: '@vis.gl/react-google-maps', replacement: demo('map.tsx') },
      { find: 'socket.io-client', replacement: demo('socket.ts') },
      { find: '@zxing/library', replacement: demo('scanner.ts') },
      { find: /^.*\/MapRadiusCircle$/, replacement: demo('map.tsx') },
    ],
  },
  plugins: [react()],
  build: { sourcemap: false, target: 'es2022', chunkSizeWarningLimit: 1500 },
});

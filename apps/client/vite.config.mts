/// <reference types='vitest' />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import { nxCopyAssetsPlugin } from '@nx/vite/plugins/nx-copy-assets.plugin';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/client',
  server: {
    port: 4200,
    host: 'localhost',
    proxy: {
      '/api/supervised-learning': {
        target: 'http://localhost:3010',
        changeOrigin: true,
        secure: false,
      },
      '/api/continuous-hopfield': {
        target: 'http://localhost:3020',
        changeOrigin: true,
        secure: false,
      },
      '/api/tsp': {
        target: 'http://localhost:3030',
        changeOrigin: true,
        secure: false,
      },
      '/api/q-learning': {
        target: 'http://localhost:3040',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  preview: {
    port: 4200,
    host: 'localhost',
  },
  plugins: [react(), nxViteTsPaths(), nxCopyAssetsPlugin(['*.md'])],
  // Uncomment this if you are using workers.
  // worker: {
  //   plugins: () => [ nxViteTsPaths() ],
  // },
  build: {
    outDir: '../../dist/apps/client',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
}));

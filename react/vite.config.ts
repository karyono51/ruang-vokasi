import { defineConfig } from 'vite';
// Satu berkas bernama tetap (tanpa hash): up.sh hanya menimpa, versi diatur tools/rilis.mjs
export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019',
    lib: { entry: 'src/app/main.tsx', formats: ['iife'], name: 'PklPetaLib', fileName: () => 'pkl-peta-react.js' } },
});

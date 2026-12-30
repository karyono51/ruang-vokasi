import { defineConfig } from 'vite';
// Tanpa React, dimuat langsung oleh index.html: menghasilkan js/kunci-absen.js.
export default defineConfig({
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019',
    lib: { entry: 'src/app/kunci-absen.ts', formats: ['iife'], name: 'KunciAbsen', fileName: () => 'kunci-absen.js' } },
});

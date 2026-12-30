import { defineConfig } from 'vite';
// Tanpa React, dimuat langsung oleh index.html: menghasilkan js/arsip-absen.js.
export default defineConfig({
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019',
    lib: { entry: 'src/app/arsip-absen.ts', formats: ['iife'], name: 'ArsipAbsen', fileName: () => 'arsip-absen.js' } },
});

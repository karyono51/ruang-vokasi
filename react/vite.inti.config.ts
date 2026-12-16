import { defineConfig } from 'vite';
// Bundel ketiga: perhitungan murni, tanpa React. Menjadi global PklInti, dimuat langsung oleh index.html.
export default defineConfig({
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019',
    lib: { entry: 'src/features/pkl/inti.ts', formats: ['iife'], name: 'PklInti', fileName: () => 'pkl-inti.js' } },
});

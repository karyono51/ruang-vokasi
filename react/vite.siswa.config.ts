import { defineConfig } from 'vite';
// Bundel kedua, khusus layar siswa (tanpa Leaflet). Berkas bernama tetap seperti pkl-peta-react.js.
export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019',
    lib: { entry: 'src/app/main-siswa.tsx', formats: ['iife'], name: 'PklSiswaLib', fileName: () => 'pkl-siswa-react.js' } },
});

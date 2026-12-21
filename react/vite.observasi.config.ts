import { defineConfig } from 'vite';
// Bundel ketujuh: daftar Observasi, dimuat malas oleh js/observasi.js. Global ObservasiReact.
export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019',
    lib: { entry: 'src/app/main-observasi.tsx', formats: ['iife'], name: 'ObservasiLib', fileName: () => 'observasi-react.js' } },
});

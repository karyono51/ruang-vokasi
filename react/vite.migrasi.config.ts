import { defineConfig } from 'vite';
// Menu React-TS (Admin), dimuat malas oleh js/judul-menu.js. Global MigrasiReact.
export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019',
    lib: { entry: 'src/app/main-migrasi.tsx', formats: ['iife'], name: 'MigrasiLib', fileName: () => 'migrasi-react.js' } },
});

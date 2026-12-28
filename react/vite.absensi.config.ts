import { defineConfig } from 'vite';
// Bundel Absensi, dimuat malas oleh js/absensi.js. Global AbsensiReact.
export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019',
    lib: { entry: 'src/app/main-absensi.tsx', formats: ['iife'], name: 'AbsensiLib', fileName: () => 'absensi-react.js' } },
});

import { defineConfig } from 'vite';
// Bundel keempat: layar Alumni (tanpa Leaflet), dimuat malas oleh js/alumni.js. Global AlumniReact.
export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019',
    lib: { entry: 'src/app/main-alumni.tsx', formats: ['iife'], name: 'AlumniLib', fileName: () => 'alumni-react.js' } },
});

import { defineConfig } from 'vite';
// Bundel kelima: layar Akademik (daftar dan dasbor guru, rombel), dimuat malas oleh js/akademik.js. Global AkademikReact.
export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019',
    lib: { entry: 'src/app/main-akademik.tsx', formats: ['iife'], name: 'AkademikLib', fileName: () => 'akademik-react.js' } },
});

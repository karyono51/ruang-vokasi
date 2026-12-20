import { defineConfig } from 'vite';
// Bundel keenam: kartu daftar LKPD per kelas, dimuat malas oleh js/lkpd-mode.js. Global LkpdReact.
export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019',
    lib: { entry: 'src/app/main-lkpd.tsx', formats: ['iife'], name: 'LkpdLib', fileName: () => 'lkpd-react.js' } },
});

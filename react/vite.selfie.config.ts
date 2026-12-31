import { defineConfig } from 'vite';
// Absen selfie kelas: layar lama dan sambungannya (dulu js/absen-selfie.js tulisan tangan). Tidak diperkecil agar terbaca.
// strict:false dan treeshake:false menjaga perilaku sama dengan skrip lama.
export default defineConfig({
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019', minify: false, copyPublicDir: false,
    lib: { entry: 'src/features/absen-selfie/app/index.ts', formats: ['iife'], name: 'AbsenSelfie', fileName: () => 'absen-selfie.js' },
    rollupOptions: { treeshake: false, output: { strict: false, banner: '/* Hasil build. Sumber: react/src/features/absen-selfie/app/index.ts */' } } },
});

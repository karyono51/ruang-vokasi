import { defineConfig } from 'vite';
// Bundel layar PKL (tanpa React). Tidak diperkecil agar nama fungsi tetap terbaca oleh uji; gzip sudah cukup kecil.
export default defineConfig({
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019', minify: false,
    lib: { entry: 'src/features/pkl/app/index.ts', formats: ['iife'], name: 'PklLayar', fileName: () => 'pkl-layar-react.js' } },
});

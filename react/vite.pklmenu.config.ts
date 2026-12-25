import { defineConfig } from 'vite';
// Menu dan penangan PKL (tanpa React). Tidak diperkecil agar nama fungsi tetap terbaca oleh uji; gzip sudah cukup kecil.
export default defineConfig({
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019', minify: false,
    lib: { entry: 'src/features/pkl/app/menu.ts', formats: ['iife'], name: 'PklMenu', fileName: () => 'pkl-menu-react.js' } },
});

import { defineConfig } from 'vite';
// Aturan kehadiran untuk fungsi Appwrite foto-drive (sumber sama dengan yang dipakai aplikasi). Tidak diperkecil agar terbaca.
export default defineConfig({
  build: { outDir: '../functions/foto-drive/src', emptyOutDir: false, target: 'es2022', minify: false, copyPublicDir: false,
    lib: { entry: 'src/features/absen-selfie/aturan.ts', formats: ['es'], fileName: () => 'aturan-hadir.js' } },
});

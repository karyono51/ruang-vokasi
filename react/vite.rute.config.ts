import { defineConfig } from 'vite';
// Router aplikasi (pengganti js/rute.js), dimuat paling akhir oleh index.html.
export default defineConfig({
  build: { outDir: '../js', emptyOutDir: false, target: 'es2019',
    lib: { entry: 'src/app/router/index.ts', formats: ['iife'], name: 'RuteLib', fileName: () => 'rute-react.js' } },
});

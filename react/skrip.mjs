// Ubah skrip lama bertipe TypeScript menjadi js/ tanpa membungkusnya, agar nama global tetap sama.
import fs from 'node:fs';
import { transformWithEsbuild } from 'vite';
for (const nama of ['absensi', 'lkpd-gambar', 'lkpd-bantu', 'lkpd-skala-gambar', 'lkpd-elemen', 'lkpd-v2-soal', 'lkpd-pemilik', 'lkpd-siswa', 'lkpd-sinkron', 'observasi-lkpd', 'observasi-rekap']) {
  const sumber = `src/skrip/${nama}.ts`;
  const { code } = await transformWithEsbuild(fs.readFileSync(sumber, 'utf8'), sumber, { loader: 'ts', target: 'es2019', charset: 'utf8' });
  fs.writeFileSync(`../js/${nama}.js`, `/* Hasil build. Sumber: react/${sumber} */\n${code}`);
}

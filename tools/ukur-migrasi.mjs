#!/usr/bin/env node
/* Ukur sisa migrasi React-TS dari sumber (byte, bukan baris: baris pkl.js sangat panjang).
   node tools/ukur-migrasi.mjs  -> menulis react/src/features/migrasi/ukuran.ts */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const baca = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r/g, '');
const daftar = d => fs.existsSync(path.join(root, d)) ? fs.readdirSync(path.join(root, d), { recursive: true }).map(f => d + '/' + String(f).replace(/\\/g, '/')) : [];
const besar = L => L.reduce((n, f) => n + Buffer.byteLength(baca(f)), 0);
const ts = m => besar(daftar('react/src/features/' + m).filter(f => /\.tsx?$/.test(f) && !/\.test\./.test(f)));
const JS = daftar('js').filter(f => f.endsWith('.js') && !/^js\/(vendor|soal-lkpd)\//.test(f) && !/-react\.js$|pkl-inti\.js$|^js\/(kunci|arsip)-absen\.js$|^js\/absen-selfie\.js$|^js\/absensi\.js$|^js\/lkpd-gambar\.js$|^js\/lkpd-bantu\.js$|^js\/lkpd-skala-gambar\.js$|^js\/lkpd-elemen\.js$|^js\/lkpd-v2-soal\.js$|^js\/lkpd-pemilik\.js$|^js\/lkpd-siswa\.js$|^js\/lkpd-sinkron\.js$|^js\/observasi-lkpd\.js$|^js\/observasi-rekap\.js$/.test(f));
const MODUL = [['PKL', 'pkl', /^js\/pkl/], ['LKPD', 'lkpd', /^js\/lkpd/], ['Observasi', 'observasi', /^js\/observasi/], ['Akademik', 'akademik', /^js\/akademik/],
  ['Alumni', 'alumni', /^js\/alumni/], ['Bank soal', 'banksoal', /^js\/banksoal/], ['CBT', 'cbt', /^js\/cbt/], ['Absen selfie', 'absen-selfie', /^js\/absen/]]
  .map(([nama, dir, pola]) => ({ nama, ts: (dir ? ts(dir) : 0) + (dir === 'observasi' ? besar(['react/src/skrip/observasi-lkpd.ts','react/src/skrip/observasi-rekap.ts']) : 0) + (dir === 'absen-selfie' ? ts('absensi') : 0) + (dir === 'lkpd' ? besar(['react/src/skrip/lkpd-gambar.ts','react/src/skrip/lkpd-bantu.ts','react/src/skrip/lkpd-skala-gambar.ts','react/src/skrip/lkpd-elemen.ts','react/src/skrip/lkpd-v2-soal.ts','react/src/skrip/lkpd-pemilik.ts','react/src/skrip/lkpd-siswa.ts','react/src/skrip/lkpd-sinkron.ts']) : 0), js: besar(JS.filter(f => pola.test(f))) }));
/* Tahap PKL = kelompok bagian pkl.js menurut komentar "---------- Judul ----------". */
const TAHAP = [['formulir', /^Form generik/], ['absen', /^(Foto absen|Koreksi|Pengingat)/], ['data', /^(Data|Orang|Rekap|Pilihan)/], ['cetak', /^PDF/]];
const tahap = Object.fromEntries([...TAHAP.map(t => t[0]), 'layar', 'menu'].map(k => [k, 0]));
if (fs.existsSync(path.join(root, 'js/pkl.js'))) {
  const FORM = /^(async )?function pk(Schema|Kolom|Default|TombolData|AksiAtas|FormView|NilaiTeks|FormBuka|EnvSimpan|Sesi|Simpan)\(/;
  let k = 'menu', bagian = 'menu';
  for (const b of baca('js/pkl.js').split(/(?<=\n)/)) {
    const j = /^\/\* -{4,} (.+?)(?: -{4,}|\s*$)/.exec(b);
    /* tahap layar selesai di v94: sisa bagian layar (tabel, CSS, sambungan) masuk tahap penutup */
    if (j) k = bagian = (TAHAP.find(t => t[1].test(j[1])) || ['menu'])[0];
    else if (/^(document|window)\.addEventListener/.test(b)) k = 'menu';
    else if (FORM.test(b)) k = 'formulir';
    else if (/^(async )?function /.test(b)) k = bagian;
    tahap[k] += Buffer.byteLength(b);
  }
}
/* Tahap E-LKPD: tiap berkas js/lkpd* masuk tepat satu tahap; yang belum terdaftar masuk `lain`. */
const ELKPD = { siswa: 'lkpd lkpd-v2 lkpd-v2-soal lkpd-soal lkpd-pandu lkpd-timer lkpd-skala-gambar lkpd-gambar lkpd-format lkpd-elemen',
  guru: 'lkpd-staff lkpd-analisis lkpd-integritas lkpd-rekap-kelas lkpd-rekap-mode lkpd-rekap-rapi lkpd-kelas lkpd-mode lkpd-hapus lkpd-samakan',
  editor: 'lkpd-sinkron observasi-lkpd lkpd-editor lkpd-v2-editor lkpd-v2-struktur lkpd-master lkpd-kode',
  berkas: 'lkpd-cetak lkpd-io lkpd-drive lkpd-repo lkpd-kunci lkpd-modul',
  isi: 'lkpd-v2-x06 lkpd-v2-x12 lkpd-v2-x18 lkpd-v2-xi17 lkpd-v2-xi18' };
const elkpd = { siswa: 0, guru: 0, editor: 0, berkas: 0, isi: 0, lain: 0 };
for (const f of JS.filter(f => /^js\/lkpd/.test(f))) {
  const n = f.slice(3, -3);
  elkpd[Object.keys(ELKPD).find(k => ELKPD[k].split(' ').includes(n)) || 'lain'] += besar([f]);
}
const semua = { ts: ts('') , js: besar(JS) };
semua.ts = besar(daftar('react/src').filter(f => /\.tsx?$/.test(f) && !/\.test\.|features\/migrasi/.test(f)));
export const isi = '// Dibuat oleh tools/ukur-migrasi.mjs. Jangan diubah manual.\n' +
  'export const SEMUA = ' + JSON.stringify(semua) + ';\nexport const UKURAN = ' + JSON.stringify(MODUL) + ';\n' +
  'export const TAHAP_PKL = ' + JSON.stringify(tahap) + ' as const;\n' +
  'export const TAHAP_ELKPD = ' + JSON.stringify(elkpd) + ';\n';
if (process.argv[1] === fileURLToPath(import.meta.url)) fs.writeFileSync(path.join(root, 'react/src/features/migrasi/ukuran.ts'), isi);

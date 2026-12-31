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
const JS = daftar('js').filter(f => f.endsWith('.js') && !/^js\/(vendor|soal-lkpd)\//.test(f) && !/-react\.js$|pkl-inti\.js$|^js\/(kunci|arsip)-absen\.js$|^js\/absen-selfie\.js$|^js\/absensi\.js$/.test(f));
const MODUL = [['PKL', 'pkl', /^js\/pkl/], ['LKPD', 'lkpd', /^js\/lkpd/], ['Observasi', 'observasi', /^js\/observasi/], ['Akademik', 'akademik', /^js\/akademik/],
  ['Alumni', 'alumni', /^js\/alumni/], ['Bank soal', 'banksoal', /^js\/banksoal/], ['CBT', 'cbt', /^js\/cbt/], ['Absen selfie', 'absen-selfie', /^js\/absen/]]
  .map(([nama, dir, pola]) => ({ nama, ts: (dir ? ts(dir) : 0) + (dir === 'absen-selfie' ? ts('absensi') : 0), js: besar(JS.filter(f => pola.test(f))) }));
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
const semua = { ts: ts('') , js: besar(JS) };
semua.ts = besar(daftar('react/src').filter(f => /\.tsx?$/.test(f) && !/\.test\.|features\/migrasi/.test(f)));
export const isi = '// Dibuat oleh tools/ukur-migrasi.mjs. Jangan diubah manual.\n' +
  'export const SEMUA = ' + JSON.stringify(semua) + ';\nexport const UKURAN = ' + JSON.stringify(MODUL) + ';\n' +
  'export const TAHAP_PKL = ' + JSON.stringify(tahap) + ' as const;\n';
if (process.argv[1] === fileURLToPath(import.meta.url)) fs.writeFileSync(path.join(root, 'react/src/features/migrasi/ukuran.ts'), isi);

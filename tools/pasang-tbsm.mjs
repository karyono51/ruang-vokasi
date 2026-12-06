#!/usr/bin/env node
/* Pasang 5 panduan TBSM (motor listrik, injeksi, CVT, ABS, multimeter) tanpa menimpa berkas sumber.
   Jalankan dari ~/tbsm:  node tools/pasang-tbsm.mjs   Aman dijalankan ulang. Cadangan berkas yang diubah: ~/tbsm-cadangan-pendalaman/ */
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), D = path.join(root, 'tools/tbsm-pendalaman');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8'), wr = (p, s) => fs.writeFileSync(path.join(root, p), s);
const isi = fs.readFileSync(path.join(D, 'isi.txt'), 'utf8'), seo = fs.readFileSync(path.join(D, 'seo.txt'), 'utf8');
const pages = JSON.parse(fs.readFileSync(path.join(D, 'pages.json'), 'utf8'));
const gagal = (m) => { console.error('BERHENTI, tidak ada berkas diubah: ' + m); process.exit(1); };
const baru = pages.map((p) => p[0]), edit = {};
const ambil = (p) => (edit[p] ??= rd(p));
/* js/publik.js: daftar PAGES */
let pb = ambil('js/publik.js');
if (!pb.includes("'" + baru[0] + "'")) { const i = pb.indexOf('var PAGES=['), j = pb.indexOf('];\n', i); if (i < 0 || j < 0) gagal('var PAGES tidak ditemukan di js/publik.js'); edit['js/publik.js'] = pb.slice(0, j) + pages.map((p) => ",['" + p.join("','") + "','']").join('').replace(/,\['([^']*)','([^']*)','([^']*)','']/g, ",['$1','$2','$3','']") + pb.slice(j); }
/* tools/bangun-seo.mjs: isi, SEO, BAGIAN */
let g = ambil('tools/bangun-seo.mjs');
if (!g.includes("'" + baru[0] + "'")) {
  for (const a of ['const isi = {\n', 'const SEO = {\n', 'const BAGIAN = {']) if (!g.includes(a)) gagal('penanda tidak ada di bangun-seo.mjs: ' + a.trim());
  g = g.replace('const isi = {\n', () => 'const isi = {\n' + isi).replace('const SEO = {\n', () => 'const SEO = {\n' + seo + ',\n')
    .replace('const BAGIAN = {', () => "const BAGIAN = { 'motor-listrik-baterai.html': 'Teknologi motor', 'diagnosis-injeksi-ecu.html': 'Diagnosis', 'cvt-motor-matik.html': 'Diagnosis', 'sistem-abs-motor.html': 'Diagnosis', 'diagnosis-multimeter-motor.html': 'Diagnosis',");
  edit['tools/bangun-seo.mjs'] = g;
}
/* service-worker.js: daftar cache */
let sw = ambil('service-worker.js');
if (!sw.includes(baru[0])) { if (!sw.includes("'tips-rawat-motor.html',")) gagal('tips-rawat-motor.html tidak ada di service-worker.js'); edit['service-worker.js'] = sw.replace("'tips-rawat-motor.html',", () => "'tips-rawat-motor.html'," + baru.map((f) => "'" + f + "'").join(',') + ','); }
/* tools/uji-publik.mjs: hitungan dan daftar */
if (fs.existsSync(path.join(root, 'tools/uji-publik.mjs'))) {
  let u = ambil('tools/uji-publik.mjs');
  if (!u.includes(baru[0])) edit['tools/uji-publik.mjs'] = u.replace('idj.length === 10 &&', 'idj.length === 15 &&').replace('ItemList beranda: 10 panduan', 'ItemList beranda: 15 panduan').replace(/=== 14 &&/g, '=== 19 &&').replace(/=== 14,/g, '=== 19,').replace('sitemap: 14 alamat (beranda, tentang, 10 panduan', 'sitemap: 19 alamat (beranda, tentang, 15 panduan').replace("'tips-rawat-motor.html']) {", () => "'tips-rawat-motor.html', " + baru.map((f) => "'" + f + "'").join(', ') + ']) {');
}
const ubah = Object.keys(edit).filter((p) => edit[p] !== rd(p));
if (ubah.length) {
  const cad = path.join(os.homedir(), 'tbsm-cadangan-pendalaman'); fs.mkdirSync(cad, { recursive: true });
  for (const p of ubah) { fs.copyFileSync(path.join(root, p), path.join(cad, p.replace(/\//g, '__'))); wr(p, edit[p]); }
  console.log('Diubah: ' + ubah.join(', ') + '\nCadangan: ' + cad);
} else console.log('Sumber sudah terpasang.');
const jalan = (...a) => execFileSync('node', a, { cwd: root, stdio: 'inherit' });
jalan('tools/bangun-seo.mjs'); jalan('tools/rilis.mjs', '--senyap');
if (fs.existsSync(path.join(root, 'tools/uji-publik.mjs'))) jalan('tools/uji-publik.mjs');
console.log('\nSelesai. Lanjut: sh up.sh "tbsm 5 panduan"');

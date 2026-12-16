/* Gabungkan skrip di <body> index.html menjadi SATU berkas js/app.js, hanya pada hasil build (dist/ dan halaman depan).
   Sumber di js/ tidak diubah: tetap diedit dan diuji per berkas seperti biasa. Urutan penggabungan = urutan tag.
   Versi ?v= dihitung dari isi SUMBER, jadi sama antara GitHub Actions (diperkecil) dan Termux (bangun-akar). */
import fs from 'node:fs';
import crypto from 'node:crypto';

const root = new URL('../', import.meta.url);
const baca = (f) => fs.readFileSync(new URL(f, root), 'utf8');
const TAG = /<script src="(js\/[^"?]+)(?:\?v=[0-9a-f]+)?"><\/script>\n?/g;
export const BUNDEL = 'js/app.js';

export function gabungHtml(html, perkecil = (s) => s) {
  const i = html.indexOf('<body');
  const kepala = html.slice(0, i), badan = html.slice(i);
  const tag = [...badan.matchAll(TAG)];
  if (!tag.length) throw new Error('tidak ada skrip untuk digabung');
  const berkas = tag.map((m) => m[1]);
  const sumber = berkas.map(baca);
  const v = crypto.createHash('sha1').update(sumber.join('\0')).digest('hex').slice(0, 8);
  const kode = sumber.map((s, n) => '/* ' + berkas[n] + ' */\n' + perkecil(s) + '\n;\n').join('');
  let n = 0;
  const badanBaru = badan.replace(TAG, () => (++n === tag.length ? `<script src="${BUNDEL}?v=${v}"></script>\n` : ''));
  return { html: kepala + badanBaru, kode, berkas, v };
}

/* daftar offline service worker: ganti ratusan berkas dengan bundel; modul malas tidak lagi diunduh di muka */
export function gabungSw(sw, html, berkas, v) {
  const m = /^var LOCAL=(\[.*\]);$/m.exec(sw);
  if (!m) throw new Error('daftar LOCAL tidak ditemukan');
  const lokal = new Function('return ' + m[1])();
  const peta = JSON.parse((/id="muat-malas">([^<]*)</.exec(html) || [0, '{}'])[1]);
  const buang = new Set([...berkas, ...Object.keys(peta)]);
  const baru = [...lokal.filter((u) => !buang.has(u.split('?')[0])), `${BUNDEL}?v=${v}`];
  const malas = Object.entries(peta).map(([p, h]) => p + '?v=' + h);
  return sw.replace(m[0], () => 'var LOCAL=' + JSON.stringify(baru) + ';')
    .replace(/^var CACHE='([^']*)';$/m, (a, c) => `var CACHE='${c}${parseInt(v, 16)}';`)
    + `\n/* modul malas yang sudah pernah dipakai dibawa ke cache baru, agar tetap bisa offline setelah pembaruan */
var MALAS=${JSON.stringify(malas)};
self.addEventListener('install',function(e){
 e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(MALAS.map(function(u){return caches.match(u).then(function(x){return x?c.put(u,x):null}).catch(function(){})}))}));
});\n`;
}

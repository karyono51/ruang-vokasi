/* Uji tampilan LKPD (statis): node tools/uji-lkpd-tampilan.mjs
   Kartu LKPD staf (.lks-card) memuat <div class="meta"> berisi beberapa <span>. Gaya .meta hanya ada untuk .job dan .lks-card;
   tanpa itu teks unit, jam pelajaran, dan jenis tampil menyatu ("kopling36 JP · 9 pertemuanUjian"). */
import fs from 'node:fs';
let lulus = 0, gagal = 0;
const T = (n, c, x) => { if (c) { lulus++; console.log('  ok   ' + n); } else { gagal++; console.log('  GAGAL ' + n + (x !== undefined ? ' -> ' + JSON.stringify(x) : '')); } };
const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const css = baca('css/app.css');
const rule = css.match(/([^{}]*\.job \.meta[^{}]*)\{([^}]*)\}/);
T('ada aturan .meta di app.css', !!rule);
T('aturan .meta berlaku untuk .job dan .lks-card', !!rule && /\.job \.meta/.test(rule[1]) && /\.lks-card \.meta/.test(rule[1]), rule && rule[1]);
T('aturan .meta memberi jarak antarteks (flex + gap)', !!rule && /display:flex/.test(rule[2]) && /gap:/.test(rule[2]), rule && rule[2]);
const pakai = fs.readdirSync(new URL('../js/', import.meta.url)).filter((f) => /^lkpd.*\.js$/.test(f)).filter((f) => /class=\\?"meta\\?"/.test(baca('js/' + f)));
T('berkas LKPD yang memakai .meta ditemukan', pakai.length > 0, pakai);
for (const f of pakai) {
  const src = baca('js/' + f);
  const adaKartu = /class=\\?"card (?:job|lks-card)/.test(src);
  T(f + ': .meta berada di kartu .job atau .lks-card', adaKartu);
}
console.log('\n' + lulus + ' lulus, ' + gagal + ' gagal'); process.exit(gagal ? 1 : 0);

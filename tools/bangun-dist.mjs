#!/usr/bin/env node
/* Bangun folder dist/ = hanya berkas yang memang dibutuhkan situs publik, dengan CSP terpasang di tiap halaman HTML.
   node tools/bangun-dist.mjs
   Dipakai .github/workflows/pages.yml: yang diunggah ke GitHub Pages adalah dist/, bukan seluruh repo, sehingga
   appwrite.json (skema dan izin), functions/, tools/, *.sql, up.sh, docs/, README dan CHANGELOG tidak ikut terbit.
   Jalankan node tools/rilis.mjs lebih dulu (versi ?v= dan daftar cache), lalu skrip ini. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sisipCsp } from './csp.mjs';
import { gabungHtml, gabungSw, BUNDEL } from './gabung.mjs';
import { sisipPratata } from './pratata.mjs';

/* esbuild dipasang oleh GitHub Actions; tanpa itu bundel tetap dibuat, hanya tidak diperkecil */
let perkecil;
try {
  const { transformSync } = await import('esbuild');
  perkecil = (s) => transformSync(s, { minifyWhitespace: true, minifySyntax: true, charset: 'utf8' }).code;
} catch { perkecil = undefined; }

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

/* daftar putih: apa pun yang tidak cocok di sini tidak diterbitkan */
export const POLA_PUBLIK = [
  /^[^/]+\.html$/,                    // halaman (index, panduan, 404, verifikasi Google)
  /^smk-[a-z-]+\/index\.html$/,       // pintu masuk sekolah (smk-medina/, smk-darul-fatwa/)
  /^manifest[^/]*\.json$/,
  /^(service-worker\.js|sitemap\.xml|robots\.txt|CNAME|\.nojekyll)$/,
  /^(js|css|assets)\/.+/,
  /^templates\/Template_Impor_[^/]+\.xlsx$/   // diunduh aplikasi lewat fetch (impor akun, bank soal, LKPD)
];

function* walk(d, awal = '') {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const rel = awal ? awal + '/' + f.name : f.name;
    if (f.isDirectory()) { if (!['node_modules', '.git', 'dist', '.github'].includes(f.name)) yield* walk(path.join(d, f.name), rel); }
    else yield rel;
  }
}

export function bangun() {
  fs.rmSync(dist, { recursive: true, force: true });
  let n = 0, html = 0;
  for (const rel of walk(root)) {
    /* public/x.html terbit sebagai x.html, jadi alamat situs tidak berubah */
    const terbit = rel.replace(/^public\//, '');
    if (!POLA_PUBLIK.some((re) => re.test(terbit))) continue;
    const tujuan = path.join(dist, terbit);
    fs.mkdirSync(path.dirname(tujuan), { recursive: true });
    if (/^(?:[^/]+\.html|smk-[a-z-]+\/index\.html)$/.test(terbit) && !terbit.startsWith('google')) {
      fs.writeFileSync(tujuan, sisipCsp(fs.readFileSync(path.join(root, rel), 'utf8'), terbit)); html++;
    } else fs.copyFileSync(path.join(root, rel), tujuan);
    n++;
  }
  /* satukan skrip aplikasi (lihat tools/gabung.mjs) */
  const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const g = gabungHtml(idx, perkecil);
  fs.writeFileSync(path.join(dist, BUNDEL), g.kode); n++;
  fs.writeFileSync(path.join(dist, 'index.html'), sisipCsp(sisipPratata(g.html), 'index.html'));
  const sw = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
  fs.writeFileSync(path.join(dist, 'service-worker.js'), gabungSw(sw, idx, g.berkas, g.v));
  /* GitHub Pages memakai Jekyll bila tidak ada .nojekyll; Jekyll bisa membuang berkas berawalan _ atau mengolah Markdown */
  fs.writeFileSync(path.join(dist, '.nojekyll'), '');
  return { n, html };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { n, html } = bangun();
  console.log('dist/ siap: ' + n + ' berkas (' + html + ' halaman HTML ber-CSP).');
}

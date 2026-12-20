#!/usr/bin/env node
/* Uji E2b LKPD: kartu daftar LKPD yang digambar React (react/src/features/lkpd/DaftarKartu.tsx) dan pemasangannya di js/lkpd-mode.js.
   A. Markup: isi wadah `.jobs` dari lkListView() lama (dengan pembungkus lkpd-analisis dan lkpd-io) dibandingkan dengan HTML dari React
      (renderToStaticMarkup) pada ribuan keadaan acak. Bagian ini butuh react, react-dom, dan esbuild di react/node_modules (job `react` di CI,
      setelah `npm ci`); di tempat lain dilewati dengan pemberitahuan.
   B. Pemasangan (tanpa React): bundel belum terdaftar di index.html -> tampilan lama dipakai tanpa unduhan; terdaftar -> dimuat malas lalu menggambar
      dengan data yang benar; gagal dimuat -> tampilan lama tetap; sudah dimuat -> langsung menggambar. Plus pemeriksaan berkas (konfigurasi build, CI).
   Jalankan: node tools/uji-lkpd-react.mjs   (di CI: cd react && node ../tools/uji-lkpd-react.mjs) */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { buatDunia, root, src } from './_dunia-lkpd.mjs';

let lulus = 0, gagal = 0, dilewati = 0;
const cek = (nama, kondisi, info) => { if (kondisi) lulus++; else { gagal++; if (gagal <= 12) console.log('  GAGAL ' + nama + (info !== undefined ? '  -> ' + info : '')); } };
const baca = (f) => fs.readFileSync(path.join(root, f), 'utf8');

/* ---------- A. Markup React = HTML lama ---------- */
console.log('A. Markup React dibandingkan dengan isi .jobs dari lkListView lama');
const reqReact = createRequire(path.join(root, 'react', 'package.json'));
let esbuild = null;
try { esbuild = reqReact('esbuild'); reqReact.resolve('react-dom/server'); reqReact.resolve('react'); } catch { esbuild = null; }
if (!esbuild) {
  dilewati++;
  console.log('   DILEWATI: react, react-dom, atau esbuild tidak ada di react/node_modules (dijalankan di CI setelah npm ci).');
} else {
  const hasil = await esbuild.build({
    stdin: { contents: "export * from 'react-dom/server'; export { createElement } from 'react'; export { DaftarKartuLkpd } from './src/features/lkpd/DaftarKartu.tsx';", resolveDir: path.join(root, 'react'), loader: 'ts' },
    bundle: true, format: 'cjs', platform: 'node', jsx: 'automatic', write: false, logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"' },
  });
  const tmp = path.join(os.tmpdir(), 'lkpd-react-uji-' + process.pid + '.cjs');
  fs.writeFileSync(tmp, hasil.outputFiles[0].text);
  const R = createRequire(import.meta.url)(tmp);
  fs.unlinkSync(tmp);
  const { ctx, G, MODUL, acak, pilih, bangunRekam, setG, elemenDari } = buatDunia({ pembungkus: true });
  const norm = (h) => h.replace(/&#x27;/g, "'").replace(/&#39;/g, "'");
  const dalamJobs = (h) => { const a = '<div class="jobs" id="lkpd-daftar">'; const i = h.indexOf(a); return i < 0 ? null : h.slice(i + a.length, h.length - 6); };
  const ULANG = 1500;
  const hitung = { ekspor: 0, analisis: 0, kunci: 0, elemen: 0, kosong: 0, siswa: 0, guru: 0 };
  let beda = 0;
  for (let u = 0; u < ULANG; u++) {
    const staf = acak() < 0.5, kelas = pilih(['X', 'X', 'XI', 'XII', 'ZZ']), boleh = ['X', 'XI', 'XII'];
    const kkm = pilih([75, 75, 60, 80, 90, 0, undefined, '85']), rekam = bangunRekam();
    const sekarang = pilih([G('Date.now()') && Date.now(), new Date('2027-02-15T10:00:00').getTime(), new Date('2026-11-01T10:00:00').getTime(), new Date('2026-12-20T10:00:00').getTime()]);
    setG('STAFF', staf); setG('BOLEH', boleh); setG('S.lkpd', rekam); setG('S.kkm', kkm); setG('S.kelas', kelas); setG('S.user', { id: 'u1', nama: 'Budi', kelas: 'X' });
    ctx.__jam = sekarang; ctx.eval = undefined; G('Date.now=function(){return __jam}');
    const lama = dalamJobs(ctx.lkListView());
    const data = ctx.lkmReactData();
    G('Date.now=Date.now');
    cek('wadah ditemukan dan berisi #' + u, lama !== null && lama.length > 40);
    if (lama === null) continue;
    const baru = R.renderToStaticMarkup(R.createElement(R.DaftarKartuLkpd, data));
    hitung[staf ? 'guru' : 'siswa']++;
    if (data.ekspor) hitung.ekspor++; if (data.analisis) hitung.analisis++;
    if (/pill warn">(Belum dibuka|Sudah ditutup)/.test(lama)) hitung.kunci++; if (/Elemen CP<\/summary>/.test(lama)) hitung.elemen++; if (/card muted/.test(lama)) hitung.kosong++;
    if (norm(lama) !== norm(baru)) { beda++; if (beda <= 3) { const a = norm(lama), b = norm(baru); let i = 0; while (i < a.length && a[i] === b[i]) i++; console.log('  BEDA #' + u + ' staf=' + staf + ' kelas=' + kelas + ' di posisi ' + i + '\n   lama: ' + a.slice(Math.max(0, i - 80), i + 160) + '\n   baru: ' + b.slice(Math.max(0, i - 80), i + 160)); } }
    cek('markup sama #' + u, norm(lama) === norm(baru));
  }
  console.log('   ' + ULANG + ' keadaan, ' + beda + ' berbeda. Liputan: ' + Object.entries(hitung).map(([n, v]) => n + ' ' + v).join(', '));
  for (const [n, v] of Object.entries(hitung)) cek('liputan ' + n, v > 0, v);
  /* Tombol Ekspor dan Analisis dari pembungkus lama harus ikut tergambar pada kartu guru. */
  setG('STAFF', true); setG('S.kelas', 'X'); setG('S.lkpd', []); setG('S.kkm', 75);
  const guru = dalamJobs(ctx.lkListView());
  cek('pembungkus lama menyisipkan Ekspor dan Analisis (dasar liputan)', /data-lkio="exp-one"/.test(guru) && /data-act="lka-open"/.test(guru));
  /* Karakter khusus pada judul: React dan HTML lama sama maknanya. */
  const k = R.renderToStaticMarkup(R.createElement(R.DaftarKartuLkpd, { staf: false, modul: [{ id: 'M-1', title: `Rem <b> & "uji" 'x'`, unit: 'U', kelas: 'X', status: 'published', steps: [], quiz: [] }], elemen: {}, rekam: [], sid: 'u1', kkm: 75, sekarang: 0 }));
  cek('judul dengan <, &, kutip tidak menjadi HTML', !k.includes('<b>') && k.includes('&lt;b&gt;') && k.includes('&amp;'));
}

/* ---------- B. Pemasangan di js/lkpd-mode.js ---------- */
console.log('B. Pemasangan (bundel malas, cadangan HTML lama)');
const dunia = buatDunia();
const { ctx, G, run, setG } = dunia;
const pasang = (opsi = {}) => {
  const dimuat = [], dipasang = [];
  const wadah = { id: 'lkpd-daftar' };
  ctx.document.getElementById = (id) => (id === 'lkpd-daftar' && opsi.tanpaWadah !== true ? wadah : null);
  ctx.MALAS_PETA = opsi.peta || {};
  ctx.muatMalas = opsi.tanpaPemuat ? undefined : (p) => { dimuat.push(p); return opsi.gagalMuat ? Promise.reject(new Error('x')) : Promise.resolve().then(() => { if (opsi.setelahMuat) ctx.LkpdReact = { daftar: (e, d) => dipasang.push({ e, d }) }; }); };
  ctx.LkpdReact = opsi.sudahAda ? { daftar: (e, d) => dipasang.push({ e, d }) } : undefined;
  return { dimuat, dipasang, wadah };
};
const siapkan = (staf) => { setG('STAFF', staf); setG('S.kelas', 'X'); setG('S.kkm', 75); setG('S.user', { id: 'u1', nama: 'Budi', kelas: 'X' }); setG('S.lkpd', [{ id: 'r1', moduleId: 'LKPD-DDO-ALT-01', sid: 'u1', ts: 5, score: 80, payload: JSON.stringify({ mode: 'ujian' }) }]); };
const tunggu = () => new Promise((r) => setTimeout(r, 5));
{
  siapkan(false);
  let t = pasang({});
  ctx.lkReactDaftar(); await tunggu();
  cek('belum terdaftar di muat-malas: tidak mengunduh dan tidak menggambar', t.dimuat.length === 0 && t.dipasang.length === 0);
  t = pasang({ peta: { 'js/lkpd-react.js': 'abcd1234' }, setelahMuat: true });
  ctx.lkReactDaftar(); await tunggu();
  cek('terdaftar: dimuat malas satu kali lalu menggambar ke #lkpd-daftar', t.dimuat.length === 1 && t.dimuat[0] === 'js/lkpd-react.js' && t.dipasang.length === 1 && t.dipasang[0].e === t.wadah, JSON.stringify(t.dimuat));
  const d = t.dipasang[0] && t.dipasang[0].d;
  cek('data: siswa, kelas X, hanya modul terbit', d && d.staf === false && d.modul.length > 0 && d.modul.every((m) => m.kelas === 'X' && m.status === 'published' && m.active !== false));
  cek('data: kiriman, sid, KKM, waktu', d && d.sid === 'u1' && d.kkm === 75 && d.rekam.length === 1 && typeof d.sekarang === 'number' && d.ekspor === false && d.analisis === false);
  cek('data: Elemen CP modul bertaut (m_ddo_3) ikut', d && Object.values(d.elemen).some((e) => e && typeof e.urut === 'number' && /^Elemen \d+ · /.test(e.label)), d && JSON.stringify(Object.keys(d.elemen)));
  t = pasang({ peta: { 'js/lkpd-react.js': 'abcd1234' }, gagalMuat: true });
  ctx.lkReactDaftar(); await tunggu();
  cek('gagal dimuat: tampilan lama tetap, tanpa galat', t.dimuat.length === 1 && t.dipasang.length === 0);
  t = pasang({ sudahAda: true });
  ctx.lkReactDaftar(); await tunggu();
  cek('sudah dimuat: langsung menggambar tanpa mengunduh lagi', t.dimuat.length === 0 && t.dipasang.length === 1);
  t = pasang({ sudahAda: true, tanpaWadah: true });
  ctx.lkReactDaftar(); await tunggu();
  cek('tanpa wadah (layar lain): tidak melakukan apa-apa', t.dimuat.length === 0 && t.dipasang.length === 0);
  t = pasang({ peta: { 'js/lkpd-react.js': 'abcd1234' }, tanpaPemuat: true });
  ctx.lkReactDaftar(); await tunggu();
  cek('tanpa muatMalas: tidak melakukan apa-apa', t.dimuat.length === 0 && t.dipasang.length === 0);
  siapkan(true);
  t = pasang({ sudahAda: true });
  ctx.lkReactDaftar(); await tunggu();
  const g = t.dipasang[0] && t.dipasang[0].d;
  cek('data guru: semua modul kelas (termasuk draf), ekspor aktif, analisis aktif bila pembungkus dimuat', g && g.staf === true && g.modul.length > (d ? d.modul.length : 0) && g.ekspor === false && g.analisis === false);
  ctx.lkioOk = () => true; ctx.lkaView = () => '';
  t = pasang({ sudahAda: true });
  ctx.lkReactDaftar(); await tunggu();
  const g2 = t.dipasang[0] && t.dipasang[0].d;
  cek('data guru: ekspor dan analisis aktif bila pembungkusnya ada', g2 && g2.ekspor === true && g2.analisis === true);
  siapkan(false);
  t = pasang({ sudahAda: true });
  const html = ctx.lkListView();
  cek('lkListView memberi wadah #lkpd-daftar dan menjadwalkan penggambaran', /<div class="jobs" id="lkpd-daftar">/.test(html));
  await tunggu();
  cek('penggambaran terjadwal berjalan setelah render', t.dipasang.length === 1);
}

/* Regresi E2b: pembungkus viewLKPD (spanduk mode) tidak boleh menyisipkan spanduk ke daftar LKPD, sekarang wadah kartu punya id. */
{
  siapkan(false); setG('LK.open', true); setG('LK.module', 'LKPD-DDO-ALT-01'); setG('LK.tab', 'materi'); setG('LK.detail', null); setG('LK.editor', null);
  const daftarHtml = ctx.lkListView();
  ctx.viewLKPD0 = () => daftarHtml;
  const hasil = ctx.viewLKPD();
  cek('viewLKPD tidak menyisipkan spanduk mode ke halaman daftar (wadah kartu ber-id)', hasil === daftarHtml && !/lkm-banner/.test(hasil), (hasil.match(/lkm-banner/g) || []).length + ' spanduk');
  ctx.viewLKPD0 = () => '<div class="chips"></div><p>isi LKPD</p>';
  cek('di dalam LKPD spanduk mode tetap muncul', /lkm-banner/.test(ctx.viewLKPD()));
  setG('LK.open', false); setG('LK.module', '');
}

/* ---------- C. Berkas dan CI ---------- */
console.log('C. Berkas, build, dan CI');
const pkg = JSON.parse(baca('react/package.json'));
cek('npm run build ikut membangun bundel LKPD', /vite build -c vite\.lkpd\.config\.ts/.test(pkg.scripts.build));
const cfg = baca('react/vite.lkpd.config.ts');
cek('konfigurasi: iife, nama LkpdLib, keluaran js/lkpd-react.js', /formats: \['iife'\]/.test(cfg) && /name: 'LkpdLib'/.test(cfg) && /fileName: \(\) => 'lkpd-react\.js'/.test(cfg) && /outDir: '\.\.\/js'/.test(cfg));
const main = baca('react/src/app/main-lkpd.tsx');
cek('entri memasang window.LkpdReact.daftar', /LkpdReact/.test(main) && /daftar:/.test(main));
const yml = baca('.github/workflows/pages.yml');
cek('CI membandingkan hasil build lkpd-react.js dengan yang tercatat', yml.includes('../js/lkpd-react.js'));
cek('CI menjalankan uji markup React (job react)', /node \.\.\/tools\/uji-lkpd-react\.mjs/.test(yml));
const idx = baca('index.html');
const peta = JSON.parse(/id="muat-malas">([^<]*)</.exec(idx)[1]);
const adaBundel = fs.existsSync(path.join(root, 'js', 'lkpd-react.js'));
cek('bundel terdaftar di muat-malas hanya bila berkasnya ada', adaBundel === ('js/lkpd-react.js' in peta), JSON.stringify({ adaBundel, terdaftar: 'js/lkpd-react.js' in peta }));
cek('tidak dimuat berurutan di index.html', !/<script src="js\/lkpd-react\.js/.test(idx));
if (adaBundel) {
  cek('bundel memasang LkpdReact', baca('js/lkpd-react.js').includes('LkpdReact'));
  cek('terdaftar dengan hash', /^[0-9a-f]{8}$/.test(peta['js/lkpd-react.js'] || ''), peta['js/lkpd-react.js']);
  cek('masuk cache offline', baca('service-worker.js').includes("'js/lkpd-react.js?v=" + peta['js/lkpd-react.js'] + "'"));
}
const wf = fs.existsSync(path.join(root, '.github/workflows/bangun-bundel.yml')) ? baca('.github/workflows/bangun-bundel.yml') : '';
cek('workflow manual Bangun bundel ada (workflow_dispatch, build, daftar, commit, deploy)', /workflow_dispatch/.test(wf) && /npm run build/.test(wf) && /muat-malas/.test(wf) && /git push/.test(wf) && /gh workflow run/.test(wf));
cek('tampilan lama tetap ada sebagai cadangan (lkListView masih membangun kartu HTML)', /function lkListView\(/.test(src('lkpd-mode.js')) && /var cards=/.test(src('lkpd-mode.js')));

console.log((dilewati ? '\n(' + dilewati + ' bagian dilewati)' : '') + (gagal ? '\nGAGAL: ' + gagal + ' dari ' + (lulus + gagal) : '\nSemua lolos: ' + lulus + ' dari ' + lulus));
process.exit(gagal ? 1 : 0);

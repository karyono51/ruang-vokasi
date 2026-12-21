#!/usr/bin/env node
/* Uji E3b LKPD: panel Pengaturan LKPD yang digambar React (react/src/features/lkpd/PanelPengaturan.tsx) dan pemasangannya di js/lkpd-mode.js.
   A. Markup: isi `#lkm-panel` dari lkmPanel() lama (lkpLayout, lkkPanel, lkmFotoPanel) dibandingkan dengan HTML dari React (renderToStaticMarkup)
      pada ribuan keadaan acak (mode, draf, modul dengan dan tanpa pertemuan, status kunci siswa, mode server). Urutan atribut dan penulisan atribut
      boolean (`checked` atau `checked=""`) tidak bermakna, jadi dinormalkan; selebihnya harus sama persis. Lalu uji mutasi: perubahan sengaja pada
      komponen harus terdeteksi. Bagian ini butuh react, react-dom, dan esbuild di react/node_modules (job `react` di CI, setelah `npm ci`);
      di tempat lain dilewati dengan pemberitahuan.
   B. Pemasangan (tanpa React): bundel belum terdaftar -> tampilan lama tanpa unduhan; terdaftar -> dimuat malas lalu menggambar dengan data yang benar;
      gagal dimuat, bundel lama tanpa panel, atau tanpa wadah -> tampilan lama tetap. Data mentah panel (lkmPanelReactData, lkkReactData).
   C. Berkas dan CI.
   Dengan `--fixture <berkas.json>`: hanya menulis 300 keadaan (HTML lama dan data) untuk tools/uji-lkpd-panel-peramban.py, lalu berhenti.
   Jalankan: node tools/uji-lkpd-panel.mjs   (di CI: cd react && node ../tools/uji-lkpd-panel.mjs) */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { buatDunia, root } from './_dunia-lkpd.mjs';

let lulus = 0, gagal = 0, dilewati = 0;
const cek = (nama, kondisi, info) => { if (kondisi) lulus++; else { gagal++; if (gagal <= 12) console.log('  GAGAL ' + nama + (info !== undefined ? '  -> ' + info : '')); } };
const baca = (f) => fs.readFileSync(path.join(root, f), 'utf8');

/* Normalisasi: atribut tiap tag diurutkan, atribut boolean ditulis `x=""`, dan tag kosong ditulis `<input>` (React memakai `<input/>`); baru sesudah itu entitas kutip diseragamkan (React menulis &#x27; dan &quot; di teks, HTML lama memakai karakternya). */
const TAG = /<([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^\s=>"\/]+(?:="[^"]*")?)*)\s*\/?>/g;
const norm = (h) => h.replace(TAG, (_t, tag, at) => {
  const daftar = [...at.matchAll(/([^\s=>"\/]+)(?:="([^"]*)")?/g)].map((a) => a[1] + '="' + (a[2] === undefined ? '' : a[2]) + '"').sort();
  return '<' + tag + (daftar.length ? ' ' + daftar.join(' ') : '') + '>';
}).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');

/* ---------- Pembangkit data acak (modul, draf, status kunci) ---------- */
const { ctx, run, G, acak, pilih, bulat, setG, listeners } = buatDunia({ kunci: true });
run("var Cloud={on:false}; function lk2Is(m){return !!(m&&m.v2)}", 'stub-panel');
cek('pendengar kunci terekam', listeners.filter((x) => x.t === 'click').length >= 4, listeners.length);
const BOOL = [true, false, undefined, 'x', 0, 1];
const TEKS = ['', undefined, '2026-12-20T10:00', '2026-12-21T08:00', '"><i>x</i>', null, "O'Brien & <b>"];
const acakDraf = () => {
  const d = {};
  const isi = (k, v) => { if (acak() < 0.9) d[k] = v; };
  isi('tampil', pilih(BOOL)); isi('mode', pilih(['latihan', 'ujian', 'ujian', 'latihan', 'x', undefined]));
  isi('maxTry', pilih([0, 1, 2, 3, '2', '3', 'x', undefined, -1, '', 1.0, '1']));
  for (const k of ['showKey', 'hideTeori', 'hideLangkah', 'hidePetunjuk', 'tahap', 'fotoUjian', 'semua']) isi(k, pilih(BOOL));
  isi('pandu', pilih([true, false, undefined, 0, 'x'])); isi('gKali', pilih([1, 2, '2', '1', undefined, 3, 0]));
  isi('buka', pilih(TEKS)); isi('tutup', pilih(TEKS));
  isi('fotoWajib', pilih([[], [0], [2, 0, 1], [1, 1, 5], [9], undefined, [0, 1, 2, 3], 'bukan larik']));
  isi('kunci', pilih(BOOL)); isi('pertBuka', pilih([0, 1, '2', 3, 'x', undefined, -1, '', 404, '404']));
  return d;
};
const PERTEMUAN = [
  undefined, [], [{ n: 1, kegiatan: [1] }],
  [{ n: 1, kegiatan: [1] }, { n: 2, kegiatan: [2] }, { n: 3, kegiatan: [] }],
  [{ n: 1, kegiatan: [1], kartu: {} }, { n: 2, kegiatan: [2, 3], kartu: { per: true } }, { n: 3, kegiatan: [4], sembunyi: true }, { n: 4, kegiatan: [4, 5, 6], kartu: { per: true } }],
  [{ n: 1, kegiatan: [1, 2] }, { n: 2, kegiatan: [3] }, { n: 5, kegiatan: [] }],
];
const acakModul = (id) => {
  const n = pilih([0, 1, 3, 5, 7]);
  const m = { id, title: pilih(['LKPD ' + id, 'Rem <b> & "uji" \'x\'', '']), kelas: 'X', unit: 'U', status: 'published', steps: [1], quiz: [1],
    checks: [...Array(n).keys()].map((i) => pilih([['Komponen ' + i, 'Ket ' + i], ['Aki <12 V> & "rem"', "Ket 'x' & <b>"], ['Tanpa ket'], [null, undefined], [i, 7]])) };
  if (acak() < 0.5) m.fotoWajib = pilih([[0, 1], [2], [], [7], [0, 2, 4], 'x']);
  if (acak() < 0.7) { const p = pilih(PERTEMUAN); m.v2 = p === undefined ? {} : { pertemuan: p }; if (acak() < 0.1) delete m.v2; }
  return m;
};
const acakKunci = (m) => {
  const clo = acak() < 0.5;
  setG('Cloud.on', clo); setG('LKK.busy', acak() < 0.3); setG('LKK.msg', pilih(['', 'Gagal memuat status kunci: "x" <b>', undefined, null, 'Sedang']));
  const users = [{ id: 's1', nama: 'Ani <b>' }, { id: 's2', nama: 'Budi "B"' }, { id: 's3', nama: 'Citra & Co' }, { id: 's4', nama: 'Ani' }];
  setG('S.users', pilih([users, users.slice(0, 2), undefined]));
  const recs = [];
  for (let n = bulat(7); n > 0; n--) recs.push({ id: 'id' + n + (acak() < 0.1 ? '"x' : ''), sid: pilih(['s1', 's2', 's3', 's4', 'tak-dikenal']), moduleId: m.id, label: 'kunci|' + pilih([1, 2, 3, 4, 5, 6, 404, 405, 99, 'x']) });
  if (acak() < 0.3) recs.push({ id: 'lain', sid: 's1', moduleId: 'LAIN', label: 'kunci|1' }, { id: 'bukanKunci', sid: 's1', moduleId: m.id, label: 'foto|1' });
  if (clo) setG('LKK.all', acak() < 0.3 ? {} : { [m.id]: recs.filter((r) => r.moduleId === m.id && /^kunci\|/.test(r.label)) });
  else { setG('LKK.all', {}); setG('S.lkpdBukti', recs); }
};
const keadaan = (u) => {
  const m = acakModul('LKPD-DDO-ALT-0' + (u % 9)); ctx.__mods = JSON.parse(JSON.stringify([m])); run('LKPD_MODULES=__mods', 'pasang');
  const d = acakDraf();
  setG('STAFF', true); setG('LKM.edit', m.id); setG('LKM.d', d);
  setG('S.kkm', pilih([75, 60, 80, 0, undefined, '85', 'x'])); setG('S.kelas', pilih(['X', 'XI', 'XII', 'ZZ']));
  acakKunci(m);
  return { m: ctx.LKPD_MODULES[0], d };
};
const dalamPanel = (h) => { const a = '<section class="card" id="lkm-panel">'; const i = h.indexOf(a); return i === 0 && h.endsWith('</section>') ? h.slice(a.length, h.length - '</section>'.length) : null; };
const pertama = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };

/* ---------- A. Markup React = HTML lama ---------- */
console.log('A. Markup React dibandingkan dengan isi #lkm-panel dari lkmPanel lama');
const reqReact = createRequire(path.join(root, 'react', 'package.json'));
let esbuild = null;
try { esbuild = reqReact('esbuild'); reqReact.resolve('react-dom/server'); reqReact.resolve('react'); } catch { esbuild = null; }
if (!esbuild) {
  dilewati++;
  console.log('   DILEWATI: react, react-dom, atau esbuild tidak ada di react/node_modules (dijalankan di CI setelah npm ci).');
} else {
  const sumber = path.join(root, 'react/src/features/lkpd/PanelPengaturan.tsx');
  const muat = async (kode) => {
    const nama = '__mutan_panel_' + process.pid + '.tsx'; // unik: uji ini dan uji perambannya berjalan paralel
    const tmpSrc = path.join(root, 'react/src/features/lkpd', nama);
    fs.writeFileSync(tmpSrc, kode);
    try {
      const hasil = await esbuild.build({
        stdin: { contents: "export * from 'react-dom/server'; export { createElement } from 'react'; export { PanelPengaturanLkpd } from './src/features/lkpd/" + nama + "';", resolveDir: path.join(root, 'react'), loader: 'ts' },
        bundle: true, format: 'cjs', platform: 'node', jsx: 'automatic', write: false, logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"' },
      });
      const tmp = path.join(os.tmpdir(), 'lkpd-panel-uji-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.cjs');
      fs.writeFileSync(tmp, hasil.outputFiles[0].text);
      const R = createRequire(import.meta.url)(tmp);
      fs.unlinkSync(tmp);
      return R;
    } finally { fs.unlinkSync(tmpSrc); }
  };
  const asli = baca('react/src/features/lkpd/PanelPengaturan.tsx');
  const R = await muat(asli);
  const ULANG = 2500;
  const hitung = { ujian: 0, latihan: 0, tahap: 0, kunci: 0, baris: 0, cloud: 0, pesan: 0, fotoSimpan: 0, fotoKosong: 0, jadwal: 0, buka: 0 };
  let beda = 0;
  const keadaanTersimpan = [];
  for (let u = 0; u < ULANG; u++) {
    const { d } = keadaan(u);
    const lama = dalamPanel(ctx.lkmPanel());
    const data = ctx.lkmPanelReactData();
    cek('wadah dan data ditemukan #' + u, lama !== null && data !== null && lama.length > 400);
    if (lama === null || data === null) continue;
    const baru = R.renderToStaticMarkup(R.createElement(R.PanelPengaturanLkpd, data));
    d.mode === 'ujian' ? hitung.ujian++ : hitung.latihan++;
    if (d.tahap && d.mode === 'ujian') hitung.tahap++;
    if (data.kunci) { hitung.kunci++; if (data.kunci.status.baris.length) hitung.baris++; if (data.kunci.status.cloud) hitung.cloud++; if (data.kunci.status.pesan) hitung.pesan++; if (data.kunci.opsi.length) hitung.buka++; }
    if (/Wajib foto saat ini/.test(lama)) hitung.fotoSimpan++; else hitung.fotoKosong++;
    if (d.buka || d.tutup) hitung.jadwal++;
    const a = norm(lama), b = norm(baru);
    if (a !== b) { beda++; if (beda <= 3) { const i = pertama(a, b); console.log('  BEDA #' + u + ' di posisi ' + i + '\n   lama: ' + a.slice(Math.max(0, i - 80), i + 160) + '\n   baru: ' + b.slice(Math.max(0, i - 80), i + 160)); } }
    cek('markup sama #' + u, a === b);
    if (u < 300) keadaanTersimpan.push({ data: JSON.parse(JSON.stringify(data)), lama });
  }
  if (process.argv.includes('--fixture')) { fs.writeFileSync(process.argv[process.argv.indexOf('--fixture') + 1], JSON.stringify(keadaanTersimpan)); console.log('   fixture ditulis: ' + keadaanTersimpan.length + ' keadaan'); process.exit(0); }
  console.log('   ' + ULANG + ' keadaan, ' + beda + ' berbeda. Liputan: ' + Object.entries(hitung).map(([n, v]) => n + ' ' + v).join(', '));
  for (const [n, v] of Object.entries(hitung)) cek('liputan ' + n, v > 0, v);

  /* Teks dari data selalu di-escape: judul dan nama dengan <, &, kutip tidak menjadi HTML. */
  const x = R.renderToStaticMarkup(R.createElement(R.PanelPengaturanLkpd, { modul: { title: '<img src=x onerror=1>', checks: [['<b>A</b>', '"k"']], fotoWajib: [0] }, draf: { mode: 'ujian', buka: '"><script>' }, kkm: 75, kelasJudul: '<i>Kelas</i>', kunci: { opsi: [{ v: 1, label: 'K<1>' }], status: { cloud: true, sibuk: false, belumMuat: false, pesan: '<u>pesan</u>', baris: [{ nama: '<s>Ani</s>', kunci: [{ id: '"><x', label: 'K<1>' }] }] } } }));
  cek("judul, komponen, jadwal, nama, dan pesan tidak menjadi HTML", !/<img|<script|<i>|<u>|<s>|<x/.test(x) && !x.includes('<b>A</b>') && x.includes('&lt;img') && x.includes('&lt;s&gt;Ani'), x.slice(0, 200));

  /* Uji mutasi: tiap perubahan sengaja pada komponen harus membuat perbandingan gagal pada sebagian keadaan. */
  console.log('   Uji mutasi pada komponen');
  const mutasi = [
    ['teks paket', "Mengisi semua aturan di bagian bawah sekaligus.", "Mengisi aturan di bagian bawah."],
    ['KKM gKali', "Syarat nilai latihan (KKM {kkm})", "Syarat nilai latihan (KKM {kkm + 1})"],
    ['pilihan kesempatan', "[3, '3 kali']", "[4, '4 kali']"],
    ['default pandu', "aktif={d.pandu !== false}", "aktif={!!d.pandu}"],
    ['data-lkm kunci', 'data-lkm={nama}', 'data-lkm={nama + "x"}'],
    ['nomor bagian', "const nomor = () => ++no;", "const nomor = () => no++;"],
    ['label buka kunci', "Buka kunci {o.label}", "Buka {o.label}"],
    ['pemisah terkunci', "map((o) => o.label).join(', ')", "map((o) => o.label).join('; ')"],
    ['aria-pressed ujian', "aria-pressed={uj}", "aria-pressed={!uj}"],
    ['bagian Tahap hanya Ujian', '<Bagian no={nomor()} judul="Latihan sebelum Ujian"', '<Bagian no={nomor()} judul="Latihan sebelum ujian"'],
    ['tombol Muat status', "s.sibuk ? 'Memuat...' : 'Muat status'", "s.sibuk ? 'Memuat' : 'Muat status'"],
    ['foto tersimpan', "join('; ')", "join(', ')"],
    ['indeks foto', "defaultChecked={w.indexOf(i) > -1}", "defaultChecked={w.indexOf(i) > 0}"],
    ['nilai jadwal', 'data-lkm="tutup" defaultValue={teks(d.tutup)}', 'data-lkm="tutup" defaultValue={teks(d.buka)}'],
    ['data-v buka kunci', 'data-v={o.id}', 'data-v={o.label}'],
    ['opsi Sampai', "Sampai {o.label}", "Sampai {o.v}"],
    ['pilihan pertBuka', "defaultValue={sel}", "defaultValue={sel + 1}"],
    ['kelas judul', "ke semua LKPD ${kelasJudul}", "ke semua LKPD"],
  ];
  let tangkap = 0;
  for (const [nama, dari, ke] of mutasi) {
    if (!asli.includes(dari)) { cek('mutasi dapat diterapkan: ' + nama, false, 'potongan tidak ditemukan'); continue; }
    const RM = await muat(asli.replace(dari, ke));
    let terdeteksi = false;
    for (let u = 0; u < 700 && !terdeteksi; u++) {
      keadaan(u);
      const lama = norm(dalamPanel(ctx.lkmPanel()) || ''), data = ctx.lkmPanelReactData();
      if (data && norm(RM.renderToStaticMarkup(RM.createElement(RM.PanelPengaturanLkpd, data))) !== lama) terdeteksi = true;
    }
    cek('mutasi terdeteksi: ' + nama, terdeteksi);
    if (terdeteksi) tangkap++;
  }
  console.log('   ' + tangkap + ' dari ' + mutasi.length + ' mutasi terdeteksi');
}

/* ---------- B. Pemasangan di js/lkpd-mode.js ---------- */
console.log('B. Pemasangan (bundel malas, cadangan HTML lama) dan data mentah');
const dunia = buatDunia({ kunci: true });
const D = dunia;
D.run("var Cloud={on:false}; function lk2Is(m){return !!(m&&m.v2)}", 'stub-panel');
const pasang = (opsi = {}) => {
  const dimuat = [], dipasang = [];
  const wadah = { id: 'lkm-panel' };
  D.ctx.document.getElementById = (id) => (id === 'lkm-panel' && opsi.tanpaWadah !== true ? wadah : null);
  D.ctx.MALAS_PETA = opsi.peta || {};
  D.ctx.muatMalas = opsi.tanpaPemuat ? undefined : (p) => { dimuat.push(p); return opsi.gagalMuat ? Promise.reject(new Error('x')) : Promise.resolve().then(() => { if (opsi.setelahMuat) D.ctx.LkpdReact = { daftar() {}, panel: (e, d) => dipasang.push({ e, d }) }; }); };
  D.ctx.LkpdReact = opsi.sudahAda ? { daftar() {}, panel: (e, d) => dipasang.push({ e, d }) } : opsi.bundelLama ? { daftar() {} } : undefined;
  return { dimuat, dipasang, wadah };
};
const tunggu = () => new Promise((r) => setTimeout(r, 5));
const siapkan = () => {
  const m = { id: 'LKPD-DDO-ALT-02', title: 'Cek aki', kelas: 'X', unit: 'U', status: 'published', steps: [], quiz: [], checks: [['Aki', 'Ukur 12 V'], ['Rem', 'Tebal kampas']], fotoWajib: [1], v2: { pertemuan: [{ n: 1, kegiatan: [1] }, { n: 2, kegiatan: [2] }] }, kunci: true, pertBuka: 0 };
  D.ctx.__mods = JSON.parse(JSON.stringify([m])); D.run('LKPD_MODULES=__mods', 'pasang');
  D.setG('STAFF', true); D.setG('S.kelas', 'X'); D.setG('S.kkm', 80); D.setG('LKM.edit', m.id); D.setG('LKM.d', { mode: 'ujian', maxTry: 1, tampil: true, kunci: true, pertBuka: 0, fotoWajib: [1], buka: '', tutup: '' });
  D.setG('Cloud.on', true); D.setG('LKK.all', { [m.id]: [{ id: 'k1', sid: 's1', moduleId: m.id, label: 'kunci|2' }, { id: 'k2', sid: 's1', moduleId: m.id, label: 'kunci|1' }] });
  D.setG('S.users', [{ id: 's1', nama: 'Ani' }]); D.setG('LKK.busy', false); D.setG('LKK.msg', '');
};
{
  siapkan();
  let t = pasang({});
  D.ctx.lkReactPanel(); await tunggu();
  cek('belum terdaftar di muat-malas: tidak mengunduh dan tidak menggambar', t.dimuat.length === 0 && t.dipasang.length === 0);
  t = pasang({ peta: { 'js/lkpd-react.js': 'abcd1234' }, setelahMuat: true });
  D.ctx.lkReactPanel(); await tunggu();
  cek('terdaftar: dimuat malas satu kali lalu menggambar ke #lkm-panel', t.dimuat.length === 1 && t.dimuat[0] === 'js/lkpd-react.js' && t.dipasang.length === 1 && t.dipasang[0].e === t.wadah, JSON.stringify(t.dimuat));
  const d = t.dipasang[0] && t.dipasang[0].d;
  cek('data: modul (judul, komponen, foto tersimpan), draf, KKM, judul kelas', d && d.modul.title === 'Cek aki' && d.modul.checks.length === 2 && JSON.stringify(d.modul.fotoWajib) === '[1]' && d.draf.mode === 'ujian' && d.kkm === 80 && d.kelasJudul === 'Kelas X', JSON.stringify(d && d.kkm));
  cek('data: draf adalah LKM.d yang sama (tidak disalin)', d && d.draf === D.G('LKM.d'));
  cek('data kunci: pilihan dan status siswa terurut menurut nomor', d && d.kunci && d.kunci.opsi.length === 2 && d.kunci.status.cloud === true && d.kunci.status.belumMuat === false && d.kunci.status.baris.length === 1 && d.kunci.status.baris[0].nama === 'Ani' && d.kunci.status.baris[0].kunci.map((o) => o.id).join() === 'k2,k1', JSON.stringify(d && d.kunci));
  t = pasang({ peta: { 'js/lkpd-react.js': 'abcd1234' }, gagalMuat: true });
  D.ctx.lkReactPanel(); await tunggu();
  cek('gagal dimuat: tampilan lama tetap, tanpa galat', t.dimuat.length === 1 && t.dipasang.length === 0);
  t = pasang({ sudahAda: true });
  D.ctx.lkReactPanel(); await tunggu();
  cek('sudah dimuat: langsung menggambar tanpa mengunduh lagi', t.dimuat.length === 0 && t.dipasang.length === 1);
  t = pasang({ bundelLama: true });
  D.ctx.lkReactPanel(); await tunggu();
  cek('bundel lama tanpa panel: tidak melakukan apa-apa', t.dimuat.length === 0 && t.dipasang.length === 0);
  t = pasang({ sudahAda: true, tanpaWadah: true });
  D.ctx.lkReactPanel(); await tunggu();
  cek('tanpa wadah (panel tidak terbuka): tidak melakukan apa-apa', t.dimuat.length === 0 && t.dipasang.length === 0);
  t = pasang({ peta: { 'js/lkpd-react.js': 'abcd1234' }, tanpaPemuat: true });
  D.ctx.lkReactPanel(); await tunggu();
  cek('tanpa muatMalas: tidak melakukan apa-apa', t.dimuat.length === 0 && t.dipasang.length === 0);
  t = pasang({ sudahAda: true });
  D.setG('LKM.d', null);
  D.ctx.lkReactPanel(); await tunggu();
  cek('panel sudah ditutup saat penggambaran terjadwal berjalan: tidak menggambar', t.dipasang.length === 0 && D.ctx.lkmPanelReactData() === null);
  siapkan(); t = pasang({ sudahAda: true });
  const html = D.ctx.lkmPanel();
  cek('lkmPanel memberi wadah #lkm-panel dan menjadwalkan penggambaran', /^<section class="card" id="lkm-panel">/.test(html));
  await tunggu();
  cek('penggambaran terjadwal berjalan setelah lkmPanel', t.dipasang.length === 1);
  D.setG('LKM.edit', null); t = pasang({ sudahAda: true });
  cek('tanpa panel terbuka: lkmPanel kosong dan tidak menjadwalkan', D.ctx.lkmPanel() === '' && (await tunggu(), t.dipasang.length === 0));
  /* Tanpa berkas kunci atau LKPD bukan v2: data kunci null (bagian itu tidak tampil). */
  siapkan(); D.ctx.__mods[0].v2 = {}; D.run('LKPD_MODULES=__mods', 'pasang2');
  cek('LKPD tanpa pertemuan ganda: data kunci null', D.ctx.lkmPanelReactData().kunci === null);
  D.ctx.lkkReactData = undefined;
  cek('berkas kunci tidak ada: data kunci null', D.ctx.lkmPanelReactData().kunci === null);
}

/* ---------- C. Berkas dan CI ---------- */
console.log('C. Berkas dan CI');
const main = baca('react/src/app/main-lkpd.tsx');
cek('entri memasang window.LkpdReact.panel di samping daftar', /LkpdReact/.test(main) && /daftar:/.test(main) && /panel:/.test(main));
const yml = baca('.github/workflows/pages.yml');
cek('CI menjalankan uji markup panel (job react)', /node \.\.\/tools\/uji-lkpd-panel\.mjs/.test(yml));
const mode = baca('js/lkpd-mode.js');
cek('tampilan lama tetap ada sebagai cadangan (lkmPanel masih memanggil lkpLayout)', /return lkpLayout\(m,d\)/.test(mode) && /function lkpLayout\(/.test(baca('js/lkpd-pandu.js')) && /function lkkPanel\(/.test(baca('js/lkpd-kunci.js')));
const comp = baca('react/src/features/lkpd/PanelPengaturan.tsx');
cek('komponen tanpa dangerouslySetInnerHTML', !/dangerouslySetInnerHTML/.test(comp));
cek('komponen tidak memakai state atau efek (isian tetap dikelola penangan lama)', !/useState|useEffect|useReducer/.test(comp));

console.log((dilewati ? '\n(' + dilewati + ' bagian dilewati)' : '') + (gagal ? '\nGAGAL: ' + gagal + ' dari ' + (lulus + gagal) : '\nSemua lolos: ' + lulus + ' dari ' + lulus));
process.exit(gagal ? 1 : 0);

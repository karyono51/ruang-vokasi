/* Uji pemasangan layar Alumni React-TS (js/alumni.js + js/alumni-react.js): node tools/uji-alumni-react.mjs
   Mencakup: HTML lama jadi isi awal dan cadangan, modul dimuat malas, data yang diberikan ke React, perilaku tanpa dan dengan modul,
   pendaftaran di index.html / service worker / CI. Tampilan React sendiri diuji oleh Vitest (react/src/features/alumni). */
import fs from 'node:fs'; import vm from 'node:vm';
let gagal = 0;
const T = (n, c, i) => { console.log((c ? '  ok   ' : '  GAGAL ') + n + (c ? '' : ' -> ' + JSON.stringify(i))); if (!c) gagal++; };
const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

function boot({ muat }) {
  const hs = {}, els = {}, panggil = [], dimuat = [];
  const el = (id) => (els[id] = els[id] || { id, innerHTML: 'LAMA' });
  const ctx = {
    console, Math, JSON, Object, Array, Number, String, Date, Promise, parseInt, setTimeout: () => 0, navigator: { onLine: true },
    localStorage: { getItem: () => null, setItem() {} },
    document: { addEventListener(t, f) { (hs[t] = hs[t] || []).push(f); }, getElementById: (id) => (ctx.ADA.includes(id) ? el(id) : null), querySelector: () => null },
    window: {}, ICO: { chev: '' }, NAVTABS: [], NAVPERM: {}, V: { mode: 'list' }, svg: () => '',
    S: { tab: 'alumni', user: { id: 'u1', nama: 'Guru', sekolah: 'MEDINA' } }, CFG: { DB: 'tbsm' }, Appwrite: { ID: { unique: () => 'x' } },
    can: () => true, isLihat: () => false, schKode: () => 'MEDINA', schLintas: () => false, esc: (s) => String(s == null ? '' : s), toast() {}, uid: () => 'u',
    render() {}, viewKatalog: () => '', uiConfirm: async () => true, Cloud: { on: false }, ADA: ['al-list', 'al-dasbor'],
    muatMalas: (p) => { dimuat.push(p); return muat(ctx); },
  };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(baca('js/alumni.js') + '\n;this.ALM=ALM;this.alIsiDaftar=alIsiDaftar;this.alIsiDasbor=alIsiDasbor;this.viewAlumniDasbor=viewAlumniDasbor;this.viewAlumniDaftar=viewAlumniDaftar;', ctx);
  ctx.AlumniReact = undefined;
  const pasangReact = () => { ctx.AlumniReact = { daftar: (e, d) => panggil.push(['daftar', e.id, d]), dasbor: (e, d) => panggil.push(['dasbor', e.id, d]) }; };
  return { ctx, hs, els, panggil, dimuat, pasangReact };
}
const tunggu = () => new Promise((r) => setImmediate(r));
const data = [{ id: '1', nama: 'Citra', nisn: '1', prodi: 'TSM', tahun: '2024', status: 'bekerja', t: {}, sekolah: 'MEDINA' }];

(async () => {
  console.log('Tanpa modul React (belum dimuat): tampilan lama tetap jalan');
  let b = boot({ muat: () => new Promise(() => {}) });
  b.ctx.ALM.rows = data; b.ctx.ALM.loaded = true; b.ctx.ALM.q = 'citra';
  b.ctx.alIsiDaftar();
  T('daftar diisi HTML lama saat modul belum ada', /Citra/.test(b.els['al-list'].innerHTML) && b.els['al-list'].innerHTML !== 'LAMA');
  T('modul alumni-react dimuat malas', b.dimuat.length === 1 && b.dimuat[0] === 'js/alumni-react.js', b.dimuat);
  T('belum ada panggilan ke React', b.panggil.length === 0);

  console.log('Modul gagal dimuat: HTML lama dipertahankan');
  b = boot({ muat: () => Promise.reject(new Error('x')) });
  b.ctx.ALM.rows = data; b.ctx.ALM.loaded = true;
  b.ctx.alIsiDaftar(); b.ctx.alIsiDasbor(); await tunggu();
  T('daftar tetap berisi HTML lama', /Citra/.test(b.els['al-list'].innerHTML));
  T('tidak ada galat tak tertangani dan tidak ada panggilan React', b.panggil.length === 0);

  console.log('Modul selesai dimuat: data mentah diberikan ke React');
  b = boot({ muat: (c) => { c.AlumniReact = { daftar: (e, d) => b.panggil.push(['daftar', e.id, d]), dasbor: (e, d) => b.panggil.push(['dasbor', e.id, d]) }; return Promise.resolve(); } });
  b.ctx.ALM.rows = data; b.ctx.ALM.loaded = true; b.ctx.ALM.th = '2024'; b.ctx.ALM.q = 'c';
  b.ctx.alIsiDaftar(); b.ctx.alIsiDasbor(); await tunggu();
  const d1 = b.panggil.find((x) => x[0] === 'daftar'), d2 = b.panggil.find((x) => x[0] === 'dasbor');
  T('daftar: elemen al-list, baris dan saringan benar', d1 && d1[1] === 'al-list' && d1[2].rows.length === 1 && d1[2].f.q === 'c' && d1[2].f.th === '2024' && d1[2].boleh === true, d1);
  T('dasbor: elemen al-dasbor, baris dan tahun benar', d2 && d2[1] === 'al-dasbor' && d2[2].rows.length === 1 && d2[2].th === '2024', d2);
  b.panggil.length = 0; b.els['al-list'].innerHTML = 'MILIK-REACT';
  b.ctx.alIsiDaftar();
  T('setelah modul ada, innerHTML tidak disentuh lagi (milik React)', b.els['al-list'].innerHTML === 'MILIK-REACT');
  T('setelah modul ada, React dipanggil langsung (tanpa tunggu)', b.panggil.length === 1 && b.panggil[0][0] === 'daftar');

  console.log('Pemicu');
  b.panggil.length = 0;
  for (const f of b.hs.input || []) f({ target: { id: 'al-q', value: 'zz' } });
  T('mengetik di kolom cari memperbarui saringan q dan memanggil React', b.ctx.ALM.q === 'zz' && b.panggil.some((x) => x[0] === 'daftar' && x[2].f.q === 'zz'));
  for (const f of b.hs.change || []) f({ target: { id: 'al-pr', value: 'TKJ', dataset: {} } });
  T('ganti prodi memanggil React dengan pr baru', b.ctx.ALM.pr === 'TKJ' && b.panggil.some((x) => x[0] === 'daftar' && x[2].f.pr === 'TKJ'));
  b.panggil.length = 0; b.ctx.render();
  T('render() menggambar ulang daftar dan dasbor lewat React', b.panggil.some((x) => x[0] === 'daftar') && b.panggil.some((x) => x[0] === 'dasbor'), b.panggil.map((x) => x[0]));

  console.log('Tampilan lama sebagai cadangan');
  const dasbor = b.ctx.viewAlumniDasbor();
  T('dasbor lama dibungkus #al-dasbor (penampung React)', dasbor.includes('<div id="al-dasbor">') && dasbor.endsWith('</div>'));
  T('daftar lama punya #al-list', b.ctx.viewAlumniDaftar().includes('<div id="al-list">'));

  console.log('Pendaftaran berkas');
  const idx = baca('index.html'), sw = baca('service-worker.js'), yml = baca('.github/workflows/pages.yml');
  const peta = JSON.parse(/id="muat-malas">([^<]*)</.exec(idx)[1]);
  T('alumni-react.js terdaftar sebagai modul malas', 'js/alumni-react.js' in peta);
  T('tidak dimuat berurutan di index.html', !/<script src="js\/alumni-react\.js/.test(idx));
  T('masuk cache offline', sw.includes("'js/alumni-react.js?v=" + peta['js/alumni-react.js'] + "'"));
  T('CI membandingkan hasil build alumni-react.js', yml.includes('../js/alumni-react.js'));
  T('berkas bundel ada dan memasang AlumniReact', fs.existsSync(new URL('../js/alumni-react.js', import.meta.url)) && baca('js/alumni-react.js').includes('AlumniReact'));
  console.log(gagal ? '\n' + gagal + ' GAGAL' : '\nSemua uji Alumni React lolos');
  process.exit(gagal ? 1 : 0);
})();

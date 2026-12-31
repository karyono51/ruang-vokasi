/* Dunia lama untuk uji daftar LKPD (E2a, E2b): memuat js/lkpd-mode.js, lkpd-kelas.js, lkpd-pandu.js, lkpd-elemen.js, dan data Akademik asli ke vm,
   beserta modul uji dan pembangkit data acak dengan benih tetap. Dipakai tools/uji-lkpd-daftar.mjs dan tools/uji-lkpd-react.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const src = (f) => fs.readFileSync(path.join(root, 'js', f), 'utf8');
export const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** opsi.pembungkus: ikut memuat js/lkpd-analisis.js dan js/lkpd-io.js (pembungkus lkListView yang menyisipkan tombol Analisis dan Ekspor).
    opsi.kunci: ikut memuat js/lkpd-kunci.js (panel kunci pertemuan di Pengaturan; E3b). */
export function buatDunia(opsi = {}) {
  const listeners = [];
  const el = () => ({ style: {}, dataset: {}, classList: { toggle() {}, contains() { return false } }, appendChild() {}, setAttribute() {}, querySelector() { return null }, querySelectorAll() { return [] }, closest() { return null } });
  const ctx = vm.createContext({
    console, Math, JSON, Object, Array, Date, String, Number, isFinite, isNaN, parseInt, setTimeout, setInterval() {}, clearInterval() {}, localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
    navigator: { onLine: true }, window: { scrollTo() {} },
    document: { createElement: el, head: el(), body: el(), addEventListener(t, f) { listeners.push({ t, f }); }, querySelectorAll() { return [] }, getElementById() { return null }, querySelector() { return null } },
  });
  ctx.window = ctx; ctx.scrollTo = () => {};
  const run = (code, name) => vm.runInContext(code, ctx, { filename: name });
  const G = (e) => vm.runInContext(e, ctx);
  run(`
  var S={user:{id:'u1',nama:'Budi',kelas:'X'},lkpd:[],lkpdModules:[],kkm:75,kelas:'X'};
  var KELAS={X:{judul:'Kelas X',sub:'Fase E',fase:'E'},XI:{judul:'Kelas XI',sub:'Fase F',fase:'F'},XII:{judul:'Kelas XII',sub:'Fase F',fase:'F'}};
  var STAFF=false,BOLEH=['X','XI','XII'],ASING={};
  function isStaff(){return STAFF}function kelasBoleh(){return BOLEH}
  function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function lkEsc(x){return esc(x)}
  function toast(){}function render(){}function lkRefreshModules(){}function lkTampil(){return true}
    function lkBuildModule(){}function lkSubmit(){}function persist(){}
  function schAkunOk(m){return !ASING[m.id]}
  function schHasilList(L){return (L||[]).filter(function(r){return !r.asing})}
  var LK={module:'',tab:'materi',detail:null,editor:null,preview:false,open:false};
  function viewLKPD(){return 'ORIG'}
  var LKPD_MODULES=[];
  var window=this;
  `, 'stub');
  run(src('lkpd.js').split('\n').filter((l) => /^function lkHasK|^function lkNilai/.test(l)).join('\n'), 'lkHasK-asli');
  run(src('akademik-data.js'), 'akademik-data.js');
  for (const f of ['lkpd-elemen.js', 'lkpd-kelas.js', 'lkpd-pandu.js', 'lkpd-mode.js'].concat(opsi.pembungkus ? ['lkpd-analisis.js', 'lkpd-io.js'] : []).concat(opsi.kunci ? ['lkpd-kunci.js'] : [])) {
    /* Pembungkus di berkas ini memanggil fungsi mesin LKPD lain saat dimuat; yang belum ada diganti fungsi kosong (tidak dipakai daftar). */
    for (let coba = 0; ; coba++) {
      try { run(src(f), f); break; } catch (e) {
        const nama = /^(\w+) is not defined/.exec(e.message);
        if (!nama || coba > 40) { console.log('Gagal memuat ' + f + ': ' + e.message); process.exit(2); }
        if (process.env.LKPD_DEBUG_STUB) console.log('stub', f, nama[1]);
        ctx[nama[1]] = function () { return ''; };
      }
    }
  }

  /* ---------- Modul uji: modul v2 asli + sintetis (mode, tahap, jadwal, elemen, tanpa elemen) ---------- */
  const dasarModul = (id, o = {}) => Object.assign({ id, title: 'LKPD ' + id + ' <&> "uji"', unit: 'Unit ' + id, kelas: 'X', status: 'published', active: true, duration: 90, steps: [1, 2, 3], quiz: [1, 2], objectives: [], checks: [], safety: [], theory: [], tools: [], symptoms: [], rubric: {}, validation: {} }, o);
  const MODUL = [
    dasarModul('LKPD-DDO-ALT-01'), dasarModul('LKPD-DDO-ALT-02', { skkni: 'SKKNI 147/2019', v2: { jp: 20, pertemuan: [{}, {}, {}, {}, {}] } }),
    dasarModul('LKPD-DDO-ELK-01', { mode: 'latihan', elemen: 'm_ddo_3' }), dasarModul('LKPD-DDO-KOM-03', { maxTry: 2, status: 'draft', active: false }),
    dasarModul('LKPD-DDO-ZZZ-10', { tahap: true, gKali: 2, maxTry: 3, buka: '2026-12-01T07:00:00', tutup: '2027-01-30T17:00:00' }),
    dasarModul('LKPD-DDO-YYY-09', { tahap: true, fotoWajib: [0, 1] }), dasarModul('LKPD-DDO-XXX-11', { active: false }), dasarModul('LKPD-DDO-WWW-1', { buka: 'bukan tanggal', tutup: '' }),
    dasarModul('LKPD-DDO-ALT-05', { elemen: 'm_ddo_7', maxTry: 1, buka: '2027-06-01T07:00:00' }), dasarModul('LKPD-DDO-ALT-04', { elemen: 'tidak ada' }), dasarModul('LKPD-DDO-ALT-06', { maxTry: 1, elemen: 'm_ddo_3' }),
    dasarModul('LKPD-DDO-ASING-01'), dasarModul('LKPD-DDO-ZZZ-12', { elemen: 'm_ddo_2', mode: 'latihan', fotoWajib: [0] }),
    dasarModul('LKPD-TSM-PMT-01', { kelas: 'XI', mode: 'latihan' }), dasarModul('LKPD-TSM-PMT-02', { kelas: 'XI', tahap: true, maxTry: 1, tutup: '2020-01-01T00:00:00' }), dasarModul('LKPD-TSM-PMT-1x', { kelas: 'XI', title: 'Nomor bukan angka' }),
  ];
  ctx.__modul = JSON.parse(JSON.stringify(MODUL));
  run('LKPD_DEFAULT_MODULES=__modul;LKPD_MODULES=__modul;ASING["LKPD-DDO-ASING-01"]=true;', 'pasang-modul');
  const modulCtx = G('LKPD_MODULES');

  /* ---------- Pembangkit acak (benih tetap) ---------- */
  let benih = 20261220;
  const acak = () => { benih = (benih + 0x6d2b79f5) | 0; let t = Math.imul(benih ^ (benih >>> 15), 1 | benih); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pilih = (a) => a[Math.floor(acak() * a.length)];
  const bulat = (n) => Math.floor(acak() * n);
  const SEKARANG = new Date('2026-12-20T10:00:00').getTime();
  const bangunRekam = () => {
    const L = [];
    for (let n = bulat(14); n > 0; n--) {
      const m = pilih(MODUL.concat(MODUL.filter((x) => x.id === 'LKPD-DDO-ALT-06'), MODUL.filter((x) => x.id === 'LKPD-DDO-ALT-06'))), ts = SEKARANG - bulat(10) * 3600e3;
      const r = { id: 'r' + n, moduleId: pilih([m.id, m.id, m.id, 'LKPD-LAIN']), sid: pilih(['u1', 'u1', 'u2']), ts, score: pilih([0, 40, 60, 74, 75, 80, 100]), asing: acak() < 0.05 };
      const k = acak(); if (k < 0.3) r.koreksi = pilih([0, 50, 74, 75, 90, '', null, '88']);
      const p = acak(); r.payload = p < 0.4 ? JSON.stringify({ mode: 'latihan' }) : p < 0.6 ? { mode: 'latihan' } : p < 0.7 ? '{rusak' : p < 0.8 ? '' : p < 0.9 ? null : JSON.stringify({ mode: 'ujian' });
      L.push(r);
    }
    return L;
  };
  const setG = (nama, nilai) => { ctx.__n = nilai; run(nama + '=__n', 'set-' + nama); };
  const elemenDari = (m) => {
    const id = G('lkElOf(' + JSON.stringify({ id: m.id, elemen: m.elemen }) + ')');
    if (!id) return null;
    const e = G('lkElById(' + JSON.stringify(id) + ')');
    return { urut: e.urut, label: G('lkElLabel(' + JSON.stringify(id) + ')') };
  };


  return { ctx, run, G, MODUL, acak, pilih, bulat, SEKARANG, bangunRekam, setG, elemenDari, listeners };
}

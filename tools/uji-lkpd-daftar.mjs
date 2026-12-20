#!/usr/bin/env node
/* Uji perbandingan E2a LKPD: react/src/features/lkpd/daftar.ts (model daftar LKPD per kelas) harus sama dengan tampilan daftar lama
   (js/lkpd-mode.js `lkListView`, beserta lkpd-kelas.js, lkpd-pandu.js, lkpd-elemen.js). Cara: HTML asli dari lkListView() dibandingkan huruf demi huruf
   dengan HTML yang dibangun dari model oleh `htmlDariModel` (pembangun uji; bentuk HTML meniru tampilan lama), pada ratusan keadaan acak
   (peran, kelas, mode, tahap, jadwal, kiriman, KKM) dengan modul asli. Fungsi pendukung (jadwal, label waktu, gerbang tahap, pemilihan modul) juga dibandingkan langsung.
   Node 22 membaca .ts langsung.   node tools/uji-lkpd-daftar.mjs */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (f) => fs.readFileSync(path.join(root, 'js', f), 'utf8');
const D = await import('../react/src/features/lkpd/daftar.ts');
let lulus = 0, gagal = 0;
const cek = (nama, kondisi, info) => { if (kondisi) lulus++; else { gagal++; if (gagal <= 12) console.log('  GAGAL ' + nama + (info !== undefined ? '  -> ' + info : '')); } };
const j = (x) => JSON.stringify(x, (k, v) => (typeof v === 'number' && !Number.isFinite(v) ? '#' + String(v) : v === undefined ? '#undef' : v));
const sama = (nama, lama, baru) => cek(nama, j(lama) === j(baru), 'lama ' + j(lama) + ' baru ' + j(baru));
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- Dunia lama ---------- */
const el = () => ({ style: {}, dataset: {}, classList: { toggle() {}, contains() { return false } }, appendChild() {}, setAttribute() {}, querySelector() { return null }, querySelectorAll() { return [] }, closest() { return null } });
const ctx = vm.createContext({
  console, Math, JSON, Object, Array, Date, String, Number, isFinite, isNaN, parseInt, setTimeout, setInterval() {}, clearInterval() {}, localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: { onLine: true }, window: { scrollTo() {} },
  document: { createElement: el, head: el(), body: el(), addEventListener() {}, querySelectorAll() { return [] }, getElementById() { return null }, querySelector() { return null } },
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
function toast(){}function render(){}function lkRefreshModules(){}
function schAkunOk(m){return !ASING[m.id]}
function schHasilList(L){return (L||[]).filter(function(r){return !r.asing})}
var LK={module:'',tab:'materi',detail:null,editor:null,preview:false,open:false};
function viewLKPD(){return 'ORIG'}
var LKPD_MODULES=[];
var window=this;
`, 'stub');
run(src('lkpd.js').split('\n').filter((l) => /^function lkHasK|^function lkNilai/.test(l)).join('\n'), 'lkHasK-asli');
run(src('akademik-data.js'), 'akademik-data.js');
for (const f of ['lkpd-elemen.js', 'lkpd-kelas.js', 'lkpd-pandu.js', 'lkpd-mode.js']) {
  /* Pembungkus di berkas ini memanggil fungsi mesin LKPD lain saat dimuat; yang belum ada diganti fungsi kosong (tidak dipakai daftar). */
  for (let coba = 0; ; coba++) {
    try { run(src(f), f); break; } catch (e) {
      const nama = /^(\w+) is not defined/.exec(e.message);
      if (!nama || coba > 40) { console.log('Gagal memuat ' + f + ': ' + e.message); process.exit(2); }
      ctx[nama[1]] = function () { return ''; };
    }
  }
}
/* lkpd-kelas.js membungkus viewLKPD; yang diuji adalah lkListView dasar (belum dibungkus lkpd-analisis dan lkpd-io). */
cek('lkListView dasar termuat', typeof ctx.lkListView === 'function');
cek('lkElGroup, lkpGate, lkmLock termuat', typeof ctx.lkElGroup === 'function' && typeof ctx.lkpGate === 'function' && typeof ctx.lkmLock === 'function');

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

/* ---------- Pembangun HTML dari model (meniru tampilan lama) ---------- */
const pilH = (p) => '<span class="pill ' + p.k + '">' + esc(p.t) + '</span>';
const aksiH = (a) => '<button type="button" class="btn ' + (a.primer ? 'primary ' : '') + 'small" ' + (a.lewat === 'lkio' ? 'data-lkio' : 'data-act') + '="' + esc(a.act) + '"' + (a.v !== undefined ? ' data-v="' + esc(a.v) + '"' : '') + '>' + esc(a.label) + '</button>';
const kartuH = (k, staf) => {
  const acts = staf ? '<div class="row" style="flex-wrap:wrap;gap:6px">' + k.aksi.map(aksiH).join('') + '</div>' : k.kunci ? '<span class="pill warn">' + esc(k.kunci) + '</span>' : k.aksi.map(aksiH).join('');
  let h = '<article class="card job ' + k.kelasKartu + '"><div class="row sb"><h3 class="grow">' + esc(k.judul) + '</h3>' + (k.tampil ? pilH(k.tampil) : '') + '</div>' +
    '<div class="meta"><span>' + esc(k.unit) + '</span><span class="mono">' + esc(k.waktu) + '</span><span>' + k.ringkas + '</span></div>' +
    (k.skkni ? '<details class="lk-elnote"><summary class="note">Kode SKKNI</summary><div class="note mono">' + esc(k.skkni) + '</div></details>' : '') +
    '<div class="lkm-tags">' + k.tag.map(pilH).join('') + '</div><div class="row sb" style="flex-wrap:wrap;gap:8px">' + k.status.map(pilH).join(' ') + '</div>' + acts + '</article>';
  if (k.elemen) { const z = h.lastIndexOf('</article>'); h = h.slice(0, z) + '<details class="lk-elnote"><summary class="note">Elemen CP</summary><div class="note">' + esc(k.elemen.label) + '</div></details>' + h.slice(z); }
  return h;
};
const htmlDariModel = (h, staf) =>
  '<div class="row sb"><div><h2>' + esc(h.judul) + '</h2><p class="note">' + esc(h.sub) + '</p></div><span class="pill plain">' + h.jumlah + ' LKPD</span></div>' +
  '<p class="note">' + h.catatan + '</p>' +
  (staf ? '<div class="row" style="flex-wrap:wrap;gap:6px">' + h.tombolAtas.map(aksiH).join('') + '</div>' : '<div class="row">' + h.tombolAtas.map(aksiH).join('') + '</div>') +
  '<div class="jobs">' + (h.kartu.length ? h.kartu.map((k) => kartuH(k, staf)).join('') : '<div class="card muted">' + h.kosong + '</div>') + '</div>';

/* ---------- 1. Daftar utuh: HTML lama = HTML dari model ---------- */
console.log('1. lkListView lama dibandingkan dengan HTML dari model (modul asli, keadaan acak)');
const ULANG = 1500;
let beda = 0;
const LIPUTAN = { 'kartu': /<article/g, 'Elemen CP': /Elemen CP<\/summary>/g, 'Kode SKKNI': /Kode SKKNI/g, 'Tahap 1': /Tahap 1: Latihan/g, 'Tahap 2': /Tahap 2: Ujian/g, 'Remedial': />Remedial</g, 'Kompeten': />Kompeten · /g, 'Belum kompeten': /Belum kompeten · /g, 'Menunggu guru': /Menunggu guru/g, 'jadwal terkunci': /pill warn">(Belum dibuka|Sudah ditutup)/g, 'Lihat materi': /Lihat materi/g, 'Skor latihan': /Skor latihan terakhir/g, 'Foto wajib': /Foto wajib/g, 'Bertahap (guru)': /Bertahap: Latihan/g, 'daftar kosong': /card muted/g, 'JP pertemuan': /20 JP · 5 pertemuan/g };
const hitung = {};
for (let u = 0; u < ULANG; u++) {
  const staf = acak() < 0.4, kelas = pilih(['X', 'X', 'XI', 'XII', 'ZZ']), boleh = pilih([['X', 'XI', 'XII'], ['X'], ['XI']]);
  const kkm = pilih([75, 75, 60, 80, 90, 0, undefined, '85']), rekam = bangunRekam(), sekarang = pilih([SEKARANG, SEKARANG, new Date('2027-02-15T10:00:00').getTime(), new Date('2026-11-01T10:00:00').getTime()]);
  setG('STAFF', staf); setG('BOLEH', boleh); setG('S.lkpd', rekam); setG('S.kkm', kkm); setG('S.kelas', kelas); setG('S.user', { id: 'u1', nama: 'Budi', kelas: 'X' });
  run('Date.now=function(){return ' + sekarang + '}', 'jam');
  const lama = ctx.lkListView();
  for (const [n, re] of Object.entries(LIPUTAN)) hitung[n] = (hitung[n] || 0) + (lama.match(re) || []).length;
  const kelasPakai = D.kelasAktif(boleh, kelas);
  cek('S.kelas dikoreksi sama #' + u, G('S.kelas') === kelasPakai, G('S.kelas') + ' vs ' + kelasPakai);
  const pasangan = JSON.parse(JSON.stringify(MODUL)), mods = D.modulKelas(pasangan, kelasPakai, staf, (m) => m.id !== 'LKPD-DDO-ASING-01');
  const info = D.infoKelas(G('KELAS'), kelasPakai);
  const rekamSekolah = rekam.filter((r) => !r.asing);
  const h = D.halamanDaftar(mods, info, boleh.length, { staf, rekam: rekamSekolah, sid: 'u1', kkm, sekarang, elemenDari });
  const baru = htmlDariModel(h, staf);
  if (lama !== baru) { beda++; if (beda <= 3) { let i = 0; while (i < lama.length && lama[i] === baru[i]) i++; console.log('  BEDA #' + u + ' staf=' + staf + ' kelas=' + kelasPakai + ' kkm=' + kkm + ' di posisi ' + i + '\n   lama: ' + lama.slice(Math.max(0, i - 60), i + 140) + '\n   baru: ' + baru.slice(Math.max(0, i - 60), i + 140)); } }
  cek('lkListView sama #' + u, lama === baru);
}
console.log('   ' + ULANG + ' keadaan, ' + beda + ' berbeda');
console.log('   Liputan (jumlah kemunculan pada HTML lama): ' + Object.entries(hitung).map(([n, v]) => n + ' ' + v).join(', '));
for (const [n, v] of Object.entries(hitung)) cek('liputan ' + n + ' muncul', v > 0, v);
run('Date.now=Date.now', 'jam');

/* ---------- 2. Fungsi pendukung dibandingkan langsung ---------- */
console.log('2. Fungsi pendukung');
const nyata = () => Object.keys(G('LKPD_MODULES')).length;
cek('modul termuat', nyata() === MODUL.length);
const SEMUA = JSON.parse(JSON.stringify(MODUL)).concat([null, {}, { mode: 'latihan', maxTry: '3', buka: 'x' }, { maxTry: -4, gKali: '2', tahap: 1 }, { showKey: false, hideTeori: false, pandu: false }]);
for (const m of SEMUA) {
  ctx.__m = m;
  const lamaDasar = G('lkmCfgBase(__m)');
  sama('konfigDasar ' + j(m && m.id), lamaDasar, D.konfigDasar(m));
}
for (let u = 0; u < 400; u++) {
  const m = pilih(MODUL), rekam = bangunRekam(), kkm = pilih([75, 60, 80, 0, undefined, '85', 'x']), sekarang = pilih([SEKARANG, SEKARANG + 90 * 86400e3]);
  setG('STAFF', false); setG('S.lkpd', rekam); setG('S.kkm', kkm); setG('S.user', { id: 'u1' }); ctx.__m = G('LKPD_MODULES').find((x) => x.id === m.id);
  run('Date.now=function(){return ' + sekarang + '}', 'jam');
  const rs = D.rekamModul(rekam.filter((r) => !r.asing), m.id, false, 'u1');
  const g = D.gerbangTahap(m, rs, kkm);
  sama('gerbangTahap #' + u, G('lkpGate(__m)'), g);
  sama('konfigBerlaku siswa #' + u, G('lkmCfg(__m)'), D.konfigBerlaku(m, false, g));
  setG('STAFF', true);
  sama('konfigBerlaku guru #' + u, G('lkmCfg(__m)'), D.konfigBerlaku(m, true, null));
  sama('kunciJadwal #' + u, G('lkmLock(__m)'), D.kunciJadwal(D.konfigDasar(m), sekarang));
  sama('labelWaktu #' + u, G('lkmWaktuLabel(__m)'), D.labelWaktu(m));
  for (const x of rekam) { ctx.__x = x; cek('modeRekam', G('lkmModeOf(__x)') === D.modeRekam(x)); cek('nilaiRekam', Object.is(G('lkNilai(__x)'), D.nilaiRekam(x))); cek('adaKoreksi', G('lkHasK(__x)') === D.adaKoreksi(x)); }
}
run('Date.now=Date.now', 'jam');
/* Gerbang tahap: kasus tangan (waktu sama, remedial, jatah habis, dua kali berturut-turut). */
{
  const L = (ts, score, mode) => ({ id: 'h' + ts + mode, moduleId: 'LKPD-DDO-ZZZ-10', sid: 'u1', ts, score, payload: JSON.stringify({ mode }) });
  const KASUS = [
    [], [L(1000, 90, 'latihan')], [L(1000, 90, 'latihan'), L(2000, 90, 'latihan')], [L(1000, 50, 'ujian'), L(1000, 90, 'latihan')], [L(1000, 50, 'ujian'), L(1001, 90, 'latihan'), L(1002, 90, 'latihan')],
    [L(1000, 50, 'ujian'), L(2000, 50, 'ujian'), L(3000, 50, 'ujian')], [L(1000, 90, 'latihan'), L(2000, 40, 'latihan'), L(3000, 90, 'latihan')], [L(1000, 90, 'ujian'), L(2000, 90, 'latihan'), L(3000, 90, 'latihan')],
    [L(1000, 50, 'ujian'), L(1500, 90, 'latihan'), L(1700, 90, 'latihan'), L(2000, 75, 'ujian')],
  ];
  setG('STAFF', false); setG('S.kkm', 75); setG('S.user', { id: 'u1' });
  KASUS.forEach((rs, i) => {
    setG('S.lkpd', rs); ctx.__m = G('LKPD_MODULES').find((x) => x.id === 'LKPD-DDO-ZZZ-10');
    sama('gerbang kasus tangan ' + i, G('lkpGate(__m)'), D.gerbangTahap(MODUL.find((x) => x.id === 'LKPD-DDO-ZZZ-10'), rs, 75));
  });
  setG('S.lkpd', [L(1000, 50, 'ujian'), L(1000, 90, 'latihan')]); ctx.__m = G('LKPD_MODULES').find((x) => x.id === 'LKPD-DDO-ZZZ-10');
  cek('latihan pada detik yang sama dengan Ujian gagal tidak dihitung', G('lkpGate(__m)').run === 0 && G('lkpGate(__m)').remedial);
}
/* Batas jadwal tepat pada detik buka dan tutup. */
for (const sekarang of [new Date('2026-12-01T07:00:00').getTime(), new Date('2027-01-30T17:00:00').getTime(), new Date('2026-12-01T06:59:59').getTime(), new Date('2027-01-30T17:00:01').getTime()]) {
  run('Date.now=function(){return ' + sekarang + '}', 'jam'); setG('STAFF', false);
  ctx.__m = G('LKPD_MODULES').find((x) => x.id === 'LKPD-DDO-ZZZ-10');
  sama('batas jadwal ' + sekarang, G('lkmLock(__m)'), D.kunciJadwal(D.konfigDasar(MODUL.find((x) => x.id === 'LKPD-DDO-ZZZ-10')), sekarang));
}
run('Date.now=Date.now', 'jam');
for (const s of [undefined, null, '', 'x', '2026-12-01T07:00:00', '2026-12-01', 0, 1e15, 'bukan tanggal']) { ctx.__s = s; sama('formatJadwal ' + j(s), G('lkmFmt(__s)'), D.formatJadwal(s)); }
for (const id of ['LKPD-DDO-ALT-02', 'X-1', 'abc', '', null, undefined, 12, 'LKPD-X-06-', 'LKPD-TSM-PMT-1x']) { ctx.__id = id; sama('nomorLkpd ' + j(id), G('lkcNum(__id)'), D.nomorLkpd(id)); }
for (const staf of [true, false]) for (const kelas of ['X', 'XI', 'XII', 'ZZ']) {
  setG('STAFF', staf);
  const lama = G('lkcModules(' + JSON.stringify(kelas) + ',' + staf + ')').map((m) => m.id);
  sama('modulKelas ' + kelas + ' staf=' + staf, lama, D.modulKelas(JSON.parse(JSON.stringify(MODUL)), kelas, staf, (m) => m.id !== 'LKPD-DDO-ASING-01').map((m) => m.id));
}
for (const k of ['X', 'ZZ', '']) sama('infoKelas ' + k, G('lkcKelasInfo(' + JSON.stringify(k) + ')'), D.infoKelas(G('KELAS'), k));

/* ---------- 3. Tombol tambahan dari pembungkus (Analisis, Ekspor) dan kasus tepi ---------- */
console.log('3. Urutan tombol guru dengan pembungkus');
{
  const m = MODUL[0];
  const k = D.kartuLkpd(m, { staf: true, rekam: [], sid: 'u1', kkm: 75, sekarang: SEKARANG, ekspor: true, analisis: true });
  sama('urutan tombol guru lengkap', k.aksi.map((a) => a.label), ['Buka LKPD', 'Pratinjau', 'Edit', 'Ekspor', 'Analisis', 'Pengaturan', 'Sembunyikan']);
  sama('Ekspor lewat data-lkio, lainnya data-act', k.aksi.map((a) => a.lewat || 'act'), ['act', 'act', 'act', 'lkio', 'act', 'act', 'act']);
  const k0 = D.kartuLkpd(m, { staf: true, rekam: [], sid: 'u1', kkm: 75, sekarang: SEKARANG });
  sama('urutan tombol guru dasar', k0.aksi.map((a) => a.label), ['Buka LKPD', 'Pratinjau', 'Edit', 'Pengaturan', 'Sembunyikan']);
  const sembunyi = D.kartuLkpd(MODUL[3], { staf: true, rekam: [], sid: 'u1', kkm: 75, sekarang: SEKARANG });
  cek('LKPD tersembunyi: tombol Tampilkan', sembunyi.aksi[sembunyi.aksi.length - 1].label === 'Tampilkan' && sembunyi.tampil.t === 'Tersembunyi');
}
/* Tombol pembungkus pada HTML lama: keduanya menyisipkan tombol dengan teks dan atribut yang sama dengan model. */
{
  const sumber = src('lkpd-analisis.js') + src('lkpd-io.js');
  cek('pembungkus lama menyisipkan Analisis (lka-open) sebelum Pengaturan', /data-act="lka-open"[^]*?Analisis<\/button>\$&/.test(sumber) || sumber.includes('data-act="lka-open" data-v="$1">Analisis</button>$&'));
  cek('pembungkus lama menyisipkan Ekspor (data-lkio exp-one) sesudah Edit', sumber.includes('data-lkio="exp-one" data-v="\'+lkEsc(m.id)+\'">Ekspor</button>') && sumber.includes("data-act=\"lkc-edit\" data-v=\"'+lkEsc(m.id)+'\">Edit</button>'"));
}
console.log(gagal ? '\nGAGAL: ' + gagal + ' dari ' + (lulus + gagal) : '\nSemua lolos: ' + lulus + ' dari ' + lulus);
process.exit(gagal ? 1 : 0);

#!/usr/bin/env node
/* Uji perbandingan E1b LKPD: react/src/features/lkpd/nilai.ts harus sama dengan JavaScript lama (js/lkpd-v2.js, js/lkpd-soal.js, js/lkpd-v2-soal.js):
   bilangan, format, tabel (rata-rata, selisih, hasil otomatis, kelengkapan), gerbang prasyarat, praktik terverifikasi, status siswa, skor otomatis, nilai Evaluasi,
   dan penilai soal PG, kompleks, kategori, isian. Modul yang dipakai adalah modul v2 asli aplikasi (x06, xi17, xi18, x12, x18); jawaban dibangkitkan acak
   dengan benih tetap (ulangan sama tiap dijalankan), termasuk isian rusak (teks, null, tipe salah). Node 22 membaca .ts langsung.
   node tools/uji-lkpd-nilai.mjs */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (f) => fs.readFileSync(path.join(root, 'js', f), 'utf8');
const N = await import('../react/src/features/lkpd/nilai.ts');
let lulus = 0, gagal = 0;
const cek = (nama, kondisi, info) => { if (kondisi) lulus++; else { gagal++; if (gagal <= 40) console.log('  GAGAL ' + nama + (info !== undefined ? '  -> ' + info : '')); } };
/* JSON yang membedakan NaN, Infinity, dan undefined dari null. */
const j = (x) => JSON.stringify(x, (k, v) => (typeof v === 'number' && !Number.isFinite(v) ? '#' + String(v) : v === undefined ? '#undef' : v));
const sama = (nama, lama, baru) => cek(nama, j(lama) === j(baru), 'lama ' + j(lama) + ' baru ' + j(baru));

/* ---------- Dunia lama (sama dengan tools/uji-lkpd-v2.mjs) ---------- */
const listeners = [];
const el = () => ({ style: {}, dataset: {}, classList: { toggle() {}, contains() { return false } }, appendChild() {}, setAttribute() {}, querySelector() { return null }, querySelectorAll() { return [] }, closest() { return null } });
const ctx = vm.createContext({
  console, Math, JSON, Object, Array, Date, String, Number, isFinite, parseInt, setTimeout, setInterval() {}, clearInterval() {}, localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: { onLine: true }, window: { scrollTo() {} },
  document: { createElement: el, head: el(), body: el(), addEventListener(t, f, c) { listeners.push({ t, f, c }) }, querySelectorAll() { return [] }, getElementById() { return null }, querySelector() { return null } },
});
ctx.window = ctx; ctx.scrollTo = () => {};
const run = (code, name) => vm.runInContext(code, ctx, { filename: name });
const G = (e) => vm.runInContext(e, ctx);
run(`
var S={user:{id:'u1',nama:'Budi',kelas:'X'},lkpd:[],observasi:[],users:[],results:[],kkm:75};
var Cloud={on:false};var KELAS={X:{judul:'Kelas X'}};
var toasts=[],renders=0,saved=0,PESAN_UI=[];
function toast(m){toasts.push(m)}function render(){renders++}function persist(){saved++}function save(){saved++}function uid(){return 'id'+Math.random().toString(36).slice(2)}
function ymd(){return '2026-12-20'}function schNama(){return 'SMKS Medina'}
var STAFF=false;function isStaff(){return STAFF}
function esc(x){return String(x==null?'':x)}function lkEsc(x){return esc(x)}
var LK={module:'',tab:'evaluasi',detail:null,editor:null,preview:false};
var DRAFT={};function lkDraft(){return DRAFT}
function lkScore(d){return {practice:-1,theory:-1,final:-1,answered:0,correct:0}}
function lkRead(){return Object.assign({},DRAFT)}
function lkProgress(){return '<span>orig</span>'}
function lkSubmit(){}function viewLKPD(){return 'ORIG-VIEW'}function lkDetailBody(){return 'ORIG-DETAIL'}
function lkqQuizHtml(m,d){return m.quiz.map(function(q,i){return lkqRender(q,i,d)}).join('')}
function uiOk(k,pesan,ulang,o){PESAN_UI.push(pesan);return true}
var LKPD_MODULES=[];
`, 'stub-lkpd');
/* lkRowOk asli dari js/lkpd.js (bukan tiruan). */
run(src('lkpd.js').split('\n').find((l) => l.startsWith('function lkRowOk')), 'lkRowOk-asli');
run(src('lkpd-soal.js').split('/* ---------- Pemasangan ke mesin LKPD ---------- */')[0], 'lkpd-soal-inti.js');
for (const f of ['lkpd-modul.js', 'lkpd-v2-x06.js', 'lkpd-v2-xi17.js', 'lkpd-v2-xi18.js', 'lkpd-v2-x12.js', 'lkpd-v2-x18.js']) run(src(f), f);
run('LKPD_MODULES=JSON.parse(JSON.stringify(LKPD_EXTRA_MODULES));', 'jalur-modul');
run(src('lkpd-v2.js'), 'lkpd-v2.js');
run(src('lkpd-siswa.js'), 'lkpd-siswa.js');
run(src('lkpd-v2-soal.js'), 'lkpd-v2-soal.js');

/* Tidak ada modul asli yang masih bertabel (ELK-01 sudah tanpa tabel); mesin tabel tetap diuji lewat fixture pada LKPD-DDO-ALT-02, sama dengan tools/uji-lkpd-v2.mjs. */
if (G('LKPD_MODULES[0].id') === 'LKPD-DDO-ALT-02') run(fs.readFileSync(path.join(root, 'tools', 'fixtur-tabel-x06.js'), 'utf8'), 'fixtur-tabel-x06.js');
const MODUL = G('LKPD_MODULES').filter((m) => m.v2 && m.v2.ver === 2);
console.log('Modul v2 asli: ' + MODUL.map((m) => m.id).join(', '));
cek('lima modul v2 asli termuat', MODUL.length === 5, MODUL.length);
const modulBertabel = MODUL.filter((m) => m.v2.tabel && m.v2.tabel.length).length;
cek('ada modul bertabel (fixture) dan modul tanpa tabel', modulBertabel > 0 && modulBertabel < MODUL.length, modulBertabel);

/* ---------- Pembangkit acak dengan benih tetap ---------- */
let benih = 20261220;
const acak = () => { benih = (benih + 0x6d2b79f5) | 0; let t = Math.imul(benih ^ (benih >>> 15), 1 | benih); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pilih = (a) => a[Math.floor(acak() * a.length)];
const bulat = (n) => Math.floor(acak() * n);
const SEL = ['', ' ', '24,05', '24.05', '10', '0', '0,02', '-0,02', 'abc', '1,2,3', '.5', '5.', '1e3', ' 7 ', 12, 0, null, undefined, true, '1 000'];
const jawabanSoal = (q) => {
  const t = N.tipeSoal(q), kasus = acak();
  if (kasus < 0.12) return undefined;
  if (kasus < 0.2) return pilih([null, 'x', {}, [], [1, 2], 3.5, NaN, true, '2', '']);
  if (t === 'isian') return pilih(['', ' ', String(q.kunci), String(q.kunci).replace('.', ','), String(Number(q.kunci) + (q.tol || 0.001)), String(Number(q.kunci) + 5), 'abc', '12,5', 7, null]);
  if (t === 'kompleks') { const n = (q.o || []).length; return [...Array(n).keys()].filter(() => acak() < 0.45).concat(acak() < 0.1 ? [99] : []); }
  if (t === 'kategori') { const o = {}; (q.rows || []).forEach((_r, i) => { const x = acak(); if (x < 0.4) o[i] = true; else if (x < 0.8) o[i] = false; else if (x < 0.9) o[i] = 'true'; }); return o; }
  return acak() < 0.4 ? q.a : bulat((q.o || []).length + 1);
};
const bangunDraf = (m) => {
  const d = {};
  m.steps.forEach((_x, i) => { if (acak() < 0.7) d['step' + i] = pilih([true, true, 1, 'x', false]); });
  m.safety.forEach((_x, i) => { if (acak() < 0.7) d['safe' + i] = pilih([true, true, 1, false]); });
  m.checks.forEach((_x, i) => {
    if (acak() < 0.7) d['actual' + i] = pilih(['', '  ', '0,02', '24.5', 'x', 12]);
    if (acak() < 0.7) d['status' + i] = pilih(['', 'Belum diperiksa', 'Baik', 'Aus', 'Perlu ganti']);
  });
  (m.v2.tabel || []).forEach((t) => t.baris.forEach((_lb, r) => t.kol.forEach((c) => { if (acak() < 0.8) d['t_' + t.id + '_' + r + '_' + c.k] = pilih(SEL); })));
  m.v2.gate.qs.forEach((q, i) => {
    if (N.soalPilihan(q)) { if (acak() < 0.85) d['q' + (100 + i)] = jawabanSoal(q); } else if (acak() < 0.8) d['gate' + i] = pilih(['', 'ab', 'abc', 'jawaban panjang', null]);
  });
  m.quiz.forEach((q, i) => { if (acak() < 0.85) d['q' + i] = jawabanSoal(q); });
  m.v2.analisis.forEach((_x, i) => { if (acak() < 0.7) d['ana' + i] = 'x'.repeat(bulat(30)); });
  return d;
};
const bangunVerif = (m) => {
  if (acak() < 0.15) return pilih([null, undefined, {}]);
  const v = { s: {}, a: {} };
  m.steps.forEach((_x, i) => { if (acak() < 0.5) v.s[i] = true; });
  m.safety.forEach((_x, i) => { if (acak() < 0.5) v.a[i] = true; });
  v.n = pilih([undefined, null, 'x', NaN, Infinity, -5, 0, 50, 80.5, 100, 120, 75]);
  return v;
};
const KKM = [undefined, null, 0, 60, 75, 80, '85', '90', 'abc', 100, 120, -10];
const set = (nama, nilai) => { ctx.__nilai = nilai; run('S.' + nama + '=__nilai', 'set-' + nama); };

/* ---------- 1. Angka dan format ---------- */
console.log('1. bilangan, format, kunciSel');
const ANGKA = [...SEL, '24,35', ' 0.22 ', '-0,02', '+3', '1,2,3', '--1', '', '1.', '.', ',5', '5,', Infinity, NaN, -0, 'Infinity', '0x10', '1_000', '٣'];
for (const x of ANGKA) sama('bilangan ' + j(x), ctx.lk2Num(x), N.bilangan(x));
for (const n of [24.35, 0.1 + 0.2, NaN, 7, 1 / 3, 2.675, 1.005, -0.0004, 1e21, Infinity, '5', null, undefined, 0, -7.5]) for (const dec of [undefined, 0, 1, 2, 3, 4, -1, null]) sama('format ' + j(n) + ' dec ' + j(dec), ctx.lk2Fmt(n, dec), N.format(n, dec));
sama('kunciSel', ctx.lk2K('F1', 2, 'u1'), N.kunciSel('F1', 2, 'u1'));

/* ---------- 2. Per modul: tabel, hasil otomatis, kelengkapan, gerbang, praktik, skor ---------- */
console.log('2. Tabel, gerbang, praktik, skor (' + MODUL.length + ' modul x 400 draf)');
const ULANG = 400;
let banding = 0;
for (const m of MODUL) {
  ctx.__m = m;
  for (let u = 0; u < ULANG; u++) {
    const d = bangunDraf(m), vf = bangunVerif(m), kkm = pilih(KKM), label = m.id + ' #' + u;
    set('kkm', kkm);
    const lamaCalc = ctx.lk2Calc(m, d), baruCalc = N.hitungTabel(m, d);
    sama('hitungTabel ' + label, lamaCalc, baruCalc);
    for (let i = 0; i < m.checks.length; i++) sama('hasilOtomatis ' + label + ' baris ' + i, ctx.lk2Auto(m, i, d, lamaCalc), N.hasilOtomatis(m, i, d, baruCalc));
    for (let i = 0; i < m.checks.length; i += 3) sama('hasilOtomatis (hitung sendiri) ' + label + ' baris ' + i, ctx.lk2Auto(m, i, d), N.hasilOtomatis(m, i, d));
    sama('persenTabel ' + label, ctx.lk2TabelPct(m, d), N.persenTabel(m, d));
    sama('hitungGerbang ' + label + ' kkm ' + j(kkm), ctx.lk2Gate(m, d), N.hitungGerbang(m, d, kkm));
    sama('praktikTerverifikasi ' + label + ' kkm ' + j(kkm), ctx.lk2PraktikV(m, d, vf), N.praktikTerverifikasi(m, d, vf, kkm));
    sama('skorLkpd ' + label, ctx.lk2ScoreFor(m, d), N.skorLkpd(m, d));
    sama('jumlahAnalisis ' + label, ctx.lk2Ana(m, d), N.jumlahAnalisis(m, d));
    for (let i = 0; i < m.checks.length; i += 4) cek('barisOk ' + label + ' ' + i, ctx.lkRowOk(d, i) === N.barisOk(d, i));
    banding += 8;
  }
}
console.log('   ' + banding + ' perbandingan per draf, ' + (ULANG * MODUL.length) + ' draf');

/* ---------- 3. Kasus tepi gerbang ---------- */
console.log('3. Gerbang: kasus tepi');
{
  const m = MODUL[0];
  const bersih = JSON.parse(JSON.stringify(m)); ctx.__m = bersih;
  const semuaBenar = {}; bersih.v2.gate.qs.forEach((q, i) => { semuaBenar['q' + (100 + i)] = N.tipeSoal(q) === 'kompleks' ? q.a.slice() : N.tipeSoal(q) === 'kategori' ? Object.fromEntries(q.rows.map((r, k) => [k, r[1]])) : q.a; });
  for (const kkm of [undefined, 75, 100, 101]) { set('kkm', kkm); sama('gerbang semua benar kkm ' + kkm, ctx.lk2Gate(bersih, semuaBenar), N.hitungGerbang(bersih, semuaBenar, kkm)); }
  set('kkm', 75);
  const g = N.hitungGerbang(bersih, semuaBenar, 75);
  cek('semua benar: nilai 100 dan lulus', g.nilai === 100 && g.lulus && g.auto && g.n === g.total, j(g));
  sama('gerbang kosong', ctx.lk2Gate(bersih, {}), N.hitungGerbang(bersih, {}, 75));
  cek('kosong: nilai 0 dan belum lulus', N.hitungGerbang(bersih, {}, 75).nilai === 0 && !N.hitungGerbang(bersih, {}, 75).lulus);
  /* Prasyarat lama: soal isian teks tanpa penilai otomatis. */
  const lama = JSON.parse(JSON.stringify(m)); lama.v2.gate.qs = [{ q: 'a' }, { q: 'b' }]; ctx.__m = lama;
  for (const d of [{}, { gate0: 'abc' }, { gate0: 'abc', gate1: 'xyz' }, { gate0: 'ab', gate1: 'xyz' }]) sama('gerbang isian lama ' + j(d), ctx.lk2Gate(lama, d), N.hitungGerbang(lama, d, 75));
  cek('isian lama: lulus bila semua terjawab', N.hitungGerbang(lama, { gate0: 'abc', gate1: 'xyz' }, 75).lulus && !N.hitungGerbang(lama, { gate0: 'abc' }, 75).lulus);
  const kosongQs = JSON.parse(JSON.stringify(m)); kosongQs.v2.gate.qs = []; ctx.__m = kosongQs;
  sama('gerbang tanpa soal', ctx.lk2Gate(kosongQs, {}), N.hitungGerbang(kosongQs, {}, 75));
}

/* ---------- 4. Status siswa ---------- */
console.log('4. Status siswa dan KKM');
for (let u = 0; u < 600; u++) {
  const m = pilih(MODUL), kkm = pilih(KKM), sid = pilih(['u1', 'u2']);
  const daftar = [];
  for (let k = bulat(5); k > 0; k--) {
    const v2 = acak() < 0.2 ? undefined : { ver: 2, evaluasi: acak() < 0.25 ? 1 : undefined, verif: acak() < 0.7 ? { ts: pilih([0, 1, 1700000000000]), praktik: pilih([50, 74, 75, 80, 95, 'x', undefined]) } : undefined };
    daftar.push({ id: 'k' + k, moduleId: pilih([m.id, m.id, 'LKPD-LAIN']), sid: pilih(['u1', 'u1', 'u2']), payload: pilih([JSON.stringify({ v2 }), JSON.stringify({}), '{rusak', '', null, undefined]) });
  }
  set('lkpd', daftar); set('kkm', kkm); set('user', { id: sid, nama: 'Budi', kelas: 'X' });
  sama('statusSiswa #' + u, ctx.lk2Status(m), N.statusSiswa(m.id, sid, daftar, kkm));
}
set('user', { id: 'u1', nama: 'Budi', kelas: 'X' }); set('lkpd', []); set('kkm', 75);
sama('kkmGerbang dan kkmEvaluasi tanpa nilai sekolah', [ctx.lk2KkmGerbang(), ctx.lk2KkmEvaluasi()], [N.kkmGerbang(undefined), N.kkmEvaluasi(undefined)]);
for (const kkm of KKM) { set('kkm', kkm); sama('kkmGerbang ' + j(kkm), ctx.lk2KkmGerbang(), N.kkmGerbang(kkm)); sama('kkmEvaluasi ' + j(kkm), ctx.lk2KkmEvaluasi(), N.kkmEvaluasi(kkm)); }
set('kkm', 75);

/* ---------- 5. Nilai Evaluasi: dibandingkan dengan lk2KirimEvaluasi lama (kiriman yang benar-benar tercatat) ---------- */
console.log('5. Nilai Evaluasi (memanggil lk2KirimEvaluasi lama)');
for (let u = 0; u < 300; u++) {
  const m = pilih(MODUL), d = {};
  m.quiz.forEach((q, i) => { if (acak() < 0.85) d['q' + i] = jawabanSoal(q); });
  const praktik = pilih([75, 76, 80, 90, 100]);
  ctx.__d = d;
  run(`DRAFT=__d;LK.module=${JSON.stringify(m.id)};LK.preview=false;STAFF=false;S.kkm=75;S.lkpd=[{id:'v',moduleId:${JSON.stringify(m.id)},sid:'u1',payload:JSON.stringify({v2:{ver:2,verif:{ts:1,praktik:${praktik}}}})}];S.results=[];PESAN_UI=[];toasts=[];`, 'siapkan-evaluasi');
  run('lk2KirimEvaluasi()', 'kirim-evaluasi');
  const rec = G('S.lkpd[S.lkpd.length-1]'), pesan = G('PESAN_UI[0]') || '';
  const kosong = (/(\d+) soal belum dijawab/.exec(pesan) || [0, 0])[1] * 1;
  const baru = N.nilaiEvaluasi(m, praktik, d);
  cek('Evaluasi tercatat #' + u, rec && rec.score !== undefined, j(rec));
  if (rec) {
    sama('nilaiEvaluasi akhir #' + u, rec.score, baru.akhir);
    sama('nilaiEvaluasi teori #' + u, rec.theory, baru.teori);
    sama('nilaiEvaluasi praktik #' + u, rec.practice, praktik);
    sama('nilaiEvaluasi soal kosong #' + u, kosong, baru.kosong);
    cek('kompeten sejalan #' + u, rec.kompeten === (baru.akhir >= 75));
  }
}

/* ---------- 6. Penilai soal ---------- */
console.log('6. Penilai soal (PG, kompleks, kategori, isian)');
const semuaSoal = [];
for (const m of MODUL) { m.quiz.forEach((q) => semuaSoal.push(q)); m.v2.gate.qs.forEach((q) => semuaSoal.push(q)); }
const tipeCount = {}; semuaSoal.forEach((q) => { const t = N.tipeSoal(q); tipeCount[t] = (tipeCount[t] || 0) + 1; });
console.log('   ' + semuaSoal.length + ' soal asli: ' + Object.entries(tipeCount).map(([t, n]) => t + ' ' + n).join(', '));
/* Soal sintetis untuk tipe yang jarang muncul pada data asli. */
const SINTETIS = [
  { t: 'isian', q: 'Bacaan?', kunci: 24.35, tol: 0.02, u: 'mm' }, { t: 'isian', q: 'Tanpa tol', kunci: 5 }, { t: 'isian', q: 'Tol nol', kunci: 5, tol: 0 },
  { t: 'kompleks', q: 'K', o: ['a', 'b', 'c', 'd'], a: [0, 2] }, { t: 'kompleks', q: 'K1', o: ['a', 'b', 'c'], a: [1] },
  { t: 'kategori', q: 'Kat', rows: [['p1', true], ['p2', false], ['p3', true]], lab: ['Benar', 'Salah'] },
  { q: 'PG', o: ['a', 'b', 'c'], a: 1 }, { q: 'PG nol', o: ['a', 'b'], a: 0 },
];
const kumpulan = semuaSoal.concat(SINTETIS);
let soalBanding = 0;
for (const q of kumpulan) {
  for (let u = 0; u < 60; u++) {
    const a = jawabanSoal(q);
    ctx.__q = q; ctx.__a = a;
    sama('tipeSoal ' + j(q.q), G('lkqType(__q)'), N.tipeSoal(q));
    sama('terjawab ' + j(q.q) + ' ' + j(a), G('lkqAnswered(__q,__a)'), N.terjawab(q, a));
    sama('poin ' + j(q.q) + ' ' + j(a), G('lkqPoint(__q,__a)'), N.poin(q, a));
    sama('vonis ' + j(q.q) + ' ' + j(a), G('lkqVerdict(__q,__a)'), N.vonis(q, a));
    soalBanding += 4;
  }
}
console.log('   ' + soalBanding + ' perbandingan soal');
for (const x of [null, undefined, {}, { t: 'kompleks' }, { t: 'kategori' }]) sama('tipeSoal tepi ' + j(x), G('lkqType(' + j(x) + ')'), N.tipeSoal(x));
cek('soalPilihan sama dengan lk2GPG', MODUL.every((m) => m.v2.gate.qs.every((q) => ctx.lk2GPG(q) === N.soalPilihan(q))) && [null, undefined, {}, { o: [] }, { rows: [] }, { q: 'x' }].every((q) => ctx.lk2GPG(q) === N.soalPilihan(q)));
cek('kunciGerbang sama dengan lk2GKey', [0, 1, 9, 25].every((i) => ctx.lk2GKey(i) === N.kunciGerbang(i)));
cek('konstanta sama', ctx.LK2_GOFF === N.OFFSET_GERBANG && ctx.LK2_KKM_MIN === N.KKM_GERBANG_MIN && ctx.LK2_KKM_EVALUASI === N.KKM_EVALUASI_MIN);

console.log(gagal ? '\nGAGAL: ' + gagal + ' dari ' + (lulus + gagal) : '\nSemua lolos: ' + lulus + ' dari ' + lulus);
process.exit(gagal ? 1 : 0);

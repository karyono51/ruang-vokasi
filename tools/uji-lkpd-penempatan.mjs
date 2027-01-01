#!/usr/bin/env node
/* Uji penempatan LKPD v2: pemeriksaan dan analisis ditaruh tepat di bawah langkahnya (v2.cekL, v2.anaL). node tools/uji-lkpd-penempatan.mjs */



import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (f) => fs.readFileSync(path.join(root, 'js', f), 'utf8');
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
const G = (e) => vm.runInContext(e, ctx);
const MODUL = G('LKPD_MODULES').filter((m) => m.v2 && m.v2.ver === 2);
const ok = (c, m) => { if (c) lulus++; else { gagal++; console.log('GAGAL: ' + m); } };
ok(MODUL.length === 5, 'lima modul v2 asli termuat');
MODUL.forEach((m) => {
  const V = m.v2, id = m.id, P = G('lk2Peta')(m);
  ok(Array.isArray(V.cekL) && V.cekL.length === m.checks.length, id + ': cekL sepanjang pemeriksaan');
  ok(V.cekL.every((l, i) => V.langkah[l] && V.langkah[l].k === V.cekK[i]), id + ': tiap pemeriksaan di langkah yang sekegiatan dengannya');
  ok(Array.isArray(V.anaL) && V.anaL.length === V.analisis.length && V.anaL.every((l) => l === null || V.langkah[l]), id + ': anaL sepanjang analisis, langkah ada atau null');
  const semuaCek = [].concat(...Object.values(P.cek), ...Object.values(P.bebas)).sort((a, b) => a - b);
  ok(JSON.stringify(semuaCek) === JSON.stringify(m.checks.map((x, i) => i)), id + ': tiap pemeriksaan tepat satu tempat');
  const semuaAna = [].concat(...Object.values(P.ana), P.sisa).sort((a, b) => a - b);
  ok(JSON.stringify(semuaAna) === JSON.stringify(V.analisis.map((x, i) => i)), id + ': tiap analisis tepat satu tempat');
  ok(Object.values(P.bebas).every((a) => !a.length), id + ': tidak ada pemeriksaan tanpa langkah');
  ok(P.sisa.includes(V.analisis.length - 1), id + ': analisis waktu (terakhir) tetap di bagian Analisis');
  ok(!V.tabel.length && !JSON.stringify([m.steps, m.checks, V.analisis, V.obs]).match(/tabel F\d|Tabel F\d|pada F\d|baris F\d/), id + ': tanpa tabel dan tanpa sebutan tabel F');
});
/* Nilai tidak sah jatuh ke cadangan, bukan hilang */
{
  const m = JSON.parse(JSON.stringify(MODUL.find((x) => x.id === 'LKPD-DDO-ELK-01')));
  m.v2.cekL = [99, 0, 2, 6, 7, 10, 12, 14]; m.v2.anaL = [2, 99, 12, 5, null, null];
  const P = G('lk2Peta')(m);
  ok((P.cek[3] || []).includes(0), 'pemeriksaan dengan langkah tidak sah jatuh ke langkah terakhir kegiatannya (L3)');
  ok(P.sisa.includes(1), 'analisis dengan langkah tidak sah pindah ke bagian Analisis');
  const m2 = JSON.parse(JSON.stringify(m)); delete m2.v2.cekL; delete m2.v2.anaL;
  const P2 = G('lk2Peta')(m2);
  ok(P2.sisa.length === 6 && Object.values(P2.cek).flat().length === 8, 'tanpa cekL dan anaL: semua pemeriksaan di langkah terakhir kegiatan, semua analisis di akhir');
}

/* Salinan tersimpan lama tidak menimpa isi bawaan baru */
{
  const b = MODUL.find((x) => x.id === 'LKPD-DDO-ELK-01');
  ok(MODUL.every((x) => /^\d{4}-\d\d-\d\d/.test(x.v2.rev || '')), 'tiap modul v2 bawaan punya v2.rev');
  const lama = JSON.parse(JSON.stringify(b));
  delete lama.v2.rev; lama.v2.tabel = [{ id: 'F1', k: 1, baris: ['x'], kol: [] }]; delete lama.v2.cekL; lama.steps[1][0] = 'Kegiatan 1 · catat pada tabel F1';
  lama.status = 'published'; lama.active = true; lama.mode = 'latihan'; lama.title = 'Judul ubahan guru';
  const baru = G('lk2PakaiBawaan')(lama, b);
  ok(baru.v2.rev === b.v2.rev && !baru.v2.tabel.length && Array.isArray(baru.v2.cekL) && !/tabel F1/.test(JSON.stringify(baru.steps)), 'salinan lama: isi diganti bawaan baru (tanpa tabel, ada cekL)');
  ok(baru.status === 'published' && baru.active === true && baru.mode === 'latihan' && baru.title === 'Judul ubahan guru', 'salinan lama: status, aktif, mode, dan judul tetap');
  ok(G('lk2Rev')(b) === b.v2.rev && G('lk2Rev')({}) === '', 'lk2Rev');
}

/* Lipatan ringkas pemeriksaan dan analisis */
{
  const m = MODUL.find((x) => x.id === 'LKPD-DDO-ELK-01'), c = G('lk2Calc')(m, {});
  const k00 = G('lk2CekHtml')(m, 1, {}, c);
  ok(/^<div class="lk2-rx" data-lk2rx="1"><details /.test(k00) && k00.endsWith('</details></div>'), 'pemeriksaan: dibungkus wadah .lk2-rx untuk React (E4)');
  const k0 = k00.replace(/^<div class="lk2-rx" data-lk2rx="1">/, '').replace(/<\/div>$/, '');
  ok(/^<details class="lk2-ck2" data-lk2d="ck-1"><summary>/.test(k0) && !/ open>/.test(k0.slice(0, 60)) && /data-lk-field="actual1"/.test(k0) && /data-lk-field="status1"/.test(k0) && />Belum diisi<\/span><\/summary>/.test(k0) && /<b>Pemeriksaan<\/b>/.test(k0) && />Foto wajib<\/small>/.test(k0), 'pemeriksaan: lipatan tertutup, judul Pemeriksaan, Belum diisi, penanda foto wajib di isi, isian tetap ada');
  const k1 = G('lk2CekHtml')(m, 1, { actual1: '12,6', status1: 'Baik' }, c);
  ok(/>Sudah diisi<\/span><\/summary>/.test(k1), 'pemeriksaan: status dipilih menandai Sudah diisi');
  G('LK2').open = { 'ck-1': true };
  ok(/data-lk2d="ck-1" open>/.test(G('lk2CekHtml')(m, 1, {}, c)), 'pemeriksaan: keadaan buka tersimpan di LK2.open');
  G('LK2').open = {};
  const a0 = G('lk2AnaHtml')(m, 0, {}), a1 = G('lk2AnaHtml')(m, 0, { ana0: 'Turun 0,7 V' });
  ok(/class="lk2-ck2 lk2-an"/.test(a0) && />Belum diisi<\/span>/.test(a0) && /data-lk-field="ana0"/.test(a0) && />Sudah diisi<\/span>/.test(a1) && /Turun 0,7 V<\/textarea>/.test(a1), 'analisis: lipatan dengan penanda Belum atau Sudah diisi, isian tetap ada');
}
console.log('Uji penempatan LKPD v2: ' + lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);

/* Uji pembanding Excel Tempat PKL: tempatXls.ts (lewat js/pkl-inti.js) lawan salinan beku JS lama. node tools/uji-pkl-xls-ts.mjs */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const pkl = baca('../js/pkl.js');
const HARI = /var PK_HARI=(\[.*?\]\]);/.exec(pkl)[1];
const XLSX = 'var window={XLSX:1};var XLSX={SSF:{parse_date_code:function(n){var d=new Date(Date.UTC(1899,11,30)+n*86400000);return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate()}}}};window.XLSX=XLSX;var PK_HARI=' + HARI + ';';
const baru = baca('../js/pkl-xls.js');
const potong = (a, b) => baru.slice(baru.indexOf(a), baru.indexOf(b));
const muat = (kode) => { const c = {}; vm.createContext(c); vm.runInContext(XLSX + kode, c); return c; };
const L = muat(baca('./_pkl-xls-lama.js'));
const B = muat(baca('../js/pkl-inti.js') + '\n' + potong('var PKX_MAKS=', 'function pkxRakit(') + potong('/* ---------- Ekspor dan template', 'function pkxTulis('));
let benih = 11; const acak = (n) => (benih = (benih * 48271) % 2147483647) % n;
const pilih = (a) => a[acak(a.length)];
const NILAI = ['', '  ', null, undefined, 'PT Abc', 'pt  abc', '(CONTOH) x', 'Bandung', 'Cimahi', 'a\r\n b', 0, 3, 2.5, -1, 91, 181, 5000, 46204, 12, 80001, NaN, '-6,9175', '107.6', '31/02/2027', '30/06/2027', '2026-07-01', '5-8-27', 'Luar negeri', 'dalam', 'Mars', 'Senin - Sabtu', '123456', '12345', '200', 'x'.repeat(201), 'y'.repeat(1001)];
const JUDUL = L.PKX_KOL.flatMap((c) => [c.h, c.k, ...c.a]).concat(['Siswa aktif', 'asing', 'NAMA DUNIA KERJA']);
const obj = () => { const o = {}; for (let i = acak(5); i >= 0; i--) o[pilih(JUDUL)] = pilih(NILAI); if (acak(3)) o.Nama = pilih(['PT Abc', 'PT Def', '', '(contoh) z']); return o; };
const tempat = () => { const t = { id: 't' + acak(9), nama: pilih(['PT Abc', 'PT Def']) }; L.PKX_KOL.forEach((c) => { if (c.k !== 'nama' && !acak(3)) t[c.k] = pilih(NILAI); }); return t; };
const J = (v) => JSON.stringify(v);
let n = 0;
for (let k = 0; k < 20000; k++) {
  const raw = Array.from({ length: acak(4) + 1 }, obj), ada = Array.from({ length: acak(3) }, tempat), t = tempat(), v = pilih(NILAI);
  assert.strictEqual(J(B.pkxParse(raw, ada)), J(L.pkxParse(raw, ada)), 'urai ' + J([raw, ada]));
  assert.strictEqual(J(B.pkxBaris(t)), J(L.pkxBaris(t)), 'baris ' + J(t));
  for (const f of ['pkxTeks', 'pkxAngka', 'pkxTgl', 'pkxKosong', 'pkxNorm', 'pkxHdr']) assert.strictEqual(J(B[f](v)), J(L[f](v)), f + ' ' + J(v));
  n++;
}
for (const f of ['pkxJudul', 'pkxPetunjuk']) assert.strictEqual(J(B[f]()), J(L[f]()), f);
for (const e of [true, false]) assert.strictEqual(J(B.pkxLebar(e)), J(L.pkxLebar(e)));
console.log('uji-pkl-xls-ts: ' + n + ' keadaan sama dengan JS lama');

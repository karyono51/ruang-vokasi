#!/usr/bin/env node
/* Uji banding: tab Materi dan Evaluasi dari js/lkpd-siswa.js harus sama huruf demi huruf dengan JavaScript lama. */
import fs from 'node:fs';
import vm from 'node:vm';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
function dunia(berkas) {
  const c = vm.createContext({});
  vm.runInContext(`var K={},LK={preview:false},LK2={cetak:false,open:{}},LK2_GOFF=100;
var lkEsc=function(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;')};
function isStaff(){return K.staf}function lk2Status(){return K.s}function lk2Gate(){return K.g}
function lk2Bn(){return '['+[].slice.call(arguments).join('|')+']'}function lk2Det(){return '{'+[].slice.call(arguments).join('|')+'}'}
function lk2Rencana(){return 'R'}function lk2K3(){return 'K3'}function lk2PertPraktik(){return 2}function lkqQuizHtml(){return 'Q'}
function lk2GPG(x){return x.pg}function lkqRender(x,i){return '<b>'+(i+1)+'. '+x.q+'</b>'}function lkvMateriImg(){return 'IMG'}`, c);
  vm.runInContext(baca(berkas), c);
  return c;
}
const lama = dunia('./_lkpd-siswa-lama.js'), baru = dunia('../js/lkpd-siswa.js');
let acak = 7, beda = 0, n = 0;
const r = (k) => (acak = (acak * 48271) % 2147483647) % k, ya = () => r(2) === 1;
const teks = () => ['', 'Busi', 'a<b & c', "5' \"x\""][r(4)];
const banyak = (f) => Array.from({ length: r(4) }, f);
for (let i = 0; i < 3000; i++) {
  const m = { objectives: banyak(teks), theory: banyak(() => [teks(), teks()]), tools: banyak(teks), quiz: [], v2: {
    umum: ya(), gate: { qs: banyak(() => ({ q: teks(), pg: ya() })) },
    obs: { aspek: banyak(() => ({ id: 'x', n: teks(), b: r(50), stop: ya(), ket: teks(), d: { 1: teks(), 2: teks(), 3: teks(), 4: teks() } })),
      panduan: ya() ? undefined : banyak(() => ({ k: teks(), lihat: teks(), salah: teks() })), indikator: banyak(() => ({ t: teks(), bukti: teks() })) } } };
  const K = { staf: ya(), s: { lulus: ya(), ada: ya(), verif: ya(), kkm: 75, praktik: r(101) }, g: { auto: ya(), kkm: 75, n: r(5), total: 5, nilai: r(101), lulus: ya(), ok: ya() } };
  const d = { gate0: teks() }, pv = ya(), cetak = ya();
  for (const c of [lama, baru]) { c.K = K; c.m = m; c.d = d; c.LK.preview = pv; c.LK2.cetak = cetak; }
  for (const e of ['lk2Materi(m,d)', 'lk2Eval(m,d)', 'lk2EvalSoal(m,d)', 'String(lk2EvalBuka(m))']) { n++; if (vm.runInContext(e, lama) !== vm.runInContext(e, baru)) beda++; }
}
console.log(`uji-lkpd-siswa: ${n - beda} sama, ${beda} berbeda`);
process.exit(beda ? 1 : 0);

#!/usr/bin/env node
/* Uji nilai awal lembar Observasi UKK XII (A dan C = 85, lainnya = 61).  node tools/uji-ukk-nilai-awal.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const rd = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const ctx = { console, JSON, Math, Date, Object, Array, String, Number, parseInt, isNaN, isFinite,
  document: { addEventListener() {}, createElement: () => ({ style: {} }), head: { appendChild() {} }, getElementById: () => null, querySelector: () => null },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setTimeout: () => 0, clearTimeout() {},
  S: { lkpdModules: [], observasi: [], user: { username: 'guru' } }, KELAS: { X: { fase: 'E' }, XI: { fase: 'F' }, XII: { fase: 'F' } },
  esc: (s) => String(s), toast() {}, can: () => true, schNama: () => '', schEf: () => ({}), Cloud: { on: false },
  lkSaveModules() {}, LKPD_MODULES: [], ICO: new Proxy({}, { get: () => '' }), $: () => null, $$: () => [], render() {}, actRole: () => 'guru', ymd: () => '2026-12-09', schKode: () => 'MEDINA', isStaff: () => true, persist() {}, viewKatalog: function(){ return '' } };
ctx.window = ctx; ctx.addEventListener = function () {}; ctx.lkRefreshModules = function () {};
vm.createContext(ctx);
vm.runInContext(rd('js/data.js'), ctx);
for (const f of ['js/observasi-ukk.js', 'js/observasi-editor.js']) { try { vm.runInContext(rd(f), ctx); } catch (e) { console.log('muat ' + f + ': ' + e.message); process.exit(1); } }
vm.runInContext(rd('js/ukk-obs-sinkron.js'), ctx);
ctx.JOBS = vm.runInContext('JOBS', ctx);
let ok = 0, bad = 0; const T = (n, c) => { c ? ok++ : (bad++, console.log('GAGAL', n)); };
const R = (s) => vm.runInContext(s, ctx);
/* Nilai awal lembar XII: A dan C = 85, selain itu 61 */
for (const k of ['vario', 'cvt', 'rem', 'bodi']) {
  const a = R("obuAwal('" + k + "')"), L = R("obuLb('" + k + "')");
  const grup = (re) => L.grup.filter((g) => re.test(g.g)).flatMap((g) => g.items);
  const A = grup(/^A\b/), C = grup(/^C\b/), B = grup(/^B\b/), D = grup(/^D\b/);
  T(k + ': semua aspek terisi', L.flat.every((i) => a.nilai[i.id] !== undefined && a.lvl[i.id]));
  T(k + ': A = 85, skala 3', A.length > 0 && A.every((i) => a.nilai[i.id] === 85 && a.lvl[i.id] === 3));
  T(k + ': C = 85, skala 3', C.length > 0 && C.every((i) => a.nilai[i.id] === 85 && a.lvl[i.id] === 3));
  T(k + ': B dan D = 61, skala 2', B.length > 0 && D.length > 0 && [...B, ...D].every((i) => a.nilai[i.id] === 61 && a.lvl[i.id] === 2));
  const d = R("obuIsiAwal(Object.assign(obuBaru(), {lembar:'" + k + "'}))");
  T(k + ': draf baru lengkap (done = n)', R("(function(d){var h=obuHitung(d,d.lembar);return h.done===h.n})")(d));
}
const x = R("obuAwal('tegangan')"), y = R("obuAwal('cvt11')");
T('lembar kelas X dan XI tetap kosong', !Object.keys(x.nilai).length && !Object.keys(y.nilai).length);
/* nilai akhir bila tidak diubah: rata-rata 85 untuk 7 aspek A,C dan 61 untuk 16 aspek sisanya */
const h = R("(function(){var d=obuIsiAwal(Object.assign(obuBaru(),{lembar:'vario'}));return obuHitung(d,'vario')})()");
T('hitung vario bawaan: ' + h.nilai, h.n === 23 && h.sum === 7 * 85 + 16 * 61 && h.nilai === Math.round((7 * 85 + 16 * 61) / 23));
console.log('nilai awal UKK XII: ' + ok + ' lulus, ' + bad + ' gagal'); process.exit(bad ? 1 : 0);

#!/usr/bin/env node
/* Uji scan barcode siswa di Observasi UKK (obuScanProses).  node tools/uji-scan-siswa.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const rd = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const users = [{ id: 's1', nama: 'Jejen', kelas: 'XII', aktif: true }, { id: 's2', nama: 'Reiyhan', kelas: 'XII', aktif: true }, { id: 's3', nama: 'Nonaktif', kelas: 'XII', aktif: false }, { id: 's4', nama: 'Baru', kelas: 'XII', aktif: true }, { id: 'g1', nama: 'Guru', kelas: '', aktif: true }];
const ctx = { console, JSON, Math, Date, Object, Array, String, Number, parseInt, isNaN, isFinite,
  document: { addEventListener() {}, createElement: () => ({ style: {} }), head: { appendChild() {} }, getElementById: () => null, querySelector: () => null, hidden: false },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setTimeout: () => 0, clearTimeout() {},
  S: { lkpdModules: [], observasi: [], users, tab: 'observasi-ukk', user: { id: 'u1', nama: 'Admin' } },
  KELAS: { X: { fase: 'E' }, XI: { fase: 'F' }, XII: { fase: 'F' } }, esc: (s) => String(s), toast() {}, can: () => true, schNama: () => '', schEf: () => ({}),
  Cloud: { on: false }, lkSaveModules() {}, LKPD_MODULES: [], ICO: new Proxy({}, { get: () => '' }), $: () => null, $$: () => [], render() {}, actRole: () => 'admin',
  ymd: () => '2026-12-11', schKode: () => 'DF', isStaff: () => true, hasRole: (u, r) => !!u.kelas, schAkunOk: () => true, akNis: (u) => '99' + u.id,
  abUrai: (t) => String(t).startsWith('TBSM|') ? String(t).split('|')[1] : null, abKamera() {}, uoUnit: () => ({}), schObsList: (a) => a };
ctx.window = ctx; ctx.addEventListener = function () {}; ctx.viewKatalog = function () {}; ctx.V = { mode: 'list' };
vm.createContext(ctx); vm.runInContext(rd('js/data.js'), ctx); vm.runInContext(rd('js/observasi-ukk.js'), ctx);
const R = (s) => vm.runInContext(s, ctx); let ok = 0, bad = 0; const T = (n, c) => { c ? ok++ : (bad++, console.log('GAGAL', n)); };
R("OU.rb='';OU.d=obuBaruIsi();OU.ds=[OU.d];OU.mode='form'");
T('bukan TBSM ditolak', R("obuScanProses('abc')").ok === false);
T('guru ditolak', R("obuScanProses('TBSM|g1|x')").ok === false);
T('nonaktif ditolak', R("obuScanProses('TBSM|s3|x')").ok === false);
let r = R("obuScanProses('TBSM|s1|x')");
T('siswa terisi di slot kosong', r.ok && r.selesai && R('OU.d.sel') === 's1' && R('OU.d.nis') === '99s1' && R('OU.ds.length') === 1);
r = R("obuScanProses('TBSM|s1|x')"); T('scan ulang = sudah dipilih', r.ok && r.dup);
r = R("obuScanProses('TBSM|s2|x')");
T('siswa kedua membuka slot baru', r.ok && R('OU.ds.length') === 2 && R('OU.d.sel') === 's2' && R("OU.ds[0].sel") === 's1');
r = R("obuScanProses('TBSM|s1|x')"); T('siswa yang sudah ada: pindah slot', r.ok && r.dup && R('OU.d.sel') === 's1' && R('OU.ds.length') === 2);
R("OU.d.id='rec1'"); r = R("obuScanProses('TBSM|s4|x')"); T('mode ubah tidak ganti siswa', !r.ok || R('OU.d.sel') === 's1');
console.log(ok + ' lulus, ' + bad + ' gagal'); process.exit(bad ? 1 : 0);

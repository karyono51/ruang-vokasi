#!/usr/bin/env node
/* Uji sinkron lembar kerja UKK -> bagian B lembar observasi (js/ukk-obs-sinkron.js).  node tools/uji-ukk-obs-sinkron.mjs */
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
const job = R("jobById('UKK-1')");
const items = () => job.items.map((i) => ({ t: i.t, std: i.std, k: !!i.k, f: !!i.f, kid: i.id }));
const doc = (it) => ({ id: 'UKK-1', obs: { mode: 'pasangan', lembar: 'vario' }, items: it });
ctx.__d = doc(items());
let r = R('uosRencana(__d)');
T('lembar sama: tidak ada perubahan', r && r.st && !r.ubah);
T('pasangan awal menurut teks: butir 1 = aspek u5', r.items[0].ob === 'u19' && r.items[12].ob === 'u16');
// tukar urutan
const it2 = r.items.map((x) => Object.assign({}, x)); const a = it2[0]; it2[0] = it2[3]; it2[3] = a;
ctx.__d = doc(it2); r = R('uosRencana(__d)');
const B = r.st.g[1].items;
T('urutan B mengikuti lembar kerja', B[0].id === 'u17' && B[3].id === 'u19' && r.ubah && /urutan/.test(r.ringkas));
T('petunjuk otomatis ikut butir', /kebocoran shock belakang; standar: Tidak bocor/.test(B[3].d));
// tambah dan hapus
const it3 = r.items.slice(0, 12).concat([{ t: 'Memeriksa tekanan ban', std: '200 kPa', kid: 'UKK-1-nx', ob: '' }]);
it3.splice(1, 1);
ctx.__d = doc(it3); r = R('uosRencana(__d)');
const B3 = r.st.g[1].items;
T('jumlah aspek B = jumlah butir', B3.length === 12 && r.tambah === 1 && r.hapus === 2);
T('aspek baru ber-ID baru, bukan ID lama', /^n\d+$/.test(B3[11].id) && B3[11].t === 'Memeriksa tekanan ban' && /200 kPa/.test(B3[11].d));
T('judul bagian ikut jumlah', /\(12 item\)/.test(r.st.g[1].g));
T('bagian A, C, D tidak berubah', r.st.g[0].items.length === 4 && r.st.g[2].items.length === 3 && r.st.g[3].items.length === 3);
T('butir menyimpan ID aspek pasangannya', r.items.every((i, k) => i.ob === B3[k].id));
// terapkan dan baca lagi
T('lembar tersimpan', R('uosTerap(__r=uosRencana(__d))') === '' || (ctx.__r = r, R('uosTerap(__r)') === ''));
R('obeTerap()');
T('lembar observasi terbaca dengan 12 aspek B', R("OBU.lb.vario.grup[1].items.length") === 12 && R("OBU.lb.vario.grup[1].items[0].id") === 'u17');
// simpan ulang tanpa perubahan: stabil
ctx.__d = doc(r.items); const r2 = R('uosRencana(__d)');
T('simpan ulang tanpa perubahan: stabil', r2 && !r2.ubah);
// petunjuk buatan guru dipertahankan
R("(function(){var L=OBU.lb.vario;var st=obeDariLembar(L,obeDocOf('vario'));st.g[1].items[0].d='Perhatikan cara memegang kunci.';obeStore(st);obeTerap()})()");
const it4 = r.items.map((x) => Object.assign({}, x)); it4[0].t = 'Memeriksa saringan oli (kasa)';
ctx.__d = doc(it4); const r4 = R('uosRencana(__d)');
T('petunjuk tulisan guru tidak ditimpa', r4.st.g[1].items[0].d === 'Perhatikan cara memegang kunci.' && r4.st.g[1].items[0].t === 'Memeriksa saringan oli (kasa)');
// tanpa observasi / dipakai unit lain
ctx.__d = { id: 'UKK-1', obs: { mode: 'tanpa' }, items: items() };
T('mode tanpa observasi: tidak disinkronkan', R('uosRencana(__d)') === null);
ctx.JOBS.push({ id: 'UKK-Z', ukk: true, obs: { mode: 'pasangan', lembar: 'vario' } });
ctx.__d = doc(items());
T('lembar dipakai unit lain: dilewati dengan pesan', /juga dipakai unit UKK-Z/.test(R('uosRencana(__d)').lewat || ''));
console.log(ok + ' lulus, ' + bad + ' gagal'); process.exit(bad ? 1 : 0);

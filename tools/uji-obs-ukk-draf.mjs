#!/usr/bin/env node
/* Uji draf otomatis Observasi UKK (js/observasi-ukk.js): refresh saat mengisi form tidak boleh kembali ke daftar.  node tools/uji-obs-ukk-draf.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const rd = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const store = {}; let timers = [];
const mk = () => {
  const ctx = { console, JSON, Math, Date, Object, Array, String, Number, parseInt, isNaN, isFinite,
    document: { addEventListener() {}, createElement: () => ({ style: {} }), head: { appendChild() {} }, getElementById: () => null, querySelector: () => null, hidden: false },
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    setTimeout: (f) => { timers.push(f); return timers.length; }, clearTimeout() {},
    S: { lkpdModules: [], observasi: [], users: [], tab: 'observasi-ukk', user: { id: 'u1', username: 'admin', nama: 'Admin' } },
    KELAS: { X: { fase: 'E' }, XI: { fase: 'F' }, XII: { fase: 'F' } },
    esc: (s) => String(s), toast() {}, can: () => true, schNama: () => '', schEf: () => ({}), Cloud: { on: false },
    lkSaveModules() {}, LKPD_MODULES: [], ICO: new Proxy({}, { get: () => '' }), $: () => null, $$: () => [], render() {}, actRole: () => 'admin', ymd: () => '2026-12-11', schKode: () => 'DF', isStaff: () => true };
  ctx.window = ctx; ctx.addEventListener = function () {}; ctx.viewKatalog = function () {}; ctx.V = { mode: 'list' };
  vm.createContext(ctx); return ctx;
};
const ctx = mk();
vm.runInContext(rd('js/data.js'), ctx);
try { vm.runInContext(rd('js/observasi-ukk.js'), ctx); } catch (e) { console.log('muat: ' + e.message); process.exit(1); }
const R = (s) => vm.runInContext(s, ctx);
let ok = 0, bad = 0; const T = (n, c) => { c ? ok++ : (bad++, console.log('GAGAL', n)); };
const flush = () => { const t = timers; timers = []; t.forEach((f) => f()); };

/* 1. simulasi: form terbuka, beberapa aspek terisi */
R("OU.rb='';OU.d=obuBaru();OU.d.lembar='bodi';OU.d.nama='Reiyhan';OU.d.sel='__lain';OU.ds=[OU.d];OU.mode='form'");
R("OBU_DRAF.pulih='u1'");
R("var L=obuLb('bodi');OU.d.lvl[L.flat[0].id]=3;OU.d.nilai[L.flat[0].id]=70");
R('obuDrafSimpan()');
T('draf tersimpan', !!store['tbsm-obu-draf:u1']);

/* 2. refresh: state memori baru */
R("OU.mode='list';OU.d=null;OU.ds=null;OBU_DRAF.pulih=''");
R('obuDrafPulih()');
T('mode form kembali', R("OU.mode")==='form' && !!R('OU.d'));
T('lembar bodi', R("OU.d.lembar")==='bodi');
T('nilai aspek 1 pulih', R("OU.d.nilai[obuLb('bodi').flat[0].id]")===70);

/* 3. Batal / Simpan menghapus draf */
R("obuLanjut()"); R('obuDrafSimpan()');
T('draf dihapus setelah batal', !store['tbsm-obu-draf:u1']);

/* 4. draf kedaluwarsa tidak dipulihkan */
store['tbsm-obu-draf:u1'] = JSON.stringify({ t: Date.now() - 25 * 3600e3, i: 0, ds: [{ lembar: 'bodi', lvl: {}, nilai: {} }] });
R("OU.mode='list';OU.d=null;OU.ds=null;OBU_DRAF.pulih=''"); R('obuDrafPulih()');
T('draf basi diabaikan', R("OU.mode")==='list');

/* 5. edit observasi yang sudah dihapus: draf dibuang */
store['tbsm-obu-draf:u1'] = JSON.stringify({ t: Date.now(), i: 0, ds: [{ id: 'hilang', lembar: 'bodi', lvl: {}, nilai: {} }] });
R("OU.mode='list';OU.d=null;OU.ds=null;OBU_DRAF.pulih=''"); R('obuDrafPulih()');
T('draf rekaman hilang diabaikan', R("OU.mode")==='list');

/* 6. sebelum tab dikunjungi, draf tidak terhapus */
store['tbsm-obu-draf:u1'] = JSON.stringify({ t: Date.now(), i: 0, ds: [{ lembar: 'bodi', lvl: {}, nilai: {} }] });
R("OU.mode='list';OU.d=null;OU.ds=null;OBU_DRAF.pulih=''"); R('obuDrafSimpan()');
T('draf utuh sebelum dipulihkan', !!store['tbsm-obu-draf:u1']);
console.log(ok + ' lulus, ' + bad + ' gagal'); process.exit(bad ? 1 : 0);

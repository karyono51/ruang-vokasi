#!/usr/bin/env node
/* Uji penjaga peran hanya-lihat (js/kepsek.js): aksi yang mengubah data harus ditolak untuk Kepala Sekolah dan
   Pengawas Sekolah (kecuali Observasi guru milik Pengawas), tombolnya diredupkan, dan teks observasi sesuai peran. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let ok = 0, gagal = 0;
const T = (n, c) => { if (c) ok++; else { gagal++; console.log('  GAGAL', n); } };
const baca = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const el = (attrs) => { const cls = new Set(); return { attrs: { ...attrs }, cls, classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c) }, getAttribute(a) { return this.attrs[a] ?? null; }, setAttribute(a, v) { this.attrs[a] = v; }, removeAttribute(a) { delete this.attrs[a]; }, hasAttribute(a) { return a in this.attrs; } }; };
function boot(peran, tab) {
  const h = {}, toasts = [];
  const ctx = { S: { user: { id: 'u1', peran }, act: peran, tab }, toasts, console };
  ctx.window = ctx; ctx.toast = (m) => toasts.push(m);
  ctx.document = { addEventListener: (t, f) => { h[t] = f; }, createElement: () => ({}), head: { appendChild() {} }, querySelectorAll: () => ctx.semua || [] };
  ctx.render = function () { return 'x'; };
  ctx.Appwrite = { Functions: function () {} }; ctx.Appwrite.Functions.prototype.createExecution = function () { return Promise.resolve('lolos'); };
  vm.createContext(ctx);
  vm.runInContext(baca('js/core.js').split('\n').filter((l) => /^(var PERAN|var PERM|var URUT|function (roleList|hasRole|actRole|can|isLihat)\b)/.test(l)).join('\n'), ctx);
  vm.runInContext(baca('js/kepsek.js'), ctx);
  const klik = (attrs) => { let stop = false; const e = el(attrs); h.click({ type: 'click', target: { closest: () => e }, preventDefault() {}, stopImmediatePropagation() { stop = true; } }); return stop; };
  const exec = (body) => new ctx.Appwrite.Functions().createExecution('f', JSON.stringify(body)).then(() => 'lolos', () => 'ditolak');
  return { ctx, klik, toasts, exec };
}
const TULIS = [
  { 'data-act': 'lk-toggle' }, { 'data-act': 'lkt-toggle' }, { 'data-act': 'ukm-toggle' }, { 'data-act': 'ukf-toggle' }, { 'data-act': 'ukm-dup' },
  { 'data-act': 'lkk-lock' }, { 'data-act': 'lkk-unlock' }, { 'data-act': 'lks-dup' }, { 'data-act': 'aks-buka' }, { 'data-act': 'aks-tutup' }, { 'data-act': 'uki-apply' },
  { 'data-lat': 'buka' }, { 'data-lat': 'aktif' }, { 'data-lat': 'hapus' },
  { 'data-obe': 'daftar' }, { 'data-obe': 'simpan' }, { 'data-obe': 'edit' }, { 'data-obe': 'unit-baru' },
  { 'data-act': 'obu-new' }, { 'data-act': 'ob-new' }, { 'data-bs': 'sesibaru' },
  { 'data-act': 'pkl-del', 'data-k': 'tempat' }, { 'data-act': 'pkl-del', 'data-k': 'jurnal' }, { 'data-act': 'pkl-edit' }, { 'data-act': 'pkl-new' }, { 'data-act': 'pkl-surat-hapus' },
];
const BACA = [{ 'data-act': 'menu', 'data-v': 'rekap' }, { 'data-act': 'ob-view' }, { 'data-act': 'ob-pdf' }, { 'data-act': 'togglereg' }, { 'data-obe': 'tutup' }, { 'data-obe': 'kriteria' },
  { 'data-act': 'pkl-tab' }, { 'data-act': 'pkl-pdf-nilai' }, { 'data-act': 'pkl-xls' }, { 'data-act': 'pkl-zoom' }, { 'data-act': 'modelku' }];
for (const peran of ['kepsek', 'pengawassek']) {
  const b = boot(peran, 'lkpd:X');
  TULIS.forEach((a) => T(`${peran}: ditolak ${JSON.stringify(a)}`, b.klik(a) === true));
  T(`${peran}: ada pesan penolakan`, b.toasts.length === TULIS.length && b.toasts.every((m) => m === 'Peran ini hanya dapat melihat data.'));
  BACA.forEach((a) => T(`${peran}: aksi baca tidak diblok ${JSON.stringify(a)}`, b.klik(a) === false));
}
let b = boot('pengawassek', 'observasi');
T('pengawas: di tab Observasi guru boleh mengisi (ob-new lolos)', b.klik({ 'data-act': 'ob-new' }) === false);
b = boot('guru', 'lkpd:X');
TULIS.forEach((a) => T(`guru: tidak diblok ${JSON.stringify(a)}`, b.klik(a) === false));
b = boot('admin', 'lkpd:X');
T('admin: tidak diblok', b.klik({ 'data-lat': 'buka' }) === false && b.klik({ 'data-act': 'lk-toggle' }) === false);
/* tombol diredupkan */
b = boot('kepsek', 'rekap');
const t1 = el({ 'data-act': 'lk-toggle' }), t2 = el({ 'data-act': 'menu' }), t3 = el({ 'data-lat': 'buka' });
b.ctx.semua = [t1, t2, t3]; b.ctx.render();
T('kepsek: tombol tulis diredupkan', t1.cls.has('lihat-off') && t1.attrs['aria-disabled'] === 'true' && t3.cls.has('lihat-off'));
T('kepsek: tombol navigasi tidak diredupkan', !t2.cls.has('lihat-off'));
T('kepsek: tombol terkunci diberi keterangan (title)', /Terkunci/.test(t1.attrs.title || ''));
T('kepsek: tombol navigasi tanpa title', t2.attrs.title === undefined);
const pd = el({ 'data-act': 'pkl-del', 'data-k': 'tempat' }), pt = el({ 'data-act': 'pkl-tab' });
b.ctx.semua = [pd, pt]; b.ctx.render();
T('kepsek: tombol Hapus PKL diredupkan dan dikunci', pd.cls.has('lihat-off') && pd.attrs['aria-disabled'] === 'true');
T('kepsek: tab PKL tidak diredupkan', !pt.cls.has('lihat-off'));
b.ctx.semua = [t1, t2, t3];
b = boot('pengawassek', 'observasi');
const t4 = el({ 'data-act': 'ob-new' }); b.ctx.semua = [t4]; b.ctx.render();
T('pengawas: tombol di Observasi guru tidak diredupkan', !t4.cls.has('lihat-off'));
b = boot('guru', 'rekap');
const t5 = el({ 'data-act': 'lk-toggle' }); b.ctx.semua = [t5]; b.ctx.render();
T('guru: tidak ada yang diredupkan', !t5.cls.has('lihat-off'));
/* teks observasi menurut peran */
function teks(peran, tab) {
  const c = { S: { user: { id: 'u1' }, tab }, actRole: () => peran, isLihat: () => peran === 'kepsek' || peran === 'pengawassek' };
  vm.createContext(c);
  const src = baca('js/observasi.js'); const a = src.indexOf('function obsCatatan'), z = src.indexOf('function obsKatCls');
  vm.runInContext(src.slice(a, z), c); return c;
}
let c = teks('pengawassek', 'observasi');
T('teks: pengawas di Observasi guru boleh mengubah miliknya', /hanya bisa mengubah observasi guru yang Anda isi sendiri/.test(c.obsCatatan(true)) && /\+ Observasi baru/.test(c.obsKosong()));
c = teks('pengawassek', 'observasi-ukk');
T('teks: pengawas di Observasi UKK hanya lihat, tanpa ajakan + Observasi baru', /hanya lihat/.test(c.obsCatatan(true)) && !/Observasi baru/.test(c.obsKosong()));
c = teks('kepsek', 'observasi');
T('teks: kepsek tidak disebut Admin', !/Admin/.test(c.obsCatatan(true)) && !/Observasi baru/.test(c.obsKosong()));
c = teks('admin', 'observasi');
T('teks: admin dan guru tetap seperti semula', c.obsCatatan(true) === 'Admin melihat semua observasi.' && /\+ Observasi baru/.test(c.obsKosong()));
c = teks('guru', 'observasi');
T('teks: guru hanya melihat miliknya', c.obsCatatan(false) === 'Anda hanya melihat observasi yang Anda isi sendiri.');

/* fungsi server: jalur dokumen CBT (Neon) boleh dibaca, tidak boleh ditulis, oleh peran hanya-lihat */
for (const peran of ['kepsek', 'pengawassek']) {
  const e = boot(peran, 'cbtonline').exec;
  T(`${peran}: dok list lolos`, await e({ action: 'dok', op: 'list', col: 'soal_hasil' }) === 'lolos');
  T(`${peran}: dok get lolos`, await e({ action: 'dok', op: 'get', col: 'soal_kunci', id: 'a' }) === 'lolos');
  for (const op of ['create', 'update', 'delete']) T(`${peran}: dok ${op} ditolak`, await e({ action: 'dok', op, col: 'soal_hasil', id: 'a' }) === 'ditolak');
  T(`${peran}: aksi baca lama tetap lolos`, await e({ action: 'ulasan' }) === 'lolos');
  T(`${peran}: aksi tulis CBT ditolak`, await e({ action: 'rilisToken' }) === 'ditolak' && await e({ action: 'akhiri' }) === 'ditolak');
}
{ const e = boot('guru', 'cbtonline').exec; T('guru: dok create tidak diblok', await e({ action: 'dok', op: 'create', col: 'soal_hasil', id: 'a' }) === 'lolos'); }
/* galat izin Appwrite jadi petunjuk berbahasa Indonesia */
{ const c = {}; vm.createContext(c); const src = baca('js/core.js'); const a = src.indexOf('function pesanGalat'), z = src.indexOf('function persist');
  vm.runInContext(src.slice(a, z), c);
  T('pesanGalat: izin ditolak diterjemahkan', /Admin memastikan label akun/.test(c.pesanGalat({ message: 'The current user is not authorized to perform the requested action.' })));
  T('pesanGalat: galat lain tidak diubah', c.pesanGalat({ message: 'Server error 500' }) === 'Server error 500'); }
/* urutan menu dan Beranda Pengawas ada di sumber */
T('menu: kelompok Supervisi didahulukan untuk pengawas', /actRole\(\)==='pengawassek'[\s\S]{0,200}\['home','obs','nilai'/.test(baca('js/menu-dasbor.js')));
T('menu: Observasi UKK ikut Supervisi untuk pengawas', /g\.key==='obs'\)g\.keys=\(g\.keys\|\|\[\]\)\.concat\(\['observasi-ukk'\]\)/.test(baca('js/menu-dasbor.js')));
T('Beranda: ringkasan supervisi untuk pengawas', /supPgs\(\)/.test(baca('js/peran-ukk.js')) && /observasi saya/.test(baca('js/peran-ukk.js')));
console.log(`Uji hanya-lihat: ${ok} lulus, ${gagal} gagal`); process.exit(gagal ? 1 : 0);

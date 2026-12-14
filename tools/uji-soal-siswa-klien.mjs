#!/usr/bin/env node
/* Uji sisi klien tahap 4 (js/banksoal.js > bsBacaSoalSiswa): siswa membaca soal lewat fungsi server.  node tools/uji-soal-siswa-klien.mjs */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let lulus = 0, gagal = 0;
const ok = (n, c, x) => { if (c) { lulus++; console.log('  ok   ' + n); } else { gagal++; console.log('  GAGAL ' + n + (x !== undefined ? ' -> ' + JSON.stringify(x) : '')); } };
const src = fs.readFileSync(path.join(root, 'js/banksoal.js'), 'utf8');
const a = src.indexOf('async function bsBacaSoalSiswa'), b = src.indexOf('async function bsLoad(){');
if (a < 0 || b < a) throw new Error('bsBacaSoalSiswa tidak ditemukan');
ok('bsLoad memanggil bsBacaSoalSiswa untuk siswa (bukan baca langsung)', /if\(!stf&&bsAdaAkses\(\)\)\{await bsBacaSoalSiswa\(/.test(src));
const store = {}; let aman = true, panggilan = [], balas = null;
const ctx = {
  console, Promise, JSON, Date, Math, Object, Array, String, Number, Error,
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
  S: { user: { id: 'u5' } }, BS: { D: { soal: [] }, err: [] }, BS_FULL_MS_SISWA: 24 * 3600 * 1000,
  bsAman: () => aman, pesanGalat: (e) => e.message,
  bsFromDoc: (d) => { const o = Object.assign({ id: d.$id, r: 1, d: 0 }, d); if (d.payload) Object.assign(o, JSON.parse(d.payload)); return o; },
};
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + '\nthis.f=bsBacaSoalSiswa;', ctx);
const reset = () => { Object.keys(store).forEach((k) => delete store[k]); ctx.BS.D.soal = []; ctx.BS.err = []; panggilan = []; langsung = 0; galat = 0; ctx.cbtFn = async (body) => { panggilan.push(body); const r = balas(body); if (r instanceof Error) throw r; return r; }; };
let langsung = 0, galat = 0;
const bacaLangsung = async () => { langsung++; }, tandaiGalat = () => { galat++; };
const d = (id, extra) => Object.assign({ $id: id, payload: JSON.stringify({ q: 'Soal ' + id }) }, extra);

reset(); balas = () => ({ ok: true, akses: true, sig: 'L-', full: true, docs: [d('a'), d('b')], t0: '2026-12-14T00:00:00.000Z' });
await ctx.f(bacaLangsung, tandaiGalat);
ok('bacaan penuh pertama: soal masuk, tanpa baca langsung', ctx.BS.D.soal.length === 2 && langsung === 0, ctx.BS.D.soal.length);
ok('permintaan pertama tanpa since', panggilan[0].action === 'soalBaca' && panggilan[0].since === '');
const st = JSON.parse(store['tbsm.inc.soal.u5']);
ok('titik baca dan sig disimpan', st.since === '2026-12-14T00:00:00.000Z' && st.sig === 'L-' && st.full > 0, st);

balas = () => ({ ok: true, akses: true, sig: 'L-', full: false, docs: [d('b', { payload: JSON.stringify({ q: 'Soal b baru' }) }), d('c')], t0: '2026-12-14T01:00:00.000Z' });
await ctx.f(bacaLangsung, tandaiGalat);
ok('bacaan berikutnya memakai since dan sig', panggilan[1].since === '2026-12-14T00:00:00.000Z' && panggilan[1].sig === 'L-', panggilan[1]);
ok('bacaan bertahap digabung: b diperbarui, c ditambah, a tetap', ctx.BS.D.soal.length === 3 && ctx.BS.D.soal.find((x) => x.id === 'b').q === 'Soal b baru');

balas = () => ({ ok: true, akses: true, sig: 'LU', full: true, docs: [d('c')], t0: '2026-12-14T02:00:00.000Z' });
ctx.BS.D.soal.push({ id: 'lokal', r: 0, d: 1 });
await ctx.f(bacaLangsung, tandaiGalat);
ok('bacaan penuh dari server menggantikan salinan lama (a dan b hilang)', !ctx.BS.D.soal.some((x) => x.id === 'a' || x.id === 'b'));
ok('data lokal yang belum terkirim tidak hilang', ctx.BS.D.soal.some((x) => x.id === 'lokal'));

reset(); store['tbsm.inc.soal.u5'] = JSON.stringify({ since: 'x', sig: 'L-', full: Date.now() - 25 * 3600 * 1000 }); ctx.BS.D.soal = [{ id: 'z', r: 1, d: 0 }];
balas = () => ({ ok: true, akses: true, sig: 'L-', full: true, docs: [], t0: 'y' });
await ctx.f(bacaLangsung, tandaiGalat);
ok('lewat 24 jam: bacaan penuh diminta (since kosong)', panggilan[0].since === '');

reset(); balas = () => Object.assign(new Error('Aksi tidak dikenal.'), { code: 400 });
await ctx.f(bacaLangsung, tandaiGalat);
ok('fungsi server belum diperbarui: jatuh ke baca langsung', langsung === 1 && galat === 0 && ctx.BS.err.length === 0);

reset(); balas = () => Object.assign(new Error('Email belum terdaftar'), { code: 404 });
await ctx.f(bacaLangsung, tandaiGalat);
ok('galat lain: dicatat dan ditandai gagal, tanpa baca langsung', galat === 1 && langsung === 0 && /banksoal/.test(ctx.BS.err[0] || ''), ctx.BS.err);

reset(); aman = false; balas = () => ({});
await ctx.f(bacaLangsung, tandaiGalat);
ok('CBT aman mati: baca langsung (server membuang kunci, jadi tidak dipakai)', langsung === 1 && panggilan.length === 0);
aman = true; reset(); delete ctx.cbtFn;
await ctx.f(bacaLangsung, tandaiGalat);
ok('cbtFn belum dimuat: baca langsung', langsung === 1);

console.log('\n' + lulus + ' lulus, ' + gagal + ' gagal');
process.exit(gagal ? 1 : 0);

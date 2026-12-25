/* Pembanding peringatan absen: pkl.js baru (+ PklInti.tanda) lawan salinan beku JS lama, semua kombinasi. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const js = pklSemua();
const baris = (n) => { const a = js.indexOf('function ' + n + '('); assert(a >= 0, n); return js.slice(a, js.indexOf('\n', a) + 1); };
const a = js.indexOf('function pkTandaAbsen(');
const baru = baris('pkSelisihMnt') + baris('pkFmtMnt') + js.slice(a, js.indexOf('\n}\n', a) + 3);
const muat = (kode) => { const c = { esc: (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;') };
  vm.createContext(c); vm.runInContext(baca('../js/pkl-inti.js') + '\n' + kode, c); return c; };
const A = muat(baru), B = muat(baca('./_pkl-tanda-lama.js'));
const ts = Date.parse('2026-12-01T16:50:00Z');
let n = 0;
for (const koreksi of [0, 1]) for (const malam of [0, 1]) for (const uji of [0, 1]) for (const tanggal of ['2026-12-01', '2026-12-02', ''])
  for (const mnt of [null, 'x', -125, -60, -6, -5, 0, 15, 16, 61, 2000]) for (const tsA of [ts, 0]) for (const olehNama of ['', 'Pak "A" <&>']) {
    if (mnt === 'x') continue;
    const r = { koreksi, malam, uji, tanggal, ts: tsA, olehNama, dibuat: mnt === null ? '' : new Date(ts + mnt * 60000).toISOString() };
    assert.strictEqual(A.pkTandaAbsen(r), B.pkTandaAbsen(r), JSON.stringify(r));
    assert.strictEqual(A.pkSelisihMnt(r), B.pkSelisihMnt(r)); n++;
  }
console.log('peringatan absen PKL: ' + n + ' kombinasi sama dengan kode lama');

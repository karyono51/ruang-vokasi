// Uji tambahan layar LKPD baru: pemetaan soal Bank Soal ke soal LKPD.
import fs from 'node:fs';
import assert from 'node:assert';
const src = fs.readFileSync(new URL('../js/lkpd-editor.js', import.meta.url), 'utf8');
const awal = src.indexOf('function lkeDariBank'), akhir = src.indexOf('function lkeBankSiap');
const f = new Function(src.slice(awal, akhir) + 'return lkeDariBank')();
assert.deepStrictEqual(f({ tipe: 'pg', q: '<b>Apa?</b>', opts: ['a', 'b', ''], kunci: [1] }), { q: 'Apa?', o: ['a', 'b'], e: '', a: 1 });
assert.deepStrictEqual(f({ tipe: 'kompleks', q: 'x', opts: ['a', 'b', 'c'], kunci: [0, 2] }).a, [0, 2]);
assert.strictEqual(f({ q: 'x', opts: ['a', 'b'], kunci: [] }), null);
assert.strictEqual(f({ q: 'x', opts: ['a', '', 'c'], kunci: [2] }), null);
// Bentuk yang benar-benar disimpan form Bank Soal: kunci PG berupa angka (termasuk 0).
assert.strictEqual(f({ tipe: 'pg', q: 'x', opts: ['a', 'b'], kunci: 0 }).a, 0);
assert.strictEqual(f({ q: 'x', opts: ['a', 'b'], kunci: 1 }).a, 1);
// Stimulus dan gambar ikut tersalin.
const g = f({ tipe: 'pg', q: 'x', opts: ['a', ''], oi: ['', 'img2'], kunci: 1, qi: 'img1', gs: 'g1', st: 'Bacaan', si: 'img3' });
assert.deepStrictEqual([g.oi, g.qi, g.gs, g.st, g.si], [['', 'img2'], 'img1', 'g1', 'Bacaan', 'img3']);
assert.strictEqual(f({ tipe: 'uraian', q: 'x', opts: ['a', 'b'], kunci: 0 }), null);
console.log('ok  soal bank dipetakan');

/* Pustaka.muat(): benar bila semua skrip termuat (dan tidak dimuat ulang), salah bila salah satu gagal. node tools/uji-pustaka.mjs */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const kode = fs.readFileSync(new URL('../js/pustaka.js', import.meta.url), 'utf8');
async function coba(gagal) {
  const muat = [];
  const c = { window: { addEventListener() {} }, navigator: {}, setTimeout: () => 0, document: { readyState: 'loading', createElement: () => ({}),
    head: { appendChild(s) { muat.push(s.src); queueMicrotask(() => (gagal && s.src.includes(gagal) ? s.onerror() : s.onload())); } } } };
  vm.createContext(c); vm.runInContext(kode, c);
  return { P: c.window.Pustaka, muat, ok: await c.window.Pustaka.muat() };
}
let r = await coba('');
assert.strictEqual(r.ok, true); await r.P.muat(); assert.strictEqual(r.muat.length, 3);
for (const g of ['xlsx', 'jspdf.umd', 'autotable']) { r = await coba(g); assert.strictEqual(r.ok, false, g); }
console.log('OK pustaka: berhasil, tidak dimuat ulang, dan kegagalan tiap skrip terlapor');

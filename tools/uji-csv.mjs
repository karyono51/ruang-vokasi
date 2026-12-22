/* Impor CSV: huruf beraksen utuh, tanggal dan angka nol di depan tetap seperti diketik. node tools/uji-csv.mjs */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const c = { window: { addEventListener() {} }, navigator: {}, setTimeout: () => 0, TextDecoder, document: { readyState: 'loading' } };
c.window = Object.assign(c, c.window); c.self = c;
vm.createContext(c); vm.runInContext(baca('js/vendor/xlsx-0.20.3.full.min.js'), c);
c.document.createElement = () => ({});
c.document.head = { appendChild(s) { queueMicrotask(() => s.onload()); } };
vm.runInContext(baca('js/pustaka.js'), c);
await c.Pustaka.muat();
const X = c.XLSX, rapi = (buf, raw) => {
  const w = X.read(buf, { type: 'array' });
  return JSON.parse(JSON.stringify(X.utils.sheet_to_json(w.Sheets[w.SheetNames[0]], { defval: '', raw })));
};
const arr = (b) => vm.runInContext('(a)=>new Uint8Array(a).buffer', c)([...b]);
const mau = [{ NIS: '00123', Nama: 'Siti É', Tanggal: '01/07/2026', Nilai: '87,5' }];
const csv = 'NIS,Nama,Tanggal,Nilai\n00123,Siti É,01/07/2026,"87,5"';
for (const [nama, b] of [['utf-8', Buffer.from(csv)], ['utf-8 BOM', Buffer.from('\ufeff' + csv)],
  ['windows-1252', Buffer.from(csv, 'latin1')], ['titik koma', Buffer.from(csv.replace(/,(?!5")/g, ';'))],
  ['utf-16', Buffer.from('\ufeff' + csv, 'utf16le')]]) {
  for (const raw of [true, false]) assert.deepStrictEqual(rapi(arr(b), raw), mau, nama);
}
/* berkas Excel tetap dibaca seperti biasa: angka tetap angka */
for (const bookType of ['xlsx', 'biff8']) {
  const wb = X.utils.book_new();
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['Nama', 'Nilai'], ['É', 87.5]]), 'S');
  assert.deepStrictEqual(rapi(arr(Buffer.from(X.write(wb, { type: 'array', bookType }))), true), [{ Nama: 'É', Nilai: 87.5 }], bookType);
}
console.log('OK csv: utf-8, windows-1252, utf-16, pemisah titik koma, dan Excel');

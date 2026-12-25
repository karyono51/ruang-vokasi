/* Untuk uji: isi js/pkl-layar-react.js tanpa bungkus IIFE, sehingga tiap fungsi bisa dipotong atau diganti di vm. */
import fs from 'node:fs';
export function layar() {
  const L = fs.readFileSync(new URL('../js/pkl-layar-react.js', import.meta.url), 'utf8').trimEnd().split('\n');
  const a = L.findIndex((l) => l.startsWith('(function'));
  const isi = L.slice(a + 1, -1).filter((l) => !/^\s*"use strict";$/.test(l)).map((l) => l.replace(/^  /, '')).join('\n');
  const b = isi.search(/Object\.assign\(\s*globalThis/);
  return isi.slice(0, b).replace(/^const /gm, 'var ') + '\n';
}

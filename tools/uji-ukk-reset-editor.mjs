#!/usr/bin/env node
/* Unit bertanda reset ("Kembalikan bawaan") dipakai pratinjau dan siswa dari bawaan; editor tidak boleh membuka isi lama dokumen reset.  node tools/uji-ukk-reset-editor.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const kel = fs.readFileSync(new URL('../js/ukk-kelola.js', import.meta.url), 'utf8');
const ambil = (a, b) => { const i = kel.indexOf(a), k = kel.indexOf(b, i + a.length); if (i < 0 || k < 0) throw new Error('potongan tidak ada: ' + a); return kel.slice(i, k); };
const ctx = { console, S: { lkpdModules: [
  { id: 'UKK-2', jenis: 'ukk', reset: true, items: [{ t: 'V-belt (lebar dan keausan)', std: 'lama' }] },
  { id: 'UKK-3', jenis: 'ukk', items: [{ t: 'Isi guru', std: 'baru' }] }] } };
vm.createContext(ctx);
vm.runInContext(ambil('function ukkDocs()', 'function ukkT(') + ambil('function ukkDocOf', 'function ukkJobBy'), ctx);
let bad = 0; const T = (n, c) => { if (!c) { bad++; console.log('GAGAL', n); } };
T('dokumen reset tidak dibuka editor', vm.runInContext('ukkDocOf("UKK-2")', ctx) === null);
T('dokumen biasa tetap dibuka', vm.runInContext('ukkDocOf("UKK-3").items[0].t', ctx) === 'Isi guru');
console.log(bad ? bad + ' gagal' : '2 lulus'); process.exit(bad ? 1 : 0);

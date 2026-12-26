#!/usr/bin/env node
/* Sekali jalan: pindahkan koreksi lama (pkl_nilai + salinan di pkl) menjadi satu dokumen di pkl_catat.
   node tools/pindah-koreksi.mjs            simulasi
   node tools/pindah-koreksi.mjs --terapkan
   API key: users.read, databases.read, databases.write. */
import fs from 'node:fs';
import readline from 'node:readline/promises';
import { koreksi } from '../functions/foto-drive/src/koreksi.js';
const cfg = fs.readFileSync(new URL('../js/config.js', import.meta.url), 'utf8');
const pick = (k) => (cfg.match(new RegExp(k + "\\s*:\\s*'([^']*)'")) || [])[1] || '';
const terapkan = process.argv.includes('--terapkan');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const KEY = (await rl.question('Tempel API key Appwrite: ')).trim();
rl.close();
class Fail extends Error {}
const kirim = async (method, p, _a, body) => {
  const r = await fetch(pick('APPWRITE_ENDPOINT') + p, { method, headers: { 'X-Appwrite-Project': pick('APPWRITE_PROJECT'), 'X-Appwrite-Key': KEY, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(r.status + ' ' + (j.message || ''));
  return j;
};
const h = { Fail, kirim, aw: (p) => kirim('GET', p) };
process.env.DB_ID = pick('DB') || 'tbsm';
const db = '/databases/' + process.env.DB_ID + '/collections/';
const semua = [['equal', 'jenis', ['koreksi']], ['limit', null, [500]]].map(([method, attribute, values]) => 'queries[]=' + encodeURIComponent(JSON.stringify({ method, attribute, values }))).join('&');
const L = (await h.aw(db + 'pkl_nilai/documents?' + semua)).documents;
console.log(L.length + ' koreksi lama ditemukan.' + (terapkan ? '' : ' Simulasi: tidak ada yang diubah.'));
if (terapkan && L.length) {
  /* pemanggil tiruan berlabel admin: kunci API memang berhak penuh */
  const awal = h.aw;
  h.aw = (p) => (p === '/users/alat' ? Promise.resolve({ labels: ['admin'], email: '-' }) : awal(p));
  for (const d of L) {
    try {
      await koreksi('alat', { id: d.$id, data: d }, KEY, h);
      await kirim('DELETE', db + 'pkl_nilai/documents/' + d.$id);
      await kirim('DELETE', db + 'pkl/documents/' + d.$id).catch(() => {});
      console.log('dipindah: ' + d.$id);
    } catch (e) { console.log('GAGAL ' + d.$id + ': ' + e.message); }
  }
}

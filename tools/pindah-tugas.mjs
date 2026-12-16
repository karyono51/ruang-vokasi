#!/usr/bin/env node
/* Salin penempatan PKL (jenis "tugas") dari koleksi pkl ke pkl_tugas. Data lama TIDAK dihapus (cadangan).
   Tanpa argumen hanya menghitung. --terapkan: menyalin (ID sama, yang sudah ada dilewati).
   Bila pkl_tugas sudah berisi, menolak: menyalin ulang bisa memunculkan lagi penempatan yang sudah dihapus. --paksa untuk tetap menyalin.
   API key (databases.read, databases.write) ditanyakan dan tidak disimpan. */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = fs.readFileSync(path.join(root, 'js/config.js'), 'utf8');
const pick = (k) => (cfg.match(new RegExp(k + "\\s*:\\s*'([^']*)'")) || [])[1] || '';
const ENDPOINT = process.env.APPWRITE_ENDPOINT || pick('APPWRITE_ENDPOINT');
const PROJECT = process.env.APPWRITE_PROJECT || pick('APPWRITE_PROJECT');
const DB = pick('DB') || 'tbsm';
const TERAPKAN = process.argv.includes('--terapkan'), PAKSA = process.argv.includes('--paksa');
let KEY = process.env.APPWRITE_API_KEY || '';
if (!KEY) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  KEY = (await rl.question('Tempel API key Appwrite lalu tekan Enter: ')).trim();
  rl.close();
}
if (!KEY) { console.error('API key kosong.'); process.exit(1); }
async function api(method, p, body) {
  const r = await fetch(ENDPOINT + p, { method, headers: { 'X-Appwrite-Project': PROJECT, 'X-Appwrite-Key': KEY, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(`${method} ${p.split('?')[0]}: ${r.status} ${j.message || ''}`), { status: r.status });
  return j;
}
const docs = (col) => `/databases/${DB}/collections/${col}/documents`;
async function semua(col) {
  const out = []; let cur = '';
  for (;;) {
    const q = [{ method: 'limit', values: [100] }].concat(cur ? [{ method: 'cursorAfter', values: [cur] }] : []);
    const j = await api('GET', docs(col) + '?' + q.map((x, i) => `queries[${i}]=` + encodeURIComponent(JSON.stringify(x))).join('&'));
    out.push(...j.documents);
    if (j.documents.length < 100) return out;
    cur = j.documents[j.documents.length - 1].$id;
  }
}
const lama = (await semua('pkl')).filter((d) => d.jenis === 'tugas');
const sudah = await semua('pkl_tugas');
console.log(`Penempatan di pkl: ${lama.length}. Di pkl_tugas: ${sudah.length}.`);
if (!TERAPKAN) { console.log('Belum ada yang diubah. Tambahkan --terapkan untuk menyalin.'); process.exit(0); }
if (sudah.length && !PAKSA) { console.error('pkl_tugas sudah berisi. Tidak disalin (lihat keterangan di awal berkas; --paksa untuk melanjutkan).'); process.exit(1); }
let baru = 0, lewat = 0, gagal = 0;
for (const d of lama) {
  const data = Object.fromEntries(Object.entries(d).filter(([k]) => !k.startsWith('$')));
  try { await api('POST', docs('pkl_tugas'), { documentId: d.$id, data }); baru++; }
  catch (e) { if (e.status === 409) lewat++; else { gagal++; console.log(e.message); } }
}
console.log(`Disalin ${baru}, sudah ada ${lewat}, gagal ${gagal}.`);
process.exit(gagal ? 1 : 0);

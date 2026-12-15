#!/usr/bin/env node
/* Tahap 5: izin baca/ubah per sekolah pada dokumen hasil dan lkpd lama. Tanpa argumen hanya membaca.
   --terapkan: pasang.  --cabut: lepas. API key (databases.read, databases.write) ditanyakan dan tidak disimpan. */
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
const arg = process.argv.slice(2);
const TERAPKAN = arg.includes('--terapkan'), CABUT = arg.includes('--cabut');
/* --pkl: catatan dan nilai PKL (bukan hasil/lkpd). Sekolah dari kolom dokumen, cadangannya dari akun pemilik (sid).
   Izin hapus ikut dipasang karena guru sekarang boleh menghapus di koleksi ini. */
const PKL = arg.includes('--pkl');
if (TERAPKAN && CABUT) { console.error('Pilih salah satu: --terapkan atau --cabut.'); process.exit(1); }
const LBL = { MEDINA: 'medina', DF: 'darulfatwa' };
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
  if (!r.ok) throw new Error(`${method} ${p.split('?')[0]}: ${r.status} ${j.message || ''}`);
  return j;
}
async function semua(p, kunci) {
  const out = []; let cur = '';
  for (;;) {
    const q = [{ method: 'limit', values: [100] }].concat(cur ? [{ method: 'cursorAfter', values: [cur] }] : []);
    const j = await api('GET', p + '?' + q.map((x, i) => `queries[${i}]=` + encodeURIComponent(JSON.stringify(x))).join('&'));
    out.push(...j[kunci]);
    if (j[kunci].length < 100) return out;
    cur = j[kunci][j[kunci].length - 1].$id;
  }
}
const sekolah = (v) => { v = String(v || '').trim().toUpperCase(); if (v === 'ALL' || /^(SEMUA|LINTAS)/.test(v)) return 'ALL'; if (LBL[v]) return v; if (/DARUL|FATWA/.test(v)) return 'DF'; if (/MEDINA|YAPINU/.test(v)) return 'MEDINA'; return ''; };
const email = (v) => String(v || '').trim().toLowerCase();
const akun = await semua(`/databases/${DB}/collections/akun/documents`, 'documents');
const peta = new Map(akun.map((a) => [a.$id, LBL[sekolah(a.sekolah)]]));
console.log(TERAPKAN ? '== MEMASANG IZIN SEKOLAH ==' : CABUT ? '== MELEPAS IZIN SEKOLAH ==' : '== LAPORAN (hanya membaca) ==');
let gagal = 0;
for (const col of PKL ? ['pkl_catat', 'pkl_nilai'] : ['hasil', 'lkpd']) {
  let ubah = 0, sama = 0, tanpa = 0;
  for (const d of await semua(`/databases/${DB}/collections/${col}/documents`, 'documents')) {
    const l = (PKL && LBL[sekolah(d.sekolah)]) || peta.get(d.sid);
    if (!l) { tanpa++; continue; }
    const lama = d.$permissions || [];
    const sisa = lama.filter((p) => !/label:(medina|darulfatwa)"/.test(p));
    const baru = CABUT ? sisa : sisa.concat((PKL ? ['read', 'update', 'delete'] : ['read', 'update']).map((x) => `${x}("label:${l}")`));
    if (baru.length === lama.length && baru.every((p) => lama.includes(p))) { sama++; continue; }
    if (TERAPKAN || CABUT) {
      try { await api('PATCH', `/databases/${DB}/collections/${col}/documents/${d.$id}`, { permissions: baru }); }
      catch (e) { gagal++; console.log('  gagal ' + d.$id + ': ' + e.message); continue; }
    }
    ubah++;
  }
  console.log(`  ${col}: ${TERAPKAN || CABUT ? 'diubah' : 'akan diubah'} ${ubah}, sudah sesuai ${sama}, tanpa sekolah ${tanpa}`);
}
console.log(`Gagal: ${gagal}`);
if (!TERAPKAN && !CABUT) console.log('Tidak ada yang diubah.');
process.exit(gagal ? 1 : 0);

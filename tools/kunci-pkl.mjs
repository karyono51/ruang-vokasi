#!/usr/bin/env node
/* PKL bagian 3, tahap 3: kunci izin koleksi pkl_catat dan pkl_nilai agar guru hanya membaca dokumen yang berizin per dokumen.
   Tanpa argumen HANYA MEMBACA (laporan kesiapan).  --terapkan: cabut read/update/delete label guru di tingkat koleksi, pasang documentSecurity.
   --cabut: pulihkan izin guru di koleksi.  JALANKAN SETELAH: izin-sekolah.mjs --pkl-bimbing --terapkan dan label-sekolah.mjs --terapkan.
   Pengaman: menolak --terapkan bila ada dokumen tanpa izin label (staf tidak akan bisa membacanya), kecuali --paksa.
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
const arg = process.argv.slice(2);
const TERAPKAN = arg.includes('--terapkan'), CABUT = arg.includes('--cabut'), PAKSA = arg.includes('--paksa');
if (TERAPKAN && CABUT) { console.error('Pilih salah satu: --terapkan atau --cabut.'); process.exit(1); }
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
const GURU = /^(read|update|delete)\("label:guru"\)$/;
const LABEL = /label:/;
console.log(TERAPKAN ? '== MENGUNCI KOLEKSI PKL ==' : CABUT ? '== MEMBUKA KEMBALI KOLEKSI PKL ==' : '== LAPORAN KESIAPAN (hanya membaca) ==');
let tanpaIzin = 0, gagal = 0;
const luasSemua = [];
const rencana = [];
for (const col of ['pkl_catat', 'pkl_nilai']) {
  const k = await api('GET', `/databases/${DB}/collections/${col}`);
  const lama = k.$permissions || [];
  const baru = CABUT ? lama.filter((x) => !GURU.test(x)).concat(['read', 'update', 'delete'].map((x) => `${x}("label:guru")`)) : lama.filter((x) => !GURU.test(x));
  let n = 0, tanpa = 0;
  for (const d of await semua(`/databases/${DB}/collections/${col}/documents`, 'documents')) {
    n++;
    if (!(d.$permissions || []).some((x) => LABEL.test(x) && !/label:guru"/.test(x))) tanpa++;
  }
  tanpaIzin += tanpa;
  const luas = lama.filter((x) => /^(read|update|delete)\("(any|users)"\)$/.test(x));
  if (luas.length) { luasSemua.push(col + ': ' + luas.join(', ')); }
  console.log(`  ${col}: izin koleksi saat ini: ${lama.join(', ') || '(kosong)'}`);
  console.log(`  ${col}: ${n} dokumen, tanpa izin label (tidak terbaca staf setelah dikunci) ${tanpa}; izin koleksi guru: ${lama.some((x) => GURU.test(x)) ? 'ada' : 'tidak ada'}; documentSecurity ${k.documentSecurity ? 'aktif' : 'mati'}`);
  rencana.push({ col, k, baru });
}
if (luasSemua.length) console.log(`\nPERINGATAN: izin koleksi masih terbuka untuk semua pengguna (${luasSemua.join('; ')}). Itu membuat izin per dokumen tidak berarti; periksa di Console Appwrite.`);
if (TERAPKAN && tanpaIzin && !PAKSA) { console.log(`\nDITOLAK: ${tanpaIzin} dokumen belum berizin label. Jalankan dulu: node tools/izin-sekolah.mjs --pkl-bimbing --terapkan (atau --paksa bila sengaja).`); process.exit(1); }
for (const { col, k, baru } of rencana) {
  if (!TERAPKAN && !CABUT) continue;
  try { await api('PUT', `/databases/${DB}/collections/${col}`, { name: k.name, permissions: baru, documentSecurity: true, enabled: k.enabled !== false }); console.log(`  ${col}: izin koleksi diperbarui.`); }
  catch (e) { gagal++; console.log(`  gagal ${col}: ${e.message}`); }
}
if (TERAPKAN && !gagal) console.log('\nSelesai. Cek dengan akun guru: hanya siswa bimbingan yang tampil. Lalu perbarui appwrite.json (minta paket berikutnya) agar appwrite push tidak membukanya lagi.');
if (!TERAPKAN && !CABUT) console.log('\nTidak ada yang diubah.');
process.exit(gagal ? 1 : 0);

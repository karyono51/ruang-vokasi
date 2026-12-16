#!/usr/bin/env node
/* Cek izin PKL dari sisi SERVER untuk satu akun login (bukan penyaring tampilan aplikasi): masuk sebagai akun itu lewat REST,
   lalu hitung dokumen pkl_catat dan pkl_nilai yang benar-benar terbaca. Hanya membaca; kata sandi ditanyakan dan tidak disimpan.
   Pakai:  node tools/cek-izin-guru.mjs --email=guru@sekolah.id [--akun=<ID akun guru di daftar akun>]
   Dengan --akun, dokumen siswa di luar bimbingan guru itu dihitung sebagai KEBOCORAN (berdasarkan penempatan di koleksi pkl). */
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
const arg = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
if (!arg.email) { console.error('Pakai: node tools/cek-izin-guru.mjs --email=akun@sekolah.id [--akun=ID]'); process.exit(1); }
let pw = process.env.CEK_SANDI || '';
if (!pw) { const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); pw = (await rl.question('Kata sandi akun ' + arg.email + ': ')).trim(); rl.close(); }

const dasar = { 'X-Appwrite-Project': PROJECT, 'content-type': 'application/json' };
const r0 = await fetch(ENDPOINT + '/account/sessions/email', { method: 'POST', headers: dasar, body: JSON.stringify({ email: arg.email, password: pw }) });
if (!r0.ok) { console.error('Gagal masuk: ' + r0.status + ' ' + ((await r0.json().catch(() => ({}))).message || '')); process.exit(1); }
const kuki = (r0.headers.getSetCookie ? r0.headers.getSetCookie() : [String(r0.headers.get('set-cookie') || '')]).map((c) => c.split(';')[0]).filter((c) => /^a_session_/.test(c)).join('; ');
if (!kuki) { console.error('Sesi tidak terbentuk (cookie tidak diterima).'); process.exit(1); }
const api = async (p) => { const r = await fetch(ENDPOINT + p, { headers: { ...dasar, Cookie: kuki } }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(p.split('?')[0] + ': ' + r.status + ' ' + (j.message || '')); return j; };
async function semua(col) {
  const out = []; let cur = '';
  for (;;) {
    const q = [{ method: 'limit', values: [100] }].concat(cur ? [{ method: 'cursorAfter', values: [cur] }] : []);
    const j = await api(`/databases/${DB}/collections/${col}/documents?` + q.map((x, i) => `queries[${i}]=` + encodeURIComponent(JSON.stringify(x))).join('&'));
    out.push(...j.documents);
    if (j.documents.length < 100) return out;
    cur = j.documents[j.documents.length - 1].$id;
  }
}
const parse = (d) => { try { return JSON.parse(d.payload || '{}'); } catch (e) { return {}; } };
const tugas = (await semua('pkl_tugas')).filter((d) => d.jenis === 'tugas').map((d) => ({ sid: d.sid, ...parse(d) })).filter((t) => t.status !== 'dibatalkan');
const bimbing = new Set(arg.akun ? tugas.filter((t) => t.guruId === arg.akun).map((t) => t.sid) : []);
console.log(`== ${arg.email}: dokumen PKL yang TERBACA oleh akun ini ==`);
let bocor = 0;
for (const col of ['pkl_catat', 'pkl_nilai']) {
  let docs;
  try { docs = await semua(col); } catch (e) { console.log(`  ${col}: ${e.message}`); continue; }
  const jenis = {}, sid = new Map();
  for (const d of docs) { jenis[d.jenis] = (jenis[d.jenis] || 0) + 1; if (d.sid) sid.set(d.sid, (sid.get(d.sid) || 0) + 1); }
  console.log(`  ${col}: ${docs.length} dokumen (${Object.entries(jenis).map(([k, v]) => k + ' ' + v).join(', ') || '-'}); siswa berbeda: ${sid.size}`);
  if (arg.akun) {
    const luar = [...sid].filter(([s]) => !bimbing.has(s) && !docs.find((d) => d.sid === s && ['absenkelas', 'refleksi'].includes(d.jenis)));
    const pkljenis = docs.filter((d) => d.sid && !bimbing.has(d.sid) && !['absenkelas', 'refleksi'].includes(d.jenis));
    bocor += pkljenis.length;
    console.log(`    di luar siswa bimbingan (tanpa absenkelas/refleksi): ${pkljenis.length} dokumen${luar.length ? ', siswa: ' + luar.slice(0, 8).map(([s]) => s).join(', ') : ''}`);
  }
}
if (arg.akun) console.log(`\nSiswa bimbingan menurut penempatan: ${bimbing.size}. ${bocor ? 'KEBOCORAN: ' + bocor + ' dokumen PKL siswa lain terbaca. Jalankan izin-sekolah.mjs --pkl-bimbing --terapkan lalu periksa label akun.' : 'Tidak ada dokumen PKL siswa lain yang terbaca.'}`);
else console.log('\nTambahkan --akun=<ID akun guru> untuk menghitung dokumen di luar bimbingan.');
process.exit(bocor ? 2 : 0);

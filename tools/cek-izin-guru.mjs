#!/usr/bin/env node
/* Cek izin PKL dari sisi SERVER untuk satu akun login (bukan penyaring tampilan aplikasi): masuk sebagai akun itu lewat REST,
   lalu hitung dokumen pkl_catat dan pkl_nilai yang benar-benar terbaca. Hanya membaca; kata sandi ditanyakan dan tidak disimpan.
   Pakai:  node tools/cek-izin-guru.mjs --email=guru@sekolah.id [--akun=<ID akun guru di daftar akun>]
   Dengan --akun, dokumen siswa di luar bimbingan guru itu dihitung sebagai KEBOCORAN (berdasarkan penempatan di koleksi pkl). */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = fs.readFileSync(path.join(root, 'js/config.js'), 'utf8');
const pick = (k) => (cfg.match(new RegExp(k + "\\s*:\\s*'([^']*)'")) || [])[1] || '';
const ENDPOINT = process.env.APPWRITE_ENDPOINT || pick('APPWRITE_ENDPOINT');
const PROJECT = process.env.APPWRITE_PROJECT || pick('APPWRITE_PROJECT');
const DB = pick('DB') || 'tbsm';
const arg = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
if (!arg.email) { const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); arg.email = (await rl.question('Email login guru pembimbing: ')).trim(); rl.close(); }
arg.email = String(arg.email).toLowerCase();
let pw = process.env.CEK_SANDI || '';
if (!pw) {
  /* sandi tidak ditampilkan saat diketik, supaya tidak ikut tersalin atau tertangkap layar */
  let diam = false;
  const keluar = new Writable({ write(c, e, ok) { if (!diam) process.stdout.write(c, e); ok(); } });
  const rl = readline.createInterface({ input: process.stdin, output: keluar, terminal: !!process.stdin.isTTY });
  const tanya = rl.question('Kata sandi akun ' + arg.email + ' (tidak ditampilkan): ');
  diam = true; pw = (await tanya).trim(); rl.close(); process.stdout.write('\n');
}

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
/* ID akun dicari sendiri dari email, kecuali diberikan lewat --akun */
if (!arg.akun) {
  const q = 'queries[0]=' + encodeURIComponent(JSON.stringify({ method: 'equal', attribute: 'email', values: [arg.email] }));
  const a = (await api(`/databases/${DB}/collections/akun/documents?${q}`)).documents[0];
  if (a) { arg.akun = a.$id; console.log('Akun: ' + (a.nama || arg.email)); }
  else console.log('Akun dengan email ini tidak ditemukan di daftar akun.');
}
/* admin membaca semua; hubin membaca semua siswa sekolahnya. Keduanya bukan kebocoran. */
const label = (await api('/account').catch(() => ({}))).labels || [];
const admin = label.includes('admin');
const hubin = ['medina', 'darulfatwa'].filter((s) => label.includes('hubin' + s));
const sekolah = (d) => { const v = String(d.sekolah || '').toUpperCase(); return v === 'DF' || /DARUL|FATWA/.test(v) ? 'darulfatwa' : /MEDINA|YAPINU/.test(v) ? 'medina' : ''; };
const berhak = (d) => admin || hubin.includes(sekolah(d));
if (admin) console.log('Akun ini ADMIN: boleh membaca semua, jadi bukan uji untuk guru.');
if (hubin.length) console.log('Akun ini HUBIN (' + hubin.join(', ') + '): boleh membaca semua siswa sekolahnya.');
const tugas = (await semua('pkl_tugas')).filter((d) => d.jenis === 'tugas').map((d) => ({ sid: d.sid, ...parse(d) })).filter((t) => t.status !== 'dibatalkan');
const bimbing = new Set(arg.akun ? tugas.filter((t) => t.guruId === arg.akun).map((t) => t.sid) : []);
if (arg.akun && !bimbing.size && !admin && !hubin.length) console.log('PERHATIAN: akun ini tidak punya siswa bimbingan. Pakai akun guru pembimbing.');
console.log(`== ${arg.email}: dokumen PKL yang TERBACA oleh akun ini ==`);
let bocor = 0;
for (const col of ['pkl_catat', 'pkl_nilai']) {
  let docs;
  try { docs = await semua(col); } catch (e) { console.log(`  ${col}: ${e.message}`); continue; }
  const jenis = {}, sid = new Map();
  for (const d of docs) { jenis[d.jenis] = (jenis[d.jenis] || 0) + 1; if (d.sid) sid.set(d.sid, (sid.get(d.sid) || 0) + 1); }
  console.log(`  ${col}: ${docs.length} dokumen (${Object.entries(jenis).map(([k, v]) => k + ' ' + v).join(', ') || '-'}); siswa berbeda: ${sid.size}`);
  if (arg.akun) {
    const luar = [...sid].filter(([s]) => !bimbing.has(s) && docs.some((d) => d.sid === s && !berhak(d)) && !docs.find((d) => d.sid === s && ['absenkelas', 'refleksi'].includes(d.jenis)));
    const pkljenis = docs.filter((d) => d.sid && !bimbing.has(d.sid) && !berhak(d) && !['absenkelas', 'refleksi'].includes(d.jenis));
    bocor += pkljenis.length;
    console.log(`    di luar siswa bimbingan (tanpa absenkelas/refleksi): ${pkljenis.length} dokumen${luar.length ? ', siswa: ' + luar.slice(0, 8).map(([s]) => s).join(', ') : ''}`);
  }
}
if (admin) console.log('\nKebocoran tidak dihitung.');
else if (hubin.length) console.log('\n' + (bocor ? 'KEBOCORAN: ' + bocor + ' dokumen PKL sekolah lain terbaca.' : 'Sesuai: tidak ada dokumen PKL di luar hak akun ini.'));
else if (arg.akun && bimbing.size) console.log(`\nSiswa bimbingan menurut penempatan: ${bimbing.size}. ${bocor ? 'KEBOCORAN: ' + bocor + ' dokumen PKL siswa lain terbaca. Jalankan izin-sekolah.mjs --pkl-bimbing --terapkan lalu periksa label akun.' : 'Tidak ada dokumen PKL siswa lain yang terbaca.'}`);
else console.log('\nKebocoran tidak dihitung.');
process.exit(bocor ? 2 : 0);

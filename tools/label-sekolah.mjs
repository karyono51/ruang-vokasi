#!/usr/bin/env node
/* Tahap 5 bagian 1: label sekolah (medina, darulfatwa) pada akun login staf, plus laporan pemisahan data.
   Tanpa argumen HANYA MEMBACA.  --terapkan: pasang label.  --cabut: lepas kedua label (rollback).
   --pusat=email: akun yang melihat kedua sekolah (bawaan ADMIN_EMAIL di js/config.js).
   Akun berperan hubin juga mendapat hubinmedina atau hubindarulfatwa sesuai sekolahnya (--cabut melepasnya).
   Akun berperan guru juga mendapat label pembimbing pb<ID akun> (izin dokumen PKL per guru pembimbing).
   Label lain tidak disentuh; dokumen dan izin koleksi tidak diubah.
   API key (users.read, users.write, databases.read) ditanyakan saat jalan dan tidak disimpan. */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = fs.readFileSync(path.join(root, 'js/config.js'), 'utf8');
const pick = (k) => (cfg.match(new RegExp(k + "\\s*:\\s*'([^']*)'")) || [])[1] || '';
const arg = process.argv.slice(2);
const TERAPKAN = arg.includes('--terapkan'), CABUT = arg.includes('--cabut');
if (TERAPKAN && CABUT) { console.error('Pilih salah satu: --terapkan atau --cabut.'); process.exit(1); }
const PUSAT = ((arg.find((a) => a.startsWith('--pusat=')) || '').slice(8) || pick('ADMIN_EMAIL')).trim().toLowerCase();
const ENDPOINT = process.env.APPWRITE_ENDPOINT || pick('APPWRITE_ENDPOINT');
const PROJECT = process.env.APPWRITE_PROJECT || pick('APPWRITE_PROJECT');
const DB = pick('DB') || 'tbsm';
const LABEL = { MEDINA: ['medina'], DF: ['darulfatwa'] };
const SEMUA = ['medina', 'darulfatwa'];
/* Wakasek Hubin: label per sekolah, dipakai izin dokumen PKL (hubinmedina, hubindarulfatwa). Ditambah di samping label sekolah. */
const HUBIN = { MEDINA: ['hubinmedina'], DF: ['hubindarulfatwa'] };
const SEMUA_HUBIN = ['hubinmedina', 'hubindarulfatwa'];
/* Guru pembimbing PKL: label pb<ID akun>, dipakai izin dokumen PKL per pembimbing. Dikelola otomatis (label berawalan pb + huruf/angka). */
const PB = /^pb[A-Za-z0-9]{1,34}$/;
const labelPb = (id) => { const t = String(id || '').replace(/[^A-Za-z0-9]/g, ''); return t && t.length <= 34 ? 'pb' + t : ''; };
const STAF = ['admin', 'guru', 'proktor', 'kepsek', 'pengawassek', 'penguji', 'pengujiin', 'hubin'];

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
const sekolah = (v) => { v = String(v || '').trim().toUpperCase(); if (v === 'ALL' || /^(SEMUA|LINTAS)/.test(v)) return 'ALL'; if (LABEL[v]) return v; if (/DARUL|FATWA/.test(v)) return 'DF'; if (/MEDINA|YAPINU/.test(v)) return 'MEDINA'; return ''; };
const email = (v) => String(v || '').trim().toLowerCase();

const akun = await semua(`/databases/${DB}/collections/akun/documents`, 'documents');
const login = new Map((await semua('/users', 'users')).map((u) => [email(u.email), u]));
const masalah = [];
let ubah = 0, sama = 0;
console.log(TERAPKAN ? '== MEMASANG LABEL ==' : CABUT ? '== MELEPAS LABEL ==' : '== LAPORAN (hanya membaca) ==');
if (!akun.some((a) => email(a.email) === PUSAT)) masalah.push(`Akun pusat ${PUSAT} tidak ada di daftar akun.`);
const terproses = new Set();
for (const a of akun) {
  const em = email(a.email), pusat = em === PUSAT;
  const staf = String(a.peran || '').toLowerCase().split(/[,\s]+/).some((p) => STAF.includes(p));
  const u = login.get(em);
  if (!staf && !pusat) continue;
  if (!u) { masalah.push(`${a.nama} (${em}): belum punya akun login.`); continue; }
  terproses.add(u.$id);
  const s = sekolah(a.sekolah);
  const mau = CABUT ? [] : pusat ? SEMUA : LABEL[s] || [];
  if (!CABUT && !mau.length) masalah.push(`${a.nama} (${em}): sekolah "${a.sekolah || 'kosong'}", bukan akun pusat. Isi MEDINA atau DF di menu Akun.`);
  const hubin = String(a.peran || '').toLowerCase().split(/[,\s]+/).includes('hubin');
  const mauHubin = CABUT || !hubin ? [] : HUBIN[s] || [];
  if (!CABUT && hubin && !mauHubin.length) masalah.push(`${a.nama} (${em}): berperan hubin tetapi sekolahnya \"${a.sekolah || 'kosong'}\"; isi MEDINA atau DF agar label hubin sekolah terpasang.`);
  const lama = u.labels || [];
  const guru = String(a.peran || '').toLowerCase().split(/[,\s]+/).includes('guru');
  const mauPb = CABUT || !guru || !labelPb(a.$id) ? [] : [labelPb(a.$id)];
  const baru = lama.filter((l) => !SEMUA.includes(l) && !SEMUA_HUBIN.includes(l) && !PB.test(l)).concat(mau, mauHubin, mauPb);
  if (baru.length === lama.length && baru.every((l) => lama.includes(l))) { sama++; continue; }
  ubah++;
  console.log(`  ${a.nama} [${a.peran}] ${lama.join(',') || '-'} -> ${baru.join(',') || '-'}`);
  if (TERAPKAN || CABUT) await api('PUT', `/users/${u.$id}/labels`, { labels: baru });
}
for (const u of login.values()) {
  const l = u.labels || [];
  if (!terproses.has(u.$id) && l.some((x) => x === 'admin' || x === 'guru')) {
    const a = akun.find((x) => email(x.email) === email(u.email));
    masalah.push(`${email(u.email)}: berlabel ${l.join(',')}, ${a ? `perannya di daftar akun "${a.peran || 'kosong'}"` : 'tidak ada di daftar akun'}.`);
  }
}
console.log(`\nAkun ${TERAPKAN || CABUT ? 'diubah' : 'yang akan diubah'}: ${ubah}, sudah sesuai: ${sama}`);

const peta = new Map(akun.map((a) => [a.$id, sekolah(a.sekolah)]));
console.log('\nData per sekolah (menurut akun pemiliknya):');
for (const col of ['hasil', 'lkpd']) {
  const n = { MEDINA: 0, DF: 0, lain: 0 };
  for (const d of await semua(`/databases/${DB}/collections/${col}/documents`, 'documents')) { const s = peta.get(d.sid); n[s === 'MEDINA' || s === 'DF' ? s : 'lain']++; }
  console.log(`  ${col}: Medina ${n.MEDINA}, Darul Fatwa ${n.DF}, tanpa sekolah jelas ${n.lain}`);
}
console.log(`\nPerlu dicek (${masalah.length}):`);
for (const m of masalah) console.log('  - ' + m);
if (!TERAPKAN && !CABUT) console.log('\nTidak ada yang diubah.');

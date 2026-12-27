#!/usr/bin/env node
/* Cek akun SMK Medina yang belum punya login. Hanya membaca. Taruh di folder tools/. */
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
const email = (v) => String(v || '').trim().toLowerCase();
const akun = await semua(`/databases/${DB}/collections/akun/documents`, 'documents');
const ada = new Set((await semua('/users', 'users')).map((u) => email(u.email)));
const medina = akun.filter((a) => /MEDINA|YAPINU/i.test(a.sekolah || ''));
const lain = akun.filter((a) => !String(a.sekolah || '').trim());
const tulis = (judul, l) => { console.log(`\n${judul} (${l.length}):`); for (const a of l) console.log(`  - ${a.nama} | ${email(a.email) || 'tanpa email'} | ${a.peran || 'peran kosong'}${a.aktif === false ? ' | nonaktif' : ''}`); };
console.log(`Akun SMK Medina: ${medina.length} dari ${akun.length} akun. (Hanya membaca.)`);
tulis('Medina, belum punya akun login', medina.filter((a) => !ada.has(email(a.email))));
tulis('Sekolah kosong, belum punya akun login', lain.filter((a) => !ada.has(email(a.email))));

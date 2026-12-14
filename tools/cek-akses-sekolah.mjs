#!/usr/bin/env node
/* Tahap 5: masuk sebagai satu akun lalu hitung dokumen hasil dan lkpd yang diberikan server. Hanya membaca. Tanpa API key; sandi tidak disimpan. */
import fs from 'node:fs';
import readline from 'node:readline/promises';
const cfg = fs.readFileSync(new URL('../js/config.js', import.meta.url), 'utf8');
const pick = (k) => (cfg.match(new RegExp(k + "\\s*:\\s*'([^']*)'")) || [])[1] || '';
const ENDPOINT = process.env.APPWRITE_ENDPOINT || pick('APPWRITE_ENDPOINT');
const PROJECT = process.env.APPWRITE_PROJECT || pick('APPWRITE_PROJECT');
let email = process.env.CEK_EMAIL || '', password = process.env.CEK_SANDI || '';
if (!email || !password) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  email = (await rl.question('Email akun guru/penguji: ')).trim();
  password = await rl.question('Sandi (terlihat di layar): ');
  rl.close();
}
const h = { 'X-Appwrite-Project': PROJECT, 'content-type': 'application/json' };
const masuk = await fetch(ENDPOINT + '/account/sessions/email', { method: 'POST', headers: h, body: JSON.stringify({ email, password }) });
if (!masuk.ok) { console.error('Gagal masuk: ' + masuk.status + ' ' + ((await masuk.json().catch(() => ({}))).message || '')); process.exit(1); }
h.cookie = masuk.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
try {
  const me = await (await fetch(ENDPOINT + '/account', { headers: h })).json();
  console.log('Label akun: ' + ((me.labels || []).join(', ') || '-'));
  for (const col of ['hasil', 'lkpd']) {
    const r = await fetch(`${ENDPOINT}/databases/${pick('DB') || 'tbsm'}/collections/${col}/documents`, { headers: h });
    const j = await r.json().catch(() => ({}));
    console.log(`${col}: ` + (r.ok ? `${j.total} dokumen diberikan server` : `ditolak (${r.status})`));
  }
} finally {
  await fetch(ENDPOINT + '/account/sessions/current', { method: 'DELETE', headers: h });
}

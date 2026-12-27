#!/usr/bin/env node
/* Tahap 5: izin baca/ubah per sekolah pada dokumen hasil dan lkpd lama. Tanpa argumen hanya membaca.
   --terapkan: pasang.  --cabut: lepas. API key (databases.read, databases.write) ditanyakan dan tidak disimpan. */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { izinPkl, labelPembimbing } from '../functions/foto-drive/src/izin-pkl.js';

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
/* --pkl-bimbing (PKL bagian 3, tahap 3): setel ulang izin SEMUA dokumen PKL lama dan baru menurut riwayat penempatan:
   absen, jurnal, nilai, kelengkapan, koreksi = semua guru pembimbing siswa itu (aktif dan selesai) + hubin sekolah;
   kunjungan = guru kunjungan + guru di tempat itu + hubin; tanpa pembimbing = label sekolah + hubin. Aman diulang (misalnya sesudah pembimbing diganti). */
const BIMBING = arg.includes('--pkl-bimbing');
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

async function bimbing() {
  const guruAkun = new Map(akun.map((a) => [a.$id, a]));
  const parse = (d) => { try { return JSON.parse(d.payload || '{}'); } catch (e) { return {}; } };
  const tugas = (await semua(`/databases/${DB}/collections/pkl_tugas/documents`, 'documents')).filter((d) => d.jenis === 'tugas').map((d) => ({ sid: d.sid, ...parse(d) }))
    .filter((t) => t.status !== 'dibatalkan' && t.guruId);
  const perSiswa = new Map(), perTempat = new Map();
  for (const t of tugas) {
    (perSiswa.get(t.sid) || perSiswa.set(t.sid, new Set()).get(t.sid)).add(t.guruId);
    if (t.tempatId) (perTempat.get(t.tempatId) || perTempat.set(t.tempatId, new Set()).get(t.tempatId)).add(t.guruId);
  }
  const pakai = new Set();
  const kode = (d) => sekolah(d.sekolah) || sekolah((guruAkun.get(d.sid) || {}).sekolah);
  const buang = /label:(medina|darulfatwa|hubinmedina|hubindarulfatwa|pb[A-Za-z0-9]+)"/;
  console.log(TERAPKAN ? '== MENYETEL IZIN PKL PER PEMBIMBING ==' : CABUT ? '== KEMBALI KE IZIN SEKOLAH ==' : '== LAPORAN IZIN PER PEMBIMBING (hanya membaca) ==');
  let gagal = 0;
  const takJelas = [];
  for (const col of ['pkl_catat', 'pkl_nilai']) {
    let ubah = 0, sama = 0, tanpa = 0, fallback = 0;
    for (const d of await semua(`/databases/${DB}/collections/${col}/documents`, 'documents')) {
      const p = parse(d), jenis = d.jenis;
      const sek = kode(d);
      if (!sek || sek === 'ALL') {
        tanpa++;
        takJelas.push(`${col} | ${d.$id} | ${jenis || '?'} | ${d.tanggal || p.tanggal || 'tanpa tanggal'} | siswa ${d.sid ? d.sid + (guruAkun.has(d.sid) ? ' (akun ada)' : ' (akun tidak ada)') : 'kosong'}`);
        continue;
      }
      let ids = [];
      const pkljenis = col === 'pkl_nilai' || jenis === 'absen' || jenis === 'jurnal' || jenis === 'koreksi';
      if (pkljenis) {
        ids = [...(perSiswa.get(d.sid) || [])];
        if (jenis === 'kunjungan') ids = [...new Set([...(p.guruId ? [p.guruId] : []), ...(perTempat.get(p.tempatId) || [])])];
        if (!ids.length) fallback++;
      }
      ids.forEach((g) => pakai.add(g));
      const lama = d.$permissions || [];
      const sisa = lama.filter((x) => !buang.test(x));
      const baru = CABUT ? sisa.concat(izinPkl(sek, [], 'refleksi')) : sisa.concat(izinPkl(sek, ids, pkljenis ? 'absen' : jenis));
      if (baru.length === lama.length && baru.every((x) => lama.includes(x))) { sama++; continue; }
      if (TERAPKAN || CABUT) {
        try { await api('PATCH', `/databases/${DB}/collections/${col}/documents/${d.$id}`, { permissions: baru }); }
        catch (e) { gagal++; console.log('  gagal ' + d.$id + ': ' + e.message); continue; }
      }
      ubah++;
    }
    console.log(`  ${col}: ${TERAPKAN || CABUT ? 'diubah' : 'akan diubah'} ${ubah}, sudah sesuai ${sama}, tanpa sekolah jelas ${tanpa}, tanpa pembimbing (izin sekolah + hubin) ${fallback}`);
  }
  /* guru pembimbing harus punya label pb<ID> di login, kalau tidak dokumen siswanya tidak terbaca setelah izin koleksi dikunci */
  const login = new Map((await semua('/users', 'users')).map((u) => [email(u.email), u]));
  const belum = [];
  for (const g of pakai) {
    const a = guruAkun.get(g);
    const u = a && login.get(email(a.email));
    if (!a) belum.push(`${g} (akun tidak ada)`);
    else if (!u) belum.push(`${a.nama} (belum punya login)`);
    else if (!(u.labels || []).includes(labelPembimbing(g))) belum.push(`${a.nama} (belum berlabel ${labelPembimbing(g)})`);
  }
  console.log(`\nGuru pembimbing yang belum berlabel pembimbing (${belum.length}): jalankan node tools/label-sekolah.mjs --terapkan`);
  for (const b of belum) console.log('  - ' + b);
  if (takJelas.length) { console.log(`\nDokumen tanpa sekolah jelas (${takJelas.length}):`); for (const b of takJelas) console.log('  - ' + b); }
  console.log(`Gagal: ${gagal}`);
  if (!TERAPKAN && !CABUT) console.log('Tidak ada yang diubah.');
  process.exit(gagal ? 1 : 0);
}
if (BIMBING) await bimbing();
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

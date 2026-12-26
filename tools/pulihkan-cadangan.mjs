#!/usr/bin/env node
/* Gelombang 2: pulihkan data Appwrite dari berkas cadangan-tbsm_*.json.
   node tools/pulihkan-cadangan.mjs berkas.json                    simulasi: hanya membaca, menghitung yang hilang
   node tools/pulihkan-cadangan.mjs berkas.json --terapkan         buat kembali dokumen yang hilang
   ... --koleksi pkl,pkl_nilai                                     batasi koleksi
   Dokumen yang masih ada TIDAK ditimpa. ID, isi, dan izin dokumen dipertahankan.
   Tidak termasuk: akun login (Appwrite Auth) dan tabel Neon. API key ditanyakan dan tidak disimpan. */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

export async function pulihkan(cad, api, { db = 'tbsm', terapkan = false, koleksi = null, catat = () => {} } = {}) {
  if (!cad || cad.v !== 1 || !cad.data || !cad.data.appwrite) throw new Error('Berkas ini bukan cadangan Ruang Vokasi.');
  const nama = Object.keys(cad.data.appwrite);
  const asing = (koleksi || []).filter((k) => !nama.includes(k));
  if (asing.length) throw new Error('Koleksi tidak ada di berkas: ' + asing.join(', '));
  const hasil = {};
  for (const k of koleksi || nama) {
    const dok = cad.data.appwrite[k], h = (hasil[k] = { diBerkas: dok.length, ada: 0, dibuat: 0, hilang: 0, gagal: [] });
    const p = `/databases/${encodeURIComponent(db)}/collections/${k}/documents`;
    let ada = null;
    if (!terapkan) {
      ada = new Set();
      let cur = '';
      for (;;) {
        const q = [{ method: 'select', values: ['$id'] }, { method: 'limit', values: [100] }].concat(cur ? [{ method: 'cursorAfter', values: [cur] }] : []);
        const j = await api('GET', p + '?' + q.map((x, i) => `queries[${i}]=` + encodeURIComponent(JSON.stringify(x))).join('&'));
        j.documents.forEach((d) => ada.add(d.$id));
        if (j.documents.length < 100) break;
        cur = j.documents[j.documents.length - 1].$id;
      }
    }
    for (const d of dok) {
      if (!terapkan) { ada.has(d.$id) ? h.ada++ : h.hilang++; continue; }
      const data = Object.fromEntries(Object.entries(d).filter(([key]) => key[0] !== '$'));
      try {
        await api('POST', p, { documentId: d.$id, data, permissions: d.$permissions || [] });
        h.dibuat++;
      } catch (e) {
        if (e.status === 409) h.ada++; else h.gagal.push(`${d.$id}: ${e.message}`);
      }
    }
    catat(k, h);
  }
  return hasil;
}

async function utama() {
  const arg = process.argv.slice(2);
  const iK = arg.indexOf('--koleksi');
  const berkas = arg.find((a, i) => !a.startsWith('--') && (iK < 0 || i !== iK + 1));
  if (!berkas) { console.error('Pakai: node tools/pulihkan-cadangan.mjs berkas.json [--terapkan] [--koleksi a,b]'); process.exit(1); }
  const cad = JSON.parse(fs.readFileSync(berkas, 'utf8'));
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const cfg = fs.readFileSync(path.join(root, 'js/config.js'), 'utf8');
  const pick = (k) => (cfg.match(new RegExp(k + "\\s*:\\s*'([^']*)'")) || [])[1] || '';
  const ENDPOINT = process.env.APPWRITE_ENDPOINT || pick('APPWRITE_ENDPOINT');
  const PROJECT = process.env.APPWRITE_PROJECT || pick('APPWRITE_PROJECT');
  const terapkan = arg.includes('--terapkan');
  console.log(`Berkas dibuat: ${cad.dibuat}\nProject tujuan: ${PROJECT}\nMode: ${terapkan ? 'TERAPKAN (menulis)' : 'simulasi (hanya membaca)'}`);
  if (cad.gagal && cad.gagal.length) console.log('PERHATIAN, cadangan ini TIDAK LENGKAP: ' + cad.gagal.join('; '));
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const KEY = process.env.APPWRITE_API_KEY || (await rl.question('Tempel API key Appwrite (databases.read, databases.write): ')).trim();
  if (terapkan && (await rl.question('Ketik PULIHKAN untuk lanjut: ')).trim() !== 'PULIHKAN') { rl.close(); console.log('Dibatalkan.'); return; }
  rl.close();
  if (!KEY) { console.error('API key kosong.'); process.exit(1); }
  const api = async (method, p, body) => {
    const r = await fetch(ENDPOINT + p, { method, headers: { 'X-Appwrite-Project': PROJECT, 'X-Appwrite-Key': KEY, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(`${r.status} ${j.message || ''}`), { status: r.status });
    return j;
  };
  const hasil = await pulihkan(cad, api, {
    db: pick('DB') || 'tbsm', terapkan, koleksi: iK > -1 ? String(arg[iK + 1] || '').split(',').filter(Boolean) : null,
    catat: (k, h) => {
      console.log(`${k}: ${h.diBerkas} di berkas, ${h.ada} masih ada, ${terapkan ? h.dibuat + ' dibuat kembali' : h.hilang + ' hilang'}${h.gagal.length ? ', ' + h.gagal.length + ' GAGAL' : ''}`);
      h.gagal.slice(0, 3).forEach((g) => console.log('   ' + g));
    },
  });
  if (Object.values(hasil).some((h) => h.gagal.length)) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await utama();

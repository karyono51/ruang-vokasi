/* cek-sekolah.mjs: HANYA MEMBACA. Menghitung dokumen per sekolah sebelum izin dipisah.
   Pakai: node tools/cek-sekolah.mjs   (API key scope baca database dan dokumen) */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { pathToFileURL } from 'node:url';

export const KOLEKSI = ['akun', 'uid_map', 'alumni', 'pkl', 'pkl_tugas', 'pkl_catat', 'pkl_nilai', 'hasil', 'lkpd', 'lkpd_bukti', 'observasi', 'soal_hasil', 'soal_run'];
const sah = (v) => { const s = String(v || '').toUpperCase(); return s === 'MEDINA' || s === 'DF' ? s : ''; };
const kunci = (nama, kelas) => String(nama || '').trim().toLowerCase() + '|' + String(kelas || '').trim().toLowerCase();

export function petaAkun(akun) {
  const sid = new Map(), nama = new Map(), email = new Map();
  for (const a of akun) {
    const s = sah(a.sekolah);
    sid.set(a.$id, s);
    if (a.email) email.set(String(a.email).toLowerCase(), s);
    const k = kunci(a.nama, a.kelas);
    nama.set(k, nama.has(k) && nama.get(k) !== s ? '' : s); // nama kembar beda sekolah = tidak pasti
  }
  return { sid, nama, email };
}

/* urutan: kolom sekolah, sid, email, lalu nama+kelas */
export function sekolahDokumen(d, p) {
  return sah(d.sekolah) || p.sid.get(d.sid) || p.sid.get(d.guruId) || p.email.get(String(d.email || '').toLowerCase()) || p.nama.get(kunci(d.siswa || d.guru, d.kelas)) || ''; // observasi: guruId/guru = orang yang dinilai
}

export function alasan(d, p) {
  const ref = d.sid || d.guruId || (p.sid.has(d.$id) ? d.$id : '');
  if (!ref) return 'tanpa ID akun';
  return p.sid.has(ref) ? 'akun belum diisi sekolah' : 'akun sudah tidak ada';
}

export function hitung(docs, p) {
  const n = { MEDINA: 0, DF: 0, belumPasti: 0 }, contoh = [], sebab = {};
  for (const d of docs) {
    const s = sekolahDokumen(d, p);
    if (s) n[s]++;
    else { n.belumPasti++; const a = alasan(d, p); sebab[a] = (sebab[a] || 0) + 1; if (contoh.length < 3) contoh.push(d.$id); }
  }
  return { ...n, contoh, sebab };
}

const tanya = () => new Promise((ok) => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question('Tempel API key (tidak ditampilkan): ', (v) => { rl.close(); process.stdout.write('\n'); ok(v.trim()); });
  rl._writeToOutput = (s) => { if (s.startsWith('Tempel')) process.stdout.write(s); };
});

async function utama() {
  const akar = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
  const cfg = fs.readFileSync(path.join(akar, 'js/config.js'), 'utf8');
  const ambil = (k) => (cfg.match(new RegExp(k + ":\\s*'([^']+)'")) || [])[1];
  const url = ambil('APPWRITE_ENDPOINT') + '/databases/' + ambil('DB') + '/collections/';
  const proyek = ambil('APPWRITE_PROJECT');
  console.log('Project: ' + proyek);
  const key = process.env.APPWRITE_API_KEY || await tanya();
  const semua = async (c) => {
    const out = [];
    for (let akhir = null; ;) {
      const q = [{ method: 'limit', values: [100] }];
      if (akhir) q.push({ method: 'cursorAfter', values: [akhir] });
      const qs = q.map((x, i) => `queries[${i}]=` + encodeURIComponent(JSON.stringify(x))).join('&');
      const r = await fetch(url + c + '/documents?' + qs, { headers: { 'X-Appwrite-Project': proyek, 'X-Appwrite-Key': key } });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || r.status);
      out.push(...j.documents);
      if (j.documents.length < 100) return out;
      akhir = j.documents[j.documents.length - 1].$id;
    }
  };
  const akun = await semua('akun');
  const p = petaAkun(akun);
  for (const c of KOLEKSI) {
    try {
      const h = hitung(c === 'akun' ? akun : await semua(c), p);
      console.log(`${c.padEnd(12)} Medina ${h.MEDINA} | DF ${h.DF} | belum pasti ${h.belumPasti}` + (h.belumPasti ? '  ' + JSON.stringify(h.sebab) : ''));
    } catch (e) { console.log(`${c.padEnd(12)} dilewati: ${e.message}`); }
  }
  if (process.argv.includes('--rinci')) {
    console.log('\nAkun yang belum pasti sekolahnya (jangan dibagikan):');
    for (const a of akun) if (!sekolahDokumen(a, p)) console.log('- ' + a.nama + ' | ' + a.peran + ' | sekolah: ' + (a.sekolah || '(kosong)'));
  }
  console.log('Selesai. Tidak ada data yang diubah.');
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) utama().catch((e) => { console.error(e.message); process.exit(1); });

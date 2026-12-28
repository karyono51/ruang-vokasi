/* Laporan absen selfie kelas untuk orangtua/wali (laporan.html), TANPA login. Dipanggil dari main.js SEBELUM pemeriksaan login, hanya untuk dua aksi:
     laporan:      {action:'laporan', t:'<token>', minggu:'2026-11-30' (Senin)} -> {ok, rn, minggu, sampai, sumber:'drive'|'appwrite', ortu, hari, exp, siswa:[{n,H,T,I,S,A}], rec:[{i,s,tgl,jam,tipe,tl,lok,f,cat?}]}
                   Mingguan: minggu yang sudah diarsipkan (arsip-absen_selfie_*.json di Drive) dibaca dari Drive TANPA membaca absen dari Appwrite;
                   minggu lain (biasanya minggu berjalan) dibaca dari Appwrite, hanya untuk satu minggu itu.
                   cat (keterangan izin/sakit) hanya untuk link per siswa; link kelas tidak memuatnya. Koordinat GPS tidak pernah dikirim.
     laporan-foto: {action:'laporan-foto', t:'<token>', docId:'<id catatan>'} -> {ok, data:'data:image/jpeg;base64,...'} (hanya catatan siswa dalam cakupan token)
   Akses = token rahasia: ID dokumen pkl_nilai jenis 'tautan' (hanya terbaca guru/admin) yang dibuat guru di lembar "Absen selfie kelas".
   Dokumen itu menentukan cakupan siswa dan masa berlaku; menghapusnya mencabut link. Pengunjung tidak pernah mengirim ID siswa.
   Semua galat token (salah, dicabut, kedaluwarsa, jenis lain) memakai satu pesan agar token tidak bisa ditebak. */

import { rentang, arsipSelfieMinggu, arsipHarianMinggu } from './arsip.js';
import { rekap as hitung, denganAbsensi } from './aturan-hadir.js';

const ID_RE = /^[A-Za-z0-9_-]{10,100}$/;
const TOKEN_RE = /^[a-z0-9]{20,48}$/;
const DOC_RE = /^[A-Za-z0-9_-]{1,36}$/;
const DB = () => '/databases/' + encodeURIComponent(process.env.DB_ID || 'tbsm') + '/collections/';
const kode = (e) => { const m = /\((\d{3})\)/.exec(String((e && e.message) || '')); return m ? Number(m[1]) : 0; };

/* Cache memori 60 detik per token (hemat pembacaan dokumen link; satu bulan = banyak panggilan dengan token yang sama).
   Hanya hasil yang berlaku disimpan, masa berlaku (exp) tetap diperiksa tiap pemakaian. Akibatnya link yang dicabut bisa
   masih terbaca sampai 60 detik pada instans fungsi yang sama. Maksimal 200 token disimpan. */
const CACHE_TAUTAN = new Map();
const TTL_TAUTAN = 60000;
export function bersihkanCacheTautan() { CACHE_TAUTAN.clear(); }

export async function bacaTautan(token, key, h) {
  const { aw, Fail } = h;
  const mati = () => new Fail('Link tidak berlaku. Mintalah link baru kepada wali kelas.', 404);
  if (!TOKEN_RE.test(String(token || ''))) throw mati();
  const c = CACHE_TAUTAN.get(token);
  if (c && Date.now() - c.t < TTL_TAUTAN) { if (c.v.exp < Date.now()) { CACHE_TAUTAN.delete(token); throw mati(); } return c.v; }
  const v = await bacaTautanDb(token, key, h, mati);
  if (CACHE_TAUTAN.size >= 200) CACHE_TAUTAN.delete(CACHE_TAUTAN.keys().next().value);
  CACHE_TAUTAN.set(token, { t: Date.now(), v });
  return v;
}

async function bacaTautanDb(token, key, h, mati) {
  const { aw } = h;
  let d;
  try { d = await aw(DB() + 'pkl_nilai/documents/' + encodeURIComponent(token), { 'X-Appwrite-Key': key || '' }); }
  catch (e) { if (kode(e) === 404) throw mati(); throw e; }
  let p = {};
  try { p = JSON.parse(d.payload || '{}'); } catch (e) { throw mati(); }
  if (d.jenis !== 'tautan' || p.aktif === false || !p.exp || p.exp < Date.now() || !Array.isArray(p.ids) || !p.ids.length) throw mati();
  return { rn: String(p.rn || ''), rb: String(p.rb || ''), ortu: !!p.sid, ids: p.ids.map((x) => ({ id: String(x.id), nama: String(x.nama || '') })), exp: p.exp };
}

/* Catatan absenkelas siswa dalam cakupan untuk satu minggu (Appwrite). Memakai indeks tanggal bila ada; bila belum dibuat, menyaring di sini. */
async function daftarCatatan(ids, awal, akhir, key, h) {
  const out = [];
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    for (const pakaiTgl of [true, false]) {
      try {
        let cursor = null;
        const part = [];
        for (let hal = 0; hal < 40; hal++) {
          const q = new URLSearchParams();
          q.append('queries[]', JSON.stringify({ method: 'equal', attribute: 'jenis', values: ['absenkelas'] }));
          q.append('queries[]', JSON.stringify({ method: 'equal', attribute: 'sid', values: chunk }));
          if (pakaiTgl) {
            q.append('queries[]', JSON.stringify({ method: 'greaterThanEqual', attribute: 'tanggal', values: [awal] }));
            q.append('queries[]', JSON.stringify({ method: 'lessThanEqual', attribute: 'tanggal', values: [akhir] }));
          }
          q.append('queries[]', JSON.stringify({ method: 'limit', values: [100] }));
          if (cursor) q.append('queries[]', JSON.stringify({ method: 'cursorAfter', values: [cursor] }));
          const r = await h.aw(DB() + 'pkl_catat/documents?' + q.toString(), { 'X-Appwrite-Key': key || '' });
          const docs = r.documents || [];
          part.push(...docs);
          if (docs.length < 100) break;
          cursor = docs[docs.length - 1].$id;
        }
        out.push(...part.filter((d) => { const t = String(d.tanggal || '').slice(0, 10); return t >= awal && t <= akhir; }));
        break;
      } catch (e) {
        if (pakaiTgl && kode(e) === 400) continue; // indeks tanggal belum dibuat: ulang tanpa filter tanggal
        throw e;
      }
    }
  }
  return out;
}

/* Senin (YYYY-MM-DD) dari tanggal mana pun, dan Senin minggu berjalan menurut WIB */
export function seninDari(tgl) {
  const t = Date.parse(String(tgl) + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(tgl)) || isNaN(t)) return null;
  return new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
}
export const seninIni = () => seninDari(new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));

/* Aturan gabung dan rekap sama persis dengan layar guru (aturan-hadir.js dibangun dari React-TS). */
/* libur(sid, tgl) (opsional): true bila siswa sedang PKL pada tanggal itu (absennya lewat Selfie PKL), hari itu tidak dihitung alpa. */
export const rekap = (ids, recs, libur) => hitung(ids, recs, '', libur);

/* Isian guru di menu Absensi (koleksi observasi, tipe absen, kategori hadir) untuk satu minggu. Cache 60 detik untuk menghemat pembacaan.
   Atribut tanggal belum berindeks di sebagian proyek: bila server menolak (400), dibaca lewat indeks ts (waktu simpan) lalu disaring di sini. */
const CACHE_GURU = new Map();
export function bersihkanCacheGuru() { CACHE_GURU.clear(); }
export async function isianGuru(awal, akhir, key, h) {
  const c = CACHE_GURU.get(awal);
  if (c && Date.now() - c.t < TTL_TAUTAN) return c.v;
  const hari = [];
  for (let t = Date.parse(awal); t <= Date.parse(akhir); t += 86400000) hari.push(new Date(t).toISOString().slice(0, 10));
  const cara = [
    [{ method: 'equal', attribute: 'tipe', values: ['absen'] }, { method: 'equal', attribute: 'tanggal', values: hari }],
    [{ method: 'greaterThanEqual', attribute: 'ts', values: [Date.parse(awal) - 31 * 86400000] }]
  ];
  let docs;
  for (let n = 0; n < cara.length && !docs; n++) {
    try {
      const out = [];
      /* absen_kelas = koleksi terkunci; boleh belum dibuat */
      for (const col of ['observasi', 'absen_kelas']) {
      let cursor = null, habis = false;
      for (let hal = 0; hal < 40 && !habis; hal++) {
        const q = new URLSearchParams();
        cara[n].concat({ method: 'limit', values: [100] }, cursor ? [{ method: 'cursorAfter', values: [cursor] }] : []).forEach((x) => q.append('queries[]', JSON.stringify(x)));
        const L = (await h.aw(DB() + col + '/documents?' + q, { 'X-Appwrite-Key': key || '' }).catch((e) => { if (col === 'absen_kelas' && /\(404\): Collection/.test(e.message)) return {}; throw e; })).documents || [];
        out.push(...L.filter((d) => col === 'absen_kelas' || !(Date.parse(d.$createdAt) >= Date.parse('2027-01-10T17:00:00Z'))));
        habis = L.length < 100;
        if (!habis) cursor = L[L.length - 1].$id;
      }
      if (!habis) throw new Error('terlalu banyak sesi');
      }
      /* minggu lama: salinan Drive dibaca, dokumen yang masih ada di Appwrite (termasuk penanda hapus) diutamakan */
      const lama = akhir < new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10) && h.accessToken ? (await arsipHarianMinggu(awal, h)) || [] : [];
      docs = [...new Map(lama.concat(out).map((d, i) => [d.$id || i, d])).values()];
    } catch (e) { if (n === cara.length - 1 || kode(e) !== 400) throw e; }
  }
  const v = [];
  docs.forEach((d) => {
    const tanggal = String(d.tanggal || '').slice(0, 10);
    if (d.tipe !== 'absen' || d.kategori !== 'hadir' || tanggal < awal || tanggal > akhir) return;
    let rows = {}; try { rows = JSON.parse(d.payload || '{}').rows || {}; } catch (e) { /* payload rusak */ }
    for (const sid in rows) v.push({ sid, tanggal, s: rows[sid].s, t: Number(rows[sid].t) || 0 });
  });
  if (CACHE_GURU.size >= 20) CACHE_GURU.delete(CACHE_GURU.keys().next().value);
  CACHE_GURU.set(awal, { t: Date.now(), v });
  return v;
}

/* Link per siswa: "hari kelas" harus dihitung dari seluruh kelas (daftar tersimpan lembar Absen selfie), sama dengan rekap guru.
   Nama dan catatan teman sekelas tidak pernah dikirim. */
async function anggotaKelas(rb, key, h) {
  const q = new URLSearchParams();
  [{ method: 'equal', attribute: 'jenis', values: ['selfiekelas'] }, { method: 'limit', values: [100] }].forEach((x) => q.append('queries[]', JSON.stringify(x)));
  const L = (await h.aw(DB() + 'pkl/documents?' + q, { 'X-Appwrite-Key': key || '' })).documents || [];
  for (const d of L) {
    let p = {}; try { p = JSON.parse(d.payload || '{}'); } catch (e) { continue; }
    if (p.rb === rb && Array.isArray(p.ids)) return p.ids.map(String);
  }
  return [];
}

export async function laporanOrtu(body, key, h) {
  const tl = await bacaTautan(body.t, key, h);
  const sk = String(body.minggu || '');
  return laporanMinggu(tl, rentang(sk) ? sk : seninIni(), key, h);
}

/* Beberapa minggu sekaligus (untuk laporan bulanan): {action:'bulan', t, minggu:['2026-11-02', ...]} maksimal 6 Senin.
   Hasil tiap minggu sama persis dengan aksi 'laporan'. Minggu yang belum tiba dilewati. Dibaca 3 minggu sekaligus. */
export async function laporanBulan(body, key, h) {
  const tl = await bacaTautan(body.t, key, h);
  const sk = Array.isArray(body.minggu) ? body.minggu : [];
  const ini = seninIni();
  const daftar = [...new Set(sk.map(String))].filter((m) => rentang(m) && m <= ini).sort().slice(0, 6);
  if (!daftar.length) throw new h.Fail('Permintaan tidak valid.', 400);
  const out = new Array(daftar.length);
  let n = 0;
  const kerja = async () => { while (n < daftar.length) { const i = n++; out[i] = await laporanMinggu(tl, daftar[i], key, h); } };
  await Promise.all([kerja(), kerja(), kerja()]);
  return { ok: true, rn: tl.rn, ortu: tl.ortu, exp: tl.exp, minggu: out };
}

/* Masa PKL tiap siswa (koleksi pkl, jenis tugas). Galat baca = tanpa pengecualian (laporan tetap keluar). */
async function masaPkl(ids, key, h) {
  const q = new URLSearchParams();
  [{ method: 'equal', attribute: 'jenis', values: ['tugas'] }, { method: 'equal', attribute: 'sid', values: ids }, { method: 'limit', values: [200] }].forEach((x) => q.append('queries[]', JSON.stringify(x)));
  const L = (await h.aw(DB() + 'pkl/documents?' + q, { 'X-Appwrite-Key': key || '' })).documents || [], per = {};
  L.forEach((d) => {
    let p = {}; try { p = JSON.parse(d.payload || '{}'); } catch (e) { /* payload rusak */ }
    if (p.status === 'dibatalkan') return;
    (per[d.sid] = per[d.sid] || []).push({ mulai: p.mulai || '', selesai: p.selesai || '', aktif: p.status === 'aktif' });
  });
  return (sid, tgl) => (per[sid] || []).some((t) => (t.mulai ? tgl >= t.mulai : t.aktif) && (t.selesai ? tgl <= t.selesai : t.aktif));
}

async function laporanMinggu(tl, minggu, key, h) {
  const r = rentang(minggu);
  const ids = tl.ids.map((x) => x.id), idx = {};
  ids.forEach((id, n) => { idx[id] = n; });
  let kelas = ids, lengkap = true;
  if (tl.ortu && tl.rb) {
    try { kelas = [...new Set(ids.concat(await anggotaKelas(tl.rb, key, h)))]; } catch (e) { lengkap = false; }
  }
  const dalam = new Set(kelas);
  /* minggu yang sudah diarsipkan dibaca dari Drive saja; Appwrite hanya dibaca untuk minggu yang belum punya arsip */
  const arsip = await arsipSelfieMinggu(minggu, h);
  const docs = arsip ? arsip.filter((d) => d.jenis === 'absenkelas' && dalam.has(d.sid) && String(d.tanggal || '').slice(0, 10) >= r[0] && String(d.tanggal || '').slice(0, 10) <= r[1])
    : await daftarCatatan(kelas, r[0], r[1], key, h);
  const selfie = docs.map((d) => {
    let p = {}; try { p = JSON.parse(d.payload || '{}'); } catch (e) { /* payload rusak */ }
    return { i: d.$id, sid: d.sid, tanggal: String(d.tanggal || '').slice(0, 10), tipe: p.tipe, jam: p.jam || '', telat: !!p.telat, lokasi: p.lokasi, foto: !!(p.foto || p.fotoAda), cat: String(p.cat || '') };
  });
  /* gagal membaca isian guru: laporan tetap keluar, tetapi ditandai belum lengkap */
  let guru = [];
  try { guru = (await isianGuru(r[0], r[1], key, h)).filter((x) => dalam.has(x.sid)); } catch (e) { lengkap = false; }
  const recs = denganAbsensi(selfie, guru);
  let libur; try { libur = await masaPkl(kelas, key, h); } catch (e) { libur = undefined; }
  const R = rekap(kelas, recs, libur);
  const tampil = recs.filter((x) => x.sid in idx && x.tipe in { masuk: 1, pulang: 1, izin: 1, sakit: 1, alpa: 1 });
  return {
    ok: true, rn: tl.rn, minggu, sampai: r[1], sumber: arsip ? 'drive' : 'appwrite', ortu: tl.ortu, hari: R.hari, exp: tl.exp, lengkap,
    hariKelas: [...new Set(recs.filter((x) => x.tipe === 'masuk' || x.manual).map((x) => x.tanggal))].sort(),
    /* [nomor siswa, tanggal] saat siswa sedang PKL tanpa catatan: hari itu tidak dihitung tanpa keterangan */
    libur: libur ? ids.flatMap((id, n) => [...new Set(recs.filter((x) => x.tipe === 'masuk' || x.manual).map((x) => x.tanggal))].filter((t) => libur(id, t)).map((t) => [n, t])) : [],
    siswa: tl.ids.map((x) => ({ n: x.nama, ...R.per[x.id] })),
    rec: tampil.sort((a, b) => String(a.tanggal).localeCompare(String(b.tanggal)) || String(a.jam || '').localeCompare(String(b.jam || '')))
      .map((x) => {
        /* isian guru tidak punya foto atau jam; catatan guru tidak dikirim */
        const o = { i: x.i || '', s: idx[x.sid], tgl: x.tanggal, jam: x.jam || '', tipe: x.tipe, tl: x.telat ? 1 : 0, lok: x.lokasi === 'tidak' ? 'tidak' : '', f: x.foto ? 1 : 0 };
        if (x.manual) o.g = 1;
        if (tl.ortu && x.cat) o.cat = x.cat.slice(0, 300); // keterangan izin/sakit hanya untuk link per siswa
        return o;
      })
  };
}

export async function laporanFoto(body, key, h) {
  const { aw, accessToken, gfetch, Fail } = h;
  const tl = await bacaTautan(body.t, key, h);
  const docId = String(body.docId || '');
  if (!DOC_RE.test(docId)) throw new Fail('Permintaan tidak valid.', 400);
  let d;
  try { d = await aw(DB() + 'pkl_catat/documents/' + encodeURIComponent(docId), { 'X-Appwrite-Key': key || '' }); }
  catch (e) {
    if (kode(e) !== 404) throw e;
    /* sudah dihapus dari Appwrite: cari di arsip minggunya (tgl dikirim halaman laporan; hanya dipakai untuk memilih berkas arsip) */
    const senin = seninDari(String(body.tgl || '')), L = senin && rentang(senin) ? await arsipSelfieMinggu(senin, h) : null;
    d = (L || []).find((x) => x.$id === docId);
    if (!d) throw new Fail('Foto tidak ditemukan.', 404);
  }
  if (d.jenis !== 'absenkelas' || !tl.ids.some((x) => x.id === d.sid)) throw new Fail('Foto tidak ditemukan.', 404);
  let f = '';
  try { f = String(JSON.parse(d.payload || '{}').foto || ''); } catch (e) { /* payload rusak */ }
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f)) return { ok: true, data: f };
  const m = /^drive:([A-Za-z0-9_-]+)$/.exec(f);
  if (!m || !ID_RE.test(m[1])) throw new Fail('Foto tidak ditemukan.', 404);
  const tok = await accessToken();
  const r = await gfetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(m[1]) + '?alt=media', {}, tok);
  if (!r.ok) throw new Fail('Foto tidak bisa diambil dari Drive (' + r.status + ').', r.status === 404 ? 404 : 502);
  const mime = (r.headers.get('content-type') || 'image/jpeg').split(';')[0];
  return { ok: true, data: 'data:' + (/^image\/(jpeg|png|webp)$/.test(mime) ? mime : 'image/jpeg') + ';base64,' + Buffer.from(await r.arrayBuffer()).toString('base64') };
}

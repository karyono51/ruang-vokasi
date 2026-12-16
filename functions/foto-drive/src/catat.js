import { izinPkl } from './izin-pkl.js';
/* Satu-satunya jalur siswa menulis pkl_catat (koleksi tanpa create("users")).
   Pemilik (sid, oleh, nama, sekolah) diambil dari akun pemanggil, bukan dari kiriman. */
const KODE = { masuk: 'm', pulang: 'p', izin: 'i', sakit: 's' };
const AWALAN = { absen: 'p_', absenkelas: 'k_' };
const JENIS = ['absen', 'absenkelas', 'jurnal', 'refleksi'];
const HARI = 86400000;

/* Aturan PKL di server (cadangan bagi pemeriksaan di aplikasi, supaya tidak bisa dilewati lewat peramban):
   absen hanya untuk siswa yang sudah ditempatkan dan sejak tanggal Mulai PKL; jurnal BARU hanya bila ada absen masuk pada tanggal itu.
   Bila datanya tidak terbaca (galat jaringan atau koleksi), pemeriksaan dilewati: aplikasi sudah memeriksa, dan siswa tidak boleh terkunci karena server. */
const urut = (m, a, v) => ({ method: m, attribute: a, values: v });
const daftar = async (h, db, auth, koleksi, qs) => {
  const q = new URLSearchParams();
  qs.forEach((x) => q.append('queries[]', JSON.stringify(x)));
  return ((await h.aw(db + koleksi + '/documents?' + q, auth)).documents || []).map((d) => { let p = {}; try { p = JSON.parse(d.payload || '{}'); } catch (e) { /* payload rusak */ } return { d, p }; });
};
async function penempatan(h, db, auth, sid) {
  const L = (await daftar(h, db, auth, 'pkl_tugas', [urut('equal', 'jenis', ['tugas']), urut('equal', 'sid', [sid]), urut('limit', null, [20])]))
    .map((x) => x.p).filter((t) => t.status !== 'dibatalkan');
  return L.filter((t) => t.status !== 'selesai')[0] || L[0] || null;
}
async function adaMasuk(h, db, auth, sid, tanggal, hariIni) {
  const hariDari = async (tgl) => (await daftar(h, db, auth, 'pkl_catat', [urut('equal', 'jenis', ['absen']), urut('equal', 'sid', [sid]), urut('equal', 'tanggal', [tgl]), urut('limit', null, [25])]))
    .map((x) => x.p).filter((p) => !p.uji);
  const A = await hariDari(tanggal);
  if (A.some((p) => p.tipe === 'masuk')) return true;
  if (tanggal !== hariIni) return false;
  const kemarin = new Date(Date.parse(tanggal) - HARI).toISOString().slice(0, 10), K = await hariDari(kemarin);   /* lewat tengah malam: masuk kemarin yang belum pulang */
  return K.some((p) => p.tipe === 'masuk') && !K.some((p) => p.tipe === 'pulang');
}

export async function catat(callerId, body, key, h) {
  const { Fail } = h, auth = { 'X-Appwrite-Key': key || '' };
  const db = '/databases/' + encodeURIComponent(process.env.DB_ID || 'tbsm') + '/collections/';
  if (!callerId) throw new Fail('Silakan masuk dulu.', 401);
  const id = String(body.id || '');
  if (!/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,35}$/.test(id)) throw new Fail('ID tidak valid.', 400);

  const email = String((await h.aw('/users/' + encodeURIComponent(callerId), auth)).email || '').toLowerCase();
  const q = new URLSearchParams();
  [{ method: 'equal', attribute: 'email', values: [email] }, { method: 'limit', values: [1] }].forEach((x) => q.append('queries[]', JSON.stringify(x)));
  const akun = email && ((await h.aw(db + 'akun/documents?' + q, auth)).documents || [])[0];
  if (!akun || akun.aktif === false) throw new Fail('Akun tidak ditemukan.', 403);

  let lama = null;
  try { lama = await h.aw(db + 'pkl_catat/documents/' + encodeURIComponent(id), auth); }
  catch (e) { if (!/\(404\)/.test(e.message)) throw e; }
  if (lama && lama.sid !== akun.$id) throw new Fail('Catatan ini bukan milik Anda.', 403);

  if (body.hapus) {
    if (lama && lama.jenis !== 'jurnal') throw new Fail('Hanya jurnal yang boleh dihapus siswa.', 403);
    if (lama) await h.kirim('DELETE', db + 'pkl_catat/documents/' + encodeURIComponent(id), auth);
    return { ok: true };
  }

  const d = body.data || {}, jenis = String(d.jenis || ''), tanggal = String(d.tanggal || '');
  if (!JENIS.includes(jenis) || !/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) throw new Fail('Data tidak valid.', 400);
  /* HP dipakai bergantian: antrean akun lain tidak boleh berpindah ke pemanggil */
  if (d.sid && d.sid !== akun.$id) throw new Fail('Catatan ini milik akun lain. Kirim lewat akun pemiliknya.', 403);
  let p;
  try { p = JSON.parse(d.payload || '{}'); } catch (e) { throw new Fail('Data tidak valid.', 400); }
  const hariIni = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10); /* WIB */
  if (tanggal > hariIni) throw new Fail('Tanggal belum tiba. Periksa jam HP.', 400);

  if (AWALAN[jenis]) {
    if (lama) throw new Fail('Sudah tercatat.', 409);
    if (!KODE[p.tipe] || id !== AWALAN[jenis] + tanggal.replace(/-/g, '') + KODE[p.tipe] + akun.$id) throw new Fail('ID absen tidak cocok.', 400);
    if (Date.parse(hariIni) - Date.parse(tanggal) > 14 * HARI) throw new Fail('Absen lebih dari 14 hari. Minta guru mencatatnya.', 400);
  }
  if (lama && lama.jenis !== jenis) throw new Fail('Jenis catatan tidak cocok.', 400);

  if (jenis === 'absen') {
    let tg;
    try { tg = await penempatan(h, db, auth, akun.$id); } catch (e) { tg = undefined; }
    if (tg === null) throw new Fail('Anda belum ditempatkan di tempat PKL.', 400);
    if (tg && tg.mulai && tanggal < tg.mulai) throw new Fail('Absen PKL dibuka mulai ' + tg.mulai + '.', 400);
    if (tg && tg.selesai && tanggal > tg.selesai) throw new Fail('PKL sudah selesai. Gunakan absen harian kelas.', 400);
  }
  /* selama PKL berjalan (penempatan aktif, tanggal di antara Mulai dan Selesai) absen lewat Selfie PKL, bukan absen harian kelas.
     Berdasarkan tanggal absen, jadi antrean offline yang dibuat sebelum PKL dimulai tetap diterima. */
  if (jenis === 'absenkelas') {
    let tg;
    try { tg = await penempatan(h, db, auth, akun.$id); } catch (e) { tg = undefined; }
    if (tg && tg.status === 'aktif' && (!tg.mulai || tanggal >= tg.mulai) && (!tg.selesai || tanggal <= tg.selesai)) throw new Fail('Selama PKL, absen lewat Selfie PKL.', 400);
  }
  if (jenis === 'jurnal' && !lama) {
    let ada = true;
    try { ada = await adaMasuk(h, db, auth, akun.$id, tanggal, hariIni); } catch (e) { ada = true; }
    if (!ada) throw new Fail('Tulis jurnal dibuka setelah absen masuk pada tanggal itu.', 400);
  }

  /* selfie/foto harus berkas yang diunggah pemanggil sendiri (appProperties.uid dicatat saat unggah); foto orang lain atau berkas soal/surat ditolak */
  if (typeof p.foto === 'string' && p.foto.startsWith('drive:')) {
    const fid = p.foto.slice(6);
    if (!/^[A-Za-z0-9_-]{10,100}$/.test(fid)) throw new Fail('Foto tidak valid.', 400);
    if (!(lama && (() => { try { return JSON.parse(lama.payload || '{}').foto === p.foto; } catch (e) { return false; } })())) {
      const r = await h.gfetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(fid) + '?fields=appProperties,trashed', {}, await h.accessToken());
      if (r.status === 404) throw new Fail('Foto tidak ditemukan di Drive. Ambil ulang fotonya.', 400);
      if (!r.ok) throw new Fail('Foto tidak bisa diperiksa (' + r.status + ').', 502);
      const m = await r.json().catch(() => ({})), ap = m.appProperties || {};
      if (m.trashed || ap.uid !== callerId || ap.kind) throw new Fail('Foto ini bukan unggahan akun Anda.', 403);
    }
  }
  /* isian milik guru tidak boleh datang dari siswa */
  delete p.verif; delete p.diberi;
  if (jenis === 'jurnal') {
    delete p.cat;
    let s = {};
    try { s = JSON.parse((lama && lama.payload) || '{}'); } catch (e) { /* payload lama rusak */ }
    ['cat', 'verif', 'diberi'].forEach((k) => { if (s[k]) p[k] = s[k]; });
  }
  const nama = String(akun.nama || '').slice(0, 200), sekolah = String(akun.sekolah || d.sekolah || '').slice(0, 8);
  Object.assign(p, { id, sid: akun.$id, nama, tanggal });
  const data = { jenis, sekolah, nama, ts: Number(d.ts) || Date.now(), oleh: akun.$id, sid: akun.$id, tanggal, payload: JSON.stringify(p) };

  if (lama) await h.kirim('PATCH', db + 'pkl_catat/documents/' + encodeURIComponent(id), auth, { data });
  else {
    /* absen dan jurnal PKL: izin mengikuti guru pembimbing + hubin sekolah; jenis lain tetap izin sekolah */
    let pb = [];
    if (jenis === 'absen' || jenis === 'jurnal') { try { const tg = await penempatan(h, db, auth, akun.$id); if (tg && tg.guruId) pb = [tg.guruId]; } catch (e) { /* tanpa pembimbing: izin sekolah */ } }
    await h.kirim('POST', db + 'pkl_catat/documents', auth, { documentId: id, data, permissions: ['read("user:' + callerId + '")'].concat(izinPkl(sekolah, pb, jenis)) });
  }
  return { ok: true };
}

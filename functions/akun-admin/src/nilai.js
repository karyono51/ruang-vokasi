/* Aksi "nilaiSimpan": kiriman nilai (hasil) dan LKPD siswa ditulis server. Identitas diambil dari akun login, bukan dari kiriman.
   Catatan: angka skor masih dihitung di perangkat; di sini hanya dibatasi 0-100. */
const F = {
  hasil: ['ts', 'jobId', 'kelas', 'siswa', 'tipe', 'score', 'kompeten', 'catatan', 'detik', 'oleh', 'penilai', 'sid', 'payload'],
  lkpd: ['ts', 'moduleId', 'moduleTitle', 'kelas', 'siswa', 'sid', 'score', 'practice', 'theory', 'kompeten', 'payload', 'oleh']
};
const tolak = (res, error, status) => res.json({ ok: false, error }, status);

export async function nilaiSimpan({ res, body, callerId, caller, db, DB, Query }) {
  const col = body.col, id = String(body.id || '');
  if (!Object.hasOwn(F, col) || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,35}$/.test(id) || !body.data || typeof body.data !== 'object') return tolak(res, 'Data tidak valid.', 400);
  const mail = String(caller.email || '').trim().toLowerCase();
  if (!mail) return tolak(res, 'Akun login tidak punya email.', 400);
  const akun = (await db.listDocuments(DB, 'akun', [Query.equal('email', [mail]), Query.limit(1)])).documents[0];
  if (!akun || akun.aktif === false) return tolak(res, 'Akun tidak terdaftar atau nonaktif.', 403);
  const d = {};
  F[col].forEach((k) => { if (body.data[k] !== undefined) d[k] = body.data[k]; });
  for (const k of ['score', 'practice', 'theory']) {
    if (d[k] !== undefined && d[k] !== null && !(typeof d[k] === 'number' && d[k] >= 0 && d[k] <= 100)) return tolak(res, 'Nilai di luar 0 sampai 100.', 400);
  }
  d.sid = akun.$id; d.siswa = akun.nama; d.oleh = akun.username;
  if (col === 'hasil') {
    d.penilai = akun.nama;
    const ujianUkk = d.tipe === 'Penilaian' && /^UKK/i.test(String(d.jobId || ''));
    if (!ujianUkk && d.tipe !== 'Latihan' && d.tipe !== 'LKPD') return tolak(res, 'Jenis nilai tidak diizinkan.', 403);
  } else if (d.payload) {
    /* verifikasi guru tidak boleh datang dari siswa */
    try {
      const p = JSON.parse(d.payload);
      if (p && p.v2) { delete p.v2.verif; d.payload = JSON.stringify(p); }
    } catch (e) { return tolak(res, 'Isi LKPD tidak valid.', 400); }
  }
  /* tahap 5: staf sekolah yang sama boleh membaca dan memverifikasi */
  const sk = String(akun.sekolah || '').toUpperCase();
  const lbl = sk === 'MEDINA' ? 'medina' : sk === 'DF' ? 'darulfatwa' : '';
  const izin = ['read("user:' + callerId + '")'].concat(lbl ? ['read("label:' + lbl + '")', 'update("label:' + lbl + '")'] : []);
  try { await db.createDocument(DB, col, id, d, izin); }
  catch (e) {
    if (!e || e.code !== 409) throw e;
    /* kirim ulang: anggap berhasil hanya bila dokumen itu milik pemanggil */
    const lama = await db.getDocument(DB, col, id);
    if (lama.sid !== akun.$id) return tolak(res, 'ID sudah dipakai.', 400);
  }
  return res.json({ ok: true });
}

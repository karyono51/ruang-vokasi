/* Aksi "absenSimpan" (penguncian tahap 1): absen ditulis server ke koleksi absen_kelas setelah hak pemanggil diperiksa.
   Kehadiran: admin, wali rombel itu, atau Hubin untuk siswa yang sedang PKL. Praktik: admin dan guru.
   Identitas diambil dari akun login, bukan dari kiriman. */
const tolak = (res, error, status) => res.json({ ok: false, error }, status);
const isi = (d) => { try { return JSON.parse((d && d.payload) || '{}') || {}; } catch (e) { return {}; } };
/* sama dengan masaPkl di react/src/features/pkl/lanjut.ts */
const sedangPkl = (t, tgl) => t.status !== 'dibatalkan'
  && (t.mulai ? tgl >= t.mulai : t.status === 'aktif') && (t.selesai ? tgl <= t.selesai : t.status === 'aktif');

export async function absenSimpan({ res, body, callerId, caller, db, DB, Query }) {
  const id = String(body.id || ''), d = body.data || {}, p = isi(d), rows = p.rows;
  const sids = rows && typeof rows === 'object' ? Object.keys(rows) : [];
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,35}$/.test(id) || !/^\d{4}-\d{2}-\d{2}$/.test(d.tanggal || '') || !['hadir', 'praktik'].includes(d.kategori)
    || !sids.length || sids.length > 100 || sids.some((s) => !['H', 'S', 'I', 'A'].includes(rows[s] && rows[s].s)) || String(d.payload).length > 19000) return tolak(res, 'Data tidak valid.', 400);
  const mail = String(caller.email || '').trim().toLowerCase();
  const akun = mail && (await db.listDocuments(DB, 'akun', [Query.equal('email', [mail]), Query.limit(1)])).documents[0];
  if (!akun || akun.aktif === false) return tolak(res, 'Akun tidak terdaftar atau nonaktif.', 403);
  const peran = String(akun.peran || '').toLowerCase().split(/[,\s]+/);
  const admin = peran.includes('admin') && (caller.labels || []).includes('admin');

  let boleh = admin || (d.kategori === 'praktik' && peran.includes('guru'));
  if (!boleh && d.kategori === 'hadir' && peran.includes('guru')) {
    let k = null;
    try { k = await db.getDocument(DB, 'akademik', String(p.rb || '')); } catch (e) { if (!e || e.code !== 404) throw e; }
    const r = isi(k), anggota = r.anggota || [];
    boleh = !!k && k.jenis === 'kelas' && r.waliId === akun.$id && sids.every((s) => anggota.includes(s));
  }
  if (!boleh && d.kategori === 'hadir' && peran.includes('hubin')) {
    const t = (await db.listDocuments(DB, 'pkl_tugas', [Query.equal('jenis', ['tugas']), Query.equal('sid', sids), Query.limit(500)])).documents
      .map((x) => ({ ...isi(x), sid: x.sid }));
    boleh = sids.every((s) => t.some((x) => x.sid === s && sedangPkl(x, d.tanggal)));
  }
  if (!boleh) return tolak(res, 'Anda tidak berhak mengisi absen ini.', 403);

  const data = {
    ts: Number(d.ts) || Date.now(), tipe: 'absen', kategori: d.kategori, tanggal: d.tanggal, payload: String(d.payload),
    mapel: String(d.mapel || '').slice(0, 200), kelas: String(d.kelas || '-').slice(0, 8),
    guruId: akun.$id, pengamatId: akun.$id, guru: String(akun.nama).slice(0, 120), pengamat: String(akun.nama).slice(0, 120),
    skor: sids.filter((s) => rows[s].s === 'H').length
  };
  try { await db.createDocument(DB, 'absen_kelas', id, data, ['read("user:' + callerId + '")']); }
  catch (e) {
    if (!e || e.code !== 409) throw e;
    const lama = await db.getDocument(DB, 'absen_kelas', id);
    if (!admin && lama.pengamatId !== akun.$id) return tolak(res, 'Sesi ini milik pengisi lain.', 403);
    if (admin) { data.pengamatId = data.guruId = lama.pengamatId; data.pengamat = data.guru = lama.pengamat; }
    await db.updateDocument(DB, 'absen_kelas', id, data);
  }
  return res.json({ ok: true });
}

/* Aksi "absenHapus": admin boleh sesi mana pun, pengisi hanya sesinya sendiri. Sesi yang sudah tidak ada dianggap terhapus. */
export async function absenHapus({ res, body, caller, db, DB, Query }) {
  const id = String(body.id || '');
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,35}$/.test(id)) return tolak(res, 'Data tidak valid.', 400);
  const mail = String(caller.email || '').trim().toLowerCase();
  const akun = mail && (await db.listDocuments(DB, 'akun', [Query.equal('email', [mail]), Query.limit(1)])).documents[0];
  if (!akun || akun.aktif === false) return tolak(res, 'Akun tidak terdaftar atau nonaktif.', 403);
  const admin = String(akun.peran || '').toLowerCase().split(/[,\s]+/).includes('admin') && (caller.labels || []).includes('admin');
  let lama;
  try { lama = await db.getDocument(DB, 'absen_kelas', id); }
  catch (e) { if (e && e.code === 404 && e.type === 'document_not_found') return res.json({ ok: true }); throw e; }
  if (!admin && lama.pengamatId !== akun.$id) return tolak(res, 'Sesi ini milik pengisi lain.', 403);
  await db.deleteDocument(DB, 'absen_kelas', id);
  return res.json({ ok: true });
}

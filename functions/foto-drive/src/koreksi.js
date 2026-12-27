/* Koreksi absen = satu dokumen pkl_catat. Dibaca admin, pembimbing, hubin, dan siswa pemiliknya.
   Lewat server karena akun guru tidak boleh memasang izin untuk akun lain. */
import { izinPkl } from './izin-pkl.js';
export async function koreksi(callerId, body, key, h) {
  const { Fail } = h, auth = { 'X-Appwrite-Key': key || '' };
  const db = '/databases/' + encodeURIComponent(process.env.DB_ID || 'tbsm') + '/collections/';
  const q = (...x) => x.map((v) => 'queries[]=' + encodeURIComponent(JSON.stringify(v))).join('&');
  const akunEmail = (e) => h.aw(db + 'akun/documents?' + q({ method: 'equal', attribute: 'email', values: [e] }), auth).then((r) => (r.documents || [])[0]);
  const u = await h.aw('/users/' + encodeURIComponent(callerId), auth);
  const labels = u.labels || [], admin = labels.includes('admin');
  if (!admin && !labels.some((l) => l === 'guru' || /^hubin/.test(l))) throw new Fail('Hanya guru atau admin.', 403);
  const id = String(body.id || ''), d = body.data || {};
  let p;
  try { p = JSON.parse(d.payload || '{}'); } catch (e) { throw new Fail('Data tidak valid.', 400); }
  const sid = String(p.sid || d.sid || ''), tanggal = String(p.tanggal || d.tanggal || '');
  if (!/^kr_[A-Za-z0-9_.-]{1,33}$/.test(id) || !/^[A-Za-z0-9_.-]{1,36}$/.test(sid) || !/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) throw new Fail('Data tidak valid.', 400);
  const siswa = await h.aw(db + 'akun/documents/' + encodeURIComponent(sid), auth);
  const saya = await akunEmail(String(u.email || '').toLowerCase());
  const sek = String((saya && saya.sekolah) || '').toUpperCase();
  if (['DF', 'MEDINA'].includes(sek) && sek !== String(siswa.sekolah || '').toUpperCase()) throw new Fail('Siswa sekolah lain.', 403);
  const pengguna = ((await h.aw('/users?' + q({ method: 'equal', attribute: 'email', values: [String(siswa.email || '').toLowerCase()] }), auth)).users || [])[0];
  const data = { jenis: 'koreksi', sekolah: String(siswa.sekolah || d.sekolah || '').slice(0, 8), nama: String(siswa.nama || '').slice(0, 200), ts: Number(d.ts) || Date.now(), oleh: String(saya ? saya.$id : callerId).slice(0, 64), sid, tanggal, payload: JSON.stringify(p) };
  /* Koleksi pkl_catat terkunci: guru hanya membaca lewat izin dokumen. Beri pembimbing siswa ini dan hubin sekolahnya
     (belum ada pembimbing: staf sekolah). Admin lewat izin koleksi; siswa membaca miliknya. */
  const tugas = (await h.aw(db + 'pkl_tugas/documents?' + q({ method: 'equal', attribute: 'sid', values: [sid] }, { method: 'limit', values: [50] }), auth)).documents || [];
  const guruIds = tugas.filter((t) => t.jenis === 'tugas').map((t) => { try { const x = JSON.parse(t.payload || '{}'); return x.status === 'dibatalkan' ? '' : x.guruId; } catch (e) { return ''; } }).filter(Boolean);
  /* hak tulis: admin, hubin sekolah siswa, atau pembimbingnya; belum ada pembimbing: guru sekolah yang sama (sama dengan pkl-nilai) */
  if (!admin) {
    const s = data.sekolah.toUpperCase(), hubin = labels.includes('hubin' + (s === 'DF' ? 'darulfatwa' : s === 'MEDINA' ? 'medina' : ''));
    const boleh = hubin || (guruIds.length ? !!saya && guruIds.includes(saya.$id) : !!sek && sek === s);
    if (!boleh) throw new Fail('Hanya guru pembimbing, Hubin, atau admin.', 403);
  }
  /* ID yang sudah dipakai siswa lain tidak boleh ditimpa */
  let lama = null;
  try { lama = await h.aw(db + 'pkl_catat/documents/' + encodeURIComponent(id), auth); }
  catch (e) { if (!/\(404\)/.test(e.message)) throw e; }
  if (lama && (lama.jenis !== 'koreksi' || lama.sid !== sid)) throw new Fail('Catatan tidak cocok.', 400);
  const permissions = izinPkl(data.sekolah, guruIds).concat(pengguna ? ['read("user:' + pengguna.$id + '")'] : []);
  try { await h.kirim('POST', db + 'pkl_catat/documents', auth, { documentId: id, data, permissions }); }
  catch (e) {
    if (!/409|already exists/i.test(e.message)) throw e;
    await h.kirim('PATCH', db + 'pkl_catat/documents/' + id, auth, { data, permissions });
  }
  return { ok: true };
}

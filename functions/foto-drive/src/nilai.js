/* Nilai, kunjungan, dan kelengkapan PKL (koleksi pkl_nilai) ditulis server supaya izinnya langsung per guru pembimbing + hubin,
   sama dengan tools/izin-sekolah.mjs --pkl-bimbing. Guru hanya boleh menulis yang menjadi haknya. */
import { izinPkl } from './izin-pkl.js';

const JENIS = ['nilai', 'kunjungan', 'cek'];
const urai = (d) => { try { return JSON.parse(d.payload || '{}'); } catch (e) { return {}; } };
const kode = (v) => { const s = String(v || '').toUpperCase(); return s === 'DF' || /DARUL|FATWA/.test(s) ? 'DF' : /MEDINA|YAPINU/.test(s) ? 'MEDINA' : ''; };

export async function nilaiPkl(callerId, body, key, h) {
  const { Fail } = h, auth = { 'X-Appwrite-Key': key || '' };
  const db = '/databases/' + encodeURIComponent(process.env.DB_ID || 'tbsm') + '/collections/';
  const q = (...x) => x.map((v) => 'queries[]=' + encodeURIComponent(JSON.stringify(v))).join('&');
  if (!callerId) throw new Fail('Silakan masuk dulu.', 401);
  const u = await h.aw('/users/' + encodeURIComponent(callerId), auth), labels = u.labels || [];
  const admin = labels.includes('admin');
  if (!admin && !labels.some((l) => l === 'guru' || /^hubin/.test(l))) throw new Fail('Hanya guru atau admin.', 403);

  const id = String(body.id || ''), d = body.data || {}, jenis = String(d.jenis || '');
  let p;
  try { p = JSON.parse(d.payload || '{}'); } catch (e) { throw new Fail('Data tidak valid.', 400); }
  const sid = String(p.sid || d.sid || '');
  if (!/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,35}$/.test(id) || !JENIS.includes(jenis) || (jenis !== 'kunjungan' && !/^[A-Za-z0-9_.-]{1,36}$/.test(sid))) throw new Fail('Data tidak valid.', 400);

  const email = String(u.email || '').toLowerCase();
  const saya = email && ((await h.aw(db + 'akun/documents?' + q({ method: 'equal', attribute: 'email', values: [email] }), auth)).documents || [])[0];
  if (!saya && !admin) throw new Fail('Akun tidak ditemukan.', 403);

  let lama = null;
  try { lama = await h.aw(db + 'pkl_nilai/documents/' + encodeURIComponent(id), auth); }
  catch (e) { if (!/\(404\)/.test(e.message)) throw e; }
  if (lama && (lama.jenis !== jenis || (jenis !== 'kunjungan' && lama.sid !== sid))) throw new Fail('Catatan tidak cocok.', 400);

  let sekolah = String(d.sekolah || (lama && lama.sekolah) || '');
  if (jenis !== 'kunjungan') {
    const siswa = await h.aw(db + 'akun/documents/' + encodeURIComponent(sid), auth);
    sekolah = String(siswa.sekolah || sekolah);
  }
  const sekSaya = kode(saya && saya.sekolah);
  if (sekSaya && kode(sekolah) && sekSaya !== kode(sekolah)) throw new Fail('Data sekolah lain.', 403);

  /* semua penempatan yang tidak dibatalkan; tempatId ada di payload, jadi disaring di sini */
  const tugas = [];
  for (let after = ''; ;) {
    const x = [{ method: 'equal', attribute: 'jenis', values: ['tugas'] }, { method: 'limit', values: [100] }];
    if (after) x.push({ method: 'cursorAfter', values: [after] });
    const r = (await h.aw(db + 'pkl_tugas/documents?' + q(...x), auth)).documents || [];
    tugas.push(...r.map((t) => ({ sid: t.sid, ...urai(t) })));
    if (r.length < 100) break;
    after = r[r.length - 1].$id;
  }
  const aktif = tugas.filter((t) => t.status !== 'dibatalkan' && t.guruId);
  const guruIds = [...new Set(jenis === 'kunjungan'
    ? [p.guruId, ...aktif.filter((t) => t.tempatId === p.tempatId).map((t) => t.guruId)].filter(Boolean)
    : aktif.filter((t) => t.sid === sid).map((t) => t.guruId))];
  const izin = izinPkl(sekolah, guruIds, 'absen');

  if (!admin) {
    const hubin = labels.some((l) => l === 'hubin' + (kode(sekolah) === 'DF' ? 'darulfatwa' : kode(sekolah) === 'MEDINA' ? 'medina' : ''));
    const boleh = hubin || (lama
      ? (lama.$permissions || []).some((x) => x === 'update("user:' + callerId + '")' || labels.some((l) => x === 'update("label:' + l + '")'))
      : guruIds.length ? guruIds.includes(saya.$id) : !!sekSaya && sekSaya === kode(sekolah));
    if (!boleh) throw new Fail('Hanya guru pembimbing, Hubin, atau admin.', 403);
  }

  const data = { jenis, sekolah: sekolah.slice(0, 8), nama: String(d.nama || '').slice(0, 200), ts: Number(d.ts) || Date.now(), oleh: String(saya ? saya.$id : callerId).slice(0, 64), sid, tanggal: String(d.tanggal || '').slice(0, 10), payload: JSON.stringify(p) };
  /* izin per akun yang sudah ada dipertahankan (pembuat); izin label disetel ulang menurut pembimbing sekarang */
  const tetap = lama ? (lama.$permissions || []).filter((x) => !/label:(medina|darulfatwa|hubinmedina|hubindarulfatwa|pb[A-Za-z0-9]+)"/.test(x))
    : ['read', 'update', 'delete'].map((x) => x + '("user:' + callerId + '")');
  const permissions = [...new Set(tetap.concat(izin))];
  if (lama) await h.kirim('PATCH', db + 'pkl_nilai/documents/' + encodeURIComponent(id), auth, { data, permissions });
  else await h.kirim('POST', db + 'pkl_nilai/documents', auth, { documentId: id, data, permissions });
  return { ok: true };
}

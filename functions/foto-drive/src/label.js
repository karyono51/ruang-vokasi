/* Pasang label pembimbing "pb<ID akun>" saat penempatan PKL disimpan. Tanpa label ini guru tidak bisa membaca data siswanya.
   Hanya MENAMBAH label milik guru itu sendiri (dicocokkan lewat daftar akun); label lain tidak disentuh. Perlu scope users.write.
   Melepas label tetap lewat tools/label-sekolah.mjs. */
import { labelPembimbing } from './izin-pkl.js';

export async function labelBimbing(callerId, body, key, h) {
  const { Fail } = h, auth = { 'X-Appwrite-Key': key || '' };
  const db = '/databases/' + encodeURIComponent(process.env.DB_ID || 'tbsm') + '/collections/';
  const u = await h.aw('/users/' + encodeURIComponent(callerId), auth);
  if (!(u.labels || []).some((l) => l === 'admin' || l === 'guru' || /^hubin/.test(l))) throw new Fail('Hanya guru atau admin.', 403);
  const ids = [...new Set((Array.isArray(body.guruIds) ? body.guruIds : []).map(String))];
  if (!ids.length || ids.length > 20 || !ids.every((x) => /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,35}$/.test(x))) throw new Fail('Data tidak valid.', 400);
  let dipasang = 0;
  for (const id of ids) {
    let a;
    try { a = await h.aw(db + 'akun/documents/' + encodeURIComponent(id), auth); }
    catch (e) { if (/\(404\)/.test(e.message)) continue; throw e; }
    const email = String(a.email || '').trim().toLowerCase(), label = labelPembimbing(id);
    if (!email || !label || !String(a.peran || '').toLowerCase().split(/[,\s]+/).includes('guru')) continue;
    const q = 'queries[]=' + encodeURIComponent(JSON.stringify({ method: 'equal', attribute: 'email', values: [email] }));
    const login = ((await h.aw('/users?' + q, auth)).users || [])[0];
    if (!login || (login.labels || []).includes(label)) continue;
    await h.kirim('PUT', '/users/' + encodeURIComponent(login.$id) + '/labels', auth, { labels: (login.labels || []).concat(label) });
    dipasang++;
  }
  return { ok: true, dipasang };
}

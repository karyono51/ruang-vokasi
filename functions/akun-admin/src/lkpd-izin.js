/* Aksi lkpdIzin (admin): tulis ulang izin dokumen lkpd_modules sesuai pemilik.
   Draf: hanya pemilik (admin lewat izin koleksi). Terbit atau bawaan: semua pengguna login boleh membaca.
   Lembar UKK dan observasi tidak disentuh. Diproses per 25 dokumen agar tidak melewati batas waktu fungsi. */
export async function lkpdIzin({ db, users, Query, DB }, body) {
  const q = [Query.limit(25)];
  if (Array.isArray(body.ids)) q.push(Query.equal('$id', body.ids.slice(0, 25).map(String)));
  else if (body.lanjut) q.push(Query.cursorAfter(String(body.lanjut)));
  const docs = (await db.listDocuments(DB, 'lkpd_modules', q)).documents;
  const bawaan = new Set(Array.isArray(body.bawaan) ? body.bawaan : []);
  const cache = new Map();
  const idLogin = async (pemilik) => {
    if (!cache.has(pemilik)) {
      let id = '';
      let a = (await db.listDocuments(DB, 'akun', [Query.equal('$id', [pemilik]), Query.limit(1)])).documents[0];
      if (!a) a = (await db.listDocuments(DB, 'akun', [Query.equal('username', [pemilik]), Query.limit(1)])).documents[0];
      const email = String((a && a.email) || '').trim().toLowerCase();
      if (email) { const u = (await users.list([Query.equal('email', [email]), Query.limit(1)])).users[0]; if (u) id = u.$id; }
      cache.set(pemilik, id);
    }
    return cache.get(pemilik);
  };
  let diubah = 0; const tanpaPemilik = [];
  for (const d of docs) {
    let p = {};
    try { p = JSON.parse(d.payload || '{}'); } catch (e) { p = {}; }
    if (p.jenis === 'ukk' || p.jenis === 'obsukk') continue;
    const izin = [];
    const milikBawaan = bawaan.has(d.$id);
    if (!milikBawaan) {
      const pemilik = String(p.pemilik || d.updatedBy || '');
      const id = pemilik ? await idLogin(pemilik) : '';
      if (id) for (const aksi of ['read', 'update', 'delete']) izin.push(`${aksi}("user:${id}")`);
      else tanpaPemilik.push(d.$id);
    }
    if (milikBawaan || (d.status === 'published' && d.active !== false)) izin.push('read("users")');
    await db.updateDocument(DB, 'lkpd_modules', d.$id, undefined, izin);
    diubah++;
  }
  return { ok: true, diubah, tanpaPemilik, lanjut: !Array.isArray(body.ids) && docs.length === 25 ? docs[docs.length - 1].$id : '' };
}

/* Kontrak aksi foto-drive (jalur berhasil dan ditolak): label-pembimbing, koreksi, peta, get, hapus-dok-arsip. Appwrite, Drive, Google tiruan. */
import assert from 'node:assert';
import fn from '../functions/foto-drive/src/main.js';

Object.assign(process.env, { APPWRITE_ENDPOINT: 'https://aw.uji/v1', GOOGLE_CLIENT_ID: 'a', GOOGLE_CLIENT_SECRET: 'b', GOOGLE_REFRESH_TOKEN: 'c', DRIVE_FOLDER_ID: 'folder' });
const FILE = 'berkas1234567890';
const users = {
  adm: { email: 'adm@x.id', labels: ['admin'] }, g1: { email: 'g1@x.id', labels: ['guru', 'darulfatwa'] },
  s1: { email: 's1@x.id', labels: [] }, s2: { email: 's2@x.id', labels: [] },
};
const akun = { ag1: { email: 'g1@x.id', peran: 'guru', sekolah: 'DF' }, as1: { email: 's1@x.id', peran: 'siswa', sekolah: 'DF', nama: 'Satu' } };
let tulis = [], lkpd = [];
const jawab = (j, status = 200) => new Response(JSON.stringify(j), { status, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  const method = o.method || 'GET';
  if (url.includes('oauth2.googleapis.com')) return jawab({ access_token: 't', expires_in: 3600 });
  if (url.includes('alt=media')) return new Response('foto', { headers: { 'content-type': 'image/png' } });
  if (url.includes('googleapis.com/drive')) return jawab({ files: [] });
  const u = new URL(url), p = u.pathname.replace('/v1', '');
  const nilai = () => JSON.parse(u.searchParams.getAll('queries[]')[0]).values[0];
  if (method !== 'GET') { tulis.push({ method, p, body: o.body ? JSON.parse(o.body) : null }); return jawab({}); }
  if (p === '/users') return jawab({ users: Object.entries(users).filter(([, x]) => x.email === nilai()).map(([$id, x]) => ({ $id, ...x })) });
  if (p.startsWith('/users/')) return jawab({ $id: p.slice(7), ...users[p.slice(7)] });
  const [, col, id] = /\/collections\/([a-z_]+)\/documents(?:\/(.+))?$/.exec(p);
  if (col === 'akun' && id) return akun[id] ? jawab({ $id: id, ...akun[id] }) : jawab({}, 404);
  if (col === 'akun') return jawab({ documents: Object.entries(akun).filter(([, x]) => x.email === nilai()).map(([$id, x]) => ({ $id, ...x })) });
  if (col === 'lkpd_bukti') return jawab({ documents: lkpd });
  if (col === 'pkl_tugas') return jawab({ documents: [{ $id: 't1', jenis: 'tugas', payload: JSON.stringify({ guruId: 'ag1' }) }] });
  return jawab({}, 404);
};
const panggil = async (uid, body) => {
  tulis = []; let out;
  await fn({ req: { headers: { 'x-appwrite-user-id': uid, 'x-appwrite-key': 'k' }, bodyJson: body }, res: { json: (o, c) => { out = { o, c: c || 200 }; } }, error: () => {} });
  return out;
};
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

/* label-pembimbing */
const L = (ids) => ({ action: 'label-pembimbing', guruIds: ids });
let r = await panggil('adm', L(['ag1']));
ok(r.o.dipasang === 1 && tulis[0].method === 'PUT' && tulis[0].p === '/users/g1/labels' && tulis[0].body.labels.join() === 'guru,darulfatwa,pbag1', 'label dipasang, label lama tetap');
users.g1.labels.push('pbag1');
r = await panggil('adm', L(['ag1'])); ok(r.o.dipasang === 0 && !tulis.length, 'sudah berlabel: tidak menulis');
r = await panggil('adm', L(['as1', 'tidakada'])); ok(r.o.dipasang === 0 && !tulis.length, 'bukan guru / tidak ada: dilewati');
r = await panggil('s1', L(['ag1'])); ok(r.c === 403 && !tulis.length, 'siswa ditolak');
r = await panggil('adm', L([])); ok(r.c === 400, 'tanpa ID ditolak');

/* koreksi */
const K = { action: 'koreksi', id: 'kr_1', data: { ts: 1, payload: JSON.stringify({ sid: 'as1', tanggal: '2026-12-23', tipe: 'izin' }) } };
r = await panggil('g1', K);
const izin = tulis[0]?.body.permissions || [];
ok(r.c === 200 && izin.includes('read("label:pbag1")') && izin.includes('read("user:s1")'), 'koreksi: pembimbing dan siswa pemilik membaca');
r = await panggil('s1', K); ok(r.c === 403 && !tulis.length, 'koreksi: siswa ditolak');
akun.as1.sekolah = 'MEDINA'; r = await panggil('g1', K); ok(r.c === 403 && !tulis.length, 'koreksi: sekolah lain ditolak'); akun.as1.sekolah = 'DF';
users.g2 = { email: 'g2@x.id', labels: ['guru', 'darulfatwa'] }; akun.ag2 = { email: 'g2@x.id', peran: 'guru', sekolah: 'DF' };
r = await panggil('g2', K); ok(r.c === 403 && !tulis.length, 'koreksi: guru bukan pembimbing ditolak');
users.g2.labels.push('hubindarulfatwa'); r = await panggil('g2', K); ok(r.c === 200, 'koreksi: hubin sekolah boleh');

/* peta */
const P = { action: 'peta', url: 'https://contoh.com/x' };
r = await panggil('s1', P); ok(r.c === 403, 'peta: siswa ditolak');
r = await panggil('g1', P); ok(r.c === 400, 'peta: alamat bukan Google ditolak');
const asli = globalThis.fetch;
globalThis.fetch = async (url, o) => String(url).includes('maps.app.goo.gl') ? new Response(null, { status: 302, headers: { location: 'https://www.google.com/maps/@-6.9,107.6' } }) : asli(url, o);
r = await panggil('g1', { action: 'peta', url: 'https://maps.app.goo.gl/abc' }); ok(r.o.lat === -6.9 && r.o.lng === 107.6, 'peta: koordinat terbaca');
globalThis.fetch = asli;

/* get (tanpa JWT: hak diperiksa fungsi) */
const G = { action: 'get', lkpdId: 'l1', fileId: FILE };
lkpd = [{ data: 'drive:' + FILE, $permissions: ['read("user:s1")'] }];
r = await panggil('s1', G); ok(r.c === 200 && r.o.data.startsWith('data:image/png;base64,'), 'get: pemilik membaca');
r = await panggil('g1', G); ok(r.c === 200, 'get: guru membaca');
r = await panggil('s2', G); ok(r.c === 403, 'get: siswa lain ditolak');
lkpd = []; r = await panggil('g1', G); ok(r.c === 404, 'get: berkas tanpa dokumen ditolak');

/* hapus-dok-arsip */
const H = { action: 'hapus-dok-arsip', id: 'a1', tanggal: '2026-12-23' };
r = await panggil('g1', H); ok(r.c === 403 && !tulis.length, 'hapus-dok-arsip: guru ditolak');
r = await panggil('adm', { ...H, tanggal: 'x' }); ok(r.c === 400 && !tulis.length, 'hapus-dok-arsip: tanggal rusak ditolak');

/* hapus-dok-arsip berhasil: catatan hidup terhapus lalu dibuktikan hilang */
akun.aadm = { email: 'adm@x.id', peran: 'admin', sekolah: 'ALL' };
let hidup = true;
const dasar = globalThis.fetch;
globalThis.fetch = async (url, o = {}) => {
  if (String(url).includes('/pkl_catat/documents/a1')) {
    if (o.method === 'DELETE') { hidup = false; return jawab({}); }
    return hidup ? jawab({ $id: 'a1', jenis: 'absen', sid: 'as1', sekolah: 'DF', payload: '{}' }) : jawab({}, 404);
  }
  return dasar(url, o);
};
r = await panggil('adm', { ...H, sekolah: 'DF' }); ok(r.c === 200 && r.o.id === 'a1' && !hidup, 'hapus-dok-arsip: admin berhasil ' + JSON.stringify(r.o));
globalThis.fetch = dasar;

/* hapus-dok-arsip selfie: hilang dari Appwrite dan arsip Drive, fotonya ikut dihapus kecuali dipakai catatan lain */
{
  let berkas = { dokumen: [{ $id: 'k1', jenis: 'absenkelas', sid: 'as1', sekolah: 'DF', payload: '{"foto":"drive:foto1234567890"}' }, { $id: 'k2', jenis: 'absenkelas', sid: 'as1', sekolah: 'DF', payload: '{}' }] };
  let ada = true, hapusFoto = false, pemakai = [];
  globalThis.fetch = async (url, o = {}) => {
    const u = String(url);
    if (u.includes('/pkl_catat/documents/k1')) {
      if (o.method === 'DELETE') { ada = false; return jawab({}); }
      return ada ? jawab(berkas.dokumen[0]) : jawab({}, 404);
    }
    if (u.includes('www.googleapis.com/drive/v3/files?q=')) return jawab({ files: [{ id: 'arsipselfie', name: 'arsip-absen_selfie_2026-12-21_DF_x.json' }] });
    if (u.includes('/upload/drive/v3/files/arsipselfie')) { berkas = JSON.parse(o.body); return jawab({}); }
    if (u.includes('/drive/v3/files/arsipselfie?alt=media')) return jawab(berkas);
    if (u.includes('/pkl_catat/documents?')) return jawab({ documents: pemakai });
    if (u.includes('foto1234567890')) {
      if (o.method === 'DELETE') { hapusFoto = true; return jawab({}); }
      return jawab({ mimeType: 'image/jpeg', parents: ['folder'], appProperties: { uid: 's1' } });
    }
    return dasar(url, o);
  };
  r = await panggil('adm', { ...H, id: 'k1', jenis: 'selfie', sekolah: 'DF' });
  ok(r.c === 200 && r.o.jenis === 'selfie' && !ada && berkas.dokumen.map((d) => d.$id).join() === 'k2' && hapusFoto, 'hapus-dok-arsip selfie beserta foto ' + JSON.stringify(r.o));
  /* salinan ganda menunjuk foto yang sama: fotonya dipertahankan */
  berkas = { dokumen: [] }; ada = true; hapusFoto = false;
  pemakai = [{ $id: 'k9', payload: '{"foto":"drive:foto1234567890"}' }];
  const dulu = globalThis.fetch;
  globalThis.fetch = async (url, o = {}) => (String(url).includes('/pkl_catat/documents/k1') && o.method !== 'DELETE' && ada
    ? jawab({ $id: 'k1', jenis: 'absenkelas', sid: 'as1', sekolah: 'DF', payload: '{"foto":"drive:foto1234567890"}' }) : dulu(url, o));
  r = await panggil('adm', { ...H, id: 'k1', jenis: 'selfie', sekolah: 'DF' });
  ok(r.c === 200 && !ada && !hapusFoto && r.o.foto === 0, 'hapus-dok-arsip selfie: foto yang masih dipakai tetap ' + JSON.stringify(r.o));
  globalThis.fetch = dasar;
}

/* ping */
r = await panggil('g1', { action: 'ping' }); ok(r.o.google && r.o.folder, 'ping');

/* cadangan: tiap aksi berhasil untuk admin lintas sekolah, ditolak untuk guru */
const BERKAS = 'cadangan-tbsm_2026-12-20.json';
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  if (url.includes('oauth2')) return dasar(url, o);
  if (url.includes('alt=media')) return new Response('{}');
  if (url.includes('/drive/v3/files/id_cadangan?fields=')) return jawab({ name: BERKAS, size: '2', parents: ['folder'], appProperties: { kind: 'cadangan-db' } });
  if (url.includes('/drive/v3/files?q=')) return jawab({ files: [{ id: 'id_cadangan', name: BERKAS }] });
  if (url.includes('googleapis.com')) return jawab({ id: 'id_cadangan' });
  if (url.includes('/collections/') && !url.includes('/akun/') && (o.method || 'GET') === 'GET') return jawab({ documents: [] });
  return dasar(url, o);
};
const C = { buat: {}, info: {}, daftar: {}, data: { sumber: 'aw', nama: 'pkl' }, cek: { nama: 'pkl', ids: ['x1'] }, pulihkan: { nama: 'pkl', dokumen: [{ $id: 'x1', jenis: 'info' }] }, isi: { id: 'id_cadangan' } };
for (const [a, isi] of Object.entries(C)) {
  r = await panggil('g1', { action: 'cadangan-' + a, ...isi }); ok(r.c === 403 && !tulis.length, 'cadangan-' + a + ': guru ditolak');
  r = await panggil('adm', { action: 'cadangan-' + a, ...isi }); ok(r.c === 200 && r.o.ok, 'cadangan-' + a + ': berhasil ' + JSON.stringify(r.o));
}
globalThis.fetch = dasar;

console.log('uji-kontrak-aksi: ' + n + ' lulus');

/* Cadangan data (Appwrite + Neon): mingguan lewat cron, atau manual dari menu Backup. Hanya admin lintas sekolah. */
export const KOLEKSI = ['akun','hasil','lkpd','lkpd_modules','lkpd_bukti','observasi','absen_kelas','banksoal','soal_sesi','soal_hasil','uid_map','soal_run','soal_kunci','audit','akademik','akademik_sdm','alumni','pkl','pkl_tugas','pkl_catat','pkl_nilai'];
export const TABEL_NEON = ['soal_run','soal_hasil','soal_kunci','modul_ajar'];
const DB = () => encodeURIComponent(process.env.DB_ID || 'tbsm');
const NAMA = /^cadangan-tbsm_\d{4}-\d{2}-\d{2}(_TIDAK-LENGKAP)?\.json$/;
let pool = null, sql = null;
export function pasangSql(fn) { sql = fn; }
async function exec(q, p) {
  if (sql) return sql(q, p);
  if (!pool) { const m = await import('pg'); pool = new (m.default || m).Pool({ connectionString: process.env.NEON_URL, max: 2, connectionTimeoutMillis: 8000 }); }
  return pool.query(q, p);
}
const neonAda = () => !!(sql || process.env.NEON_URL);
/* satu halaman; sumber 'aw' = koleksi Appwrite, 'neon' = tabel Neon. Nama hanya dari daftar tetap. */
async function halaman(sumber, nama, after, n, key, h) {
  let d;
  if (sumber === 'neon') {
    if (!TABEL_NEON.includes(nama) || !neonAda()) throw new h.Fail('Tabel tidak tersedia.', 400);
    d = (await exec('SELECT * FROM ' + nama + ' WHERE id > $1 ORDER BY id LIMIT ' + n, [after || ''])).rows;
    return { dokumen: d, lanjut: d.length === n ? d[d.length - 1].id : null };
  }
  if (!KOLEKSI.includes(nama)) throw new h.Fail('Koleksi tidak dikenal.', 400);
  const p = new URLSearchParams();
  [{ method: 'limit', values: [n] }, ...(after ? [{ method: 'cursorAfter', values: [after] }] : [])].forEach((q) => p.append('queries[]', JSON.stringify(q)));
  d = (await h.aw('/databases/' + DB() + '/collections/' + nama + '/documents?' + p, { 'X-Appwrite-Key': key })).documents || [];
  return { dokumen: d, lanjut: d.length === n ? d[d.length - 1].$id : null };
}
async function semua(sumber, nama, key, h) {
  const out = []; let after = null;
  do { const r = await halaman(sumber, nama, after, 100, key, h); out.push(...r.dokumen); after = r.lanjut; } while (after);
  return out;
}
/* cadangan memuat dua sekolah: admin yang terikat satu sekolah ditolak */
async function wajibAdmin(callerId, key, h) {
  const auth = { 'X-Appwrite-Key': key };
  const u = await h.aw('/users/' + encodeURIComponent(callerId), auth);
  if (!(u.labels || []).includes('admin')) throw new h.Fail('Hanya admin.', 403);
  const p = new URLSearchParams();
  p.append('queries[]', JSON.stringify({ method: 'equal', attribute: 'email', values: [String(u.email || '').toLowerCase()] }));
  const a = ((await h.aw('/databases/' + DB() + '/collections/akun/documents?' + p, auth)).documents || [])[0];
  if (a && ['DF', 'MEDINA'].includes(String(a.sekolah || '').toUpperCase())) throw new h.Fail('Cadangan memuat semua sekolah; hanya admin lintas sekolah.', 403);
}
export async function buatCadangan(key, h, sekarang = Date.now()) {
  if (!key) throw new h.Fail('Izin fungsi belum lengkap (users.read dan documents.read).', 500);
  const data = { appwrite: {}, neon: {} }, jumlah = {}, gagal = [];
  const daftar = [...KOLEKSI.map((n) => ['appwrite', n]), ...(neonAda() ? TABEL_NEON.map((n) => ['neon', n]) : [])];
  for (const [s, n] of daftar) {
    try { data[s][n] = await semua(s === 'neon' ? 'neon' : 'aw', n, key, h); jumlah[s + ':' + n] = data[s][n].length; }
    catch (e) { if (n === 'absen_kelas' && /\(404\): Collection/.test(e.message)) { data[s][n] = []; jumlah[s + ':' + n] = 0; continue; } gagal.push(s + ':' + n + ' (' + String(e.message).slice(0, 80) + ')'); }
  }
  const nama = 'cadangan-tbsm_' + new Date(sekarang + 7 * 3600e3).toISOString().slice(0, 10) + (gagal.length ? '_TIDAK-LENGKAP' : '') + '.json';
  const isi = JSON.stringify({ v: 1, dibuat: new Date(sekarang).toISOString(), neonDisertakan: neonAda(), jumlah, gagal, data });
  const tok = await h.accessToken(), parent = await h.folderId(tok);
  const q = encodeURIComponent("name='" + nama + "' and '" + parent + "' in parents and trashed=false");
  const cari = await h.gfetch('https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id)', {}, tok);
  if (!cari.ok) throw new h.Fail('Gagal memeriksa Drive (' + cari.status + ').', 502);
  let id = (((await cari.json()).files || [])[0] || {}).id;
  if (!id) {
    const m = await h.gfetch('https://www.googleapis.com/drive/v3/files?fields=id', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: nama, parents: [parent], mimeType: 'application/json', appProperties: { kind: 'cadangan-db' } }) }, tok);
    id = (await m.json().catch(() => ({}))).id;
    if (!m.ok || !id) throw new h.Fail('Gagal membuat berkas cadangan (' + m.status + ').', 502);
  }
  const w = await h.gfetch('https://www.googleapis.com/upload/drive/v3/files/' + id + '?uploadType=media', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: isi }, tok);
  if (!w.ok) throw new h.Fail('Gagal menulis cadangan (' + w.status + ').', 502);
  return { ok: !gagal.length, nama, jumlah, gagal, neon: neonAda() };
}
/* Jadwal Interval (paket gratis) bisa berjalan tiap jam atau hari: kerja hanya bila cadangan lengkap terakhir sudah lebih dari 6,5 hari. */
export async function masihSegar(h, sekarang = Date.now()) {
  const tok = await h.accessToken(), parent = await h.folderId(tok);
  const q = encodeURIComponent("'" + parent + "' in parents and trashed=false and appProperties has { key='kind' and value='cadangan-db' }");
  const r = await h.gfetch('https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(name,modifiedTime)&orderBy=modifiedTime%20desc&pageSize=30', {}, tok);
  if (!r.ok) throw new h.Fail('Gagal membaca Drive (' + r.status + ').', 502);
  return ((await r.json()).files || []).some((f) => NAMA.test(f.name) && !f.name.includes('TIDAK-LENGKAP') && sekarang - Date.parse(f.modifiedTime) < 6.5 * 864e5);
}
/* Pulihkan dari menu Backup: cek = ID mana yang hilang; pulihkan = buat kembali. Tidak pernah menimpa. */
const ID_SAH = /^[A-Za-z0-9][A-Za-z0-9._-]{0,35}$/;
async function cek(nama, ids, key, h) {
  if (!KOLEKSI.includes(nama) || !Array.isArray(ids) || ids.length > 100 || !ids.every((i) => ID_SAH.test(i))) throw new h.Fail('Permintaan cek tidak sah.', 400);
  if (!ids.length) return { hilang: [] };
  const p = new URLSearchParams();
  [{ method: 'equal', attribute: '$id', values: ids }, { method: 'select', values: ['$id'] }, { method: 'limit', values: [100] }].forEach((q) => p.append('queries[]', JSON.stringify(q)));
  const ada = new Set(((await h.aw('/databases/' + DB() + '/collections/' + nama + '/documents?' + p, { 'X-Appwrite-Key': key })).documents || []).map((d) => d.$id));
  return { hilang: ids.filter((i) => !ada.has(i)) };
}
async function pulihkanDok(nama, dokumen, key, h) {
  if (!KOLEKSI.includes(nama) || !Array.isArray(dokumen) || dokumen.length > 10 || !dokumen.every((d) => d && ID_SAH.test(d.$id))) throw new h.Fail('Permintaan pulihkan tidak sah.', 400);
  let dibuat = 0, ada = 0; const gagal = [];
  for (const d of dokumen) {
    const data = Object.fromEntries(Object.entries(d).filter(([k]) => k[0] !== '$'));
    try {
      await h.aw('/databases/' + DB() + '/collections/' + nama + '/documents', { 'X-Appwrite-Key': key, 'content-type': 'application/json' },
        { method: 'POST', body: JSON.stringify({ documentId: d.$id, data, permissions: d.$permissions || [] }) });
      dibuat++;
    } catch (e) { if (e.status === 409 || /\(409\)|already exists/i.test(e.message)) ada++; else gagal.push(d.$id + ': ' + String(e.message).slice(0, 120)); }
  }
  return { dibuat, ada, gagal };
}
/* Isi satu cadangan di Drive, per potongan (jawaban fungsi dibatasi ukurannya). Hanya berkas cadangan di folder aplikasi. */
const POTONG = 600000;
async function isi(id, mulai, h) {
  if (!/^[A-Za-z0-9_-]{5,100}$/.test(id) || !Number.isInteger(mulai) || mulai < 0) throw new h.Fail('Berkas tidak valid.', 400);
  const tok = await h.accessToken(), parent = await h.folderId(tok), url = 'https://www.googleapis.com/drive/v3/files/' + id;
  const m = await h.gfetch(url + '?fields=name,size,parents,trashed,appProperties', {}, tok);
  if (!m.ok) throw new h.Fail('Berkas cadangan tidak ditemukan (' + m.status + ').', 404);
  const f = await m.json();
  if (f.trashed || !NAMA.test(f.name) || !(f.parents || []).includes(parent) || (f.appProperties || {}).kind !== 'cadangan-db') throw new h.Fail('Bukan berkas cadangan.', 403);
  const total = Number(f.size) || 0, akhir = Math.min(mulai + POTONG, total);
  if (mulai >= total) throw new h.Fail('Berkas cadangan kosong atau berubah.', 400);
  const r = await h.gfetch(url + '?alt=media', { headers: { Range: 'bytes=' + mulai + '-' + (akhir - 1) } }, tok);
  if (r.status !== 206 && !(r.ok && mulai === 0 && akhir === total)) throw new h.Fail('Gagal mengunduh dari Drive (' + r.status + ').', 502);
  return { isi: Buffer.from(await r.arrayBuffer()).toString('base64'), lanjut: akhir < total ? akhir : null, total };
}
export async function aksiCadangan(callerId, body, key, h) {
  await wajibAdmin(callerId, key, h);
  if (body.action === 'cadangan-buat') return buatCadangan(key, h);
  if (body.action === 'cadangan-cek') return { ok: true, ...(await cek(String(body.nama), body.ids, key, h)) };
  if (body.action === 'cadangan-pulihkan') return { ok: true, ...(await pulihkanDok(String(body.nama), body.dokumen, key, h)) };
  if (body.action === 'cadangan-isi') return { ok: true, ...(await isi(String(body.id || ''), Number(body.mulai || 0), h)) };
  if (body.action === 'cadangan-info') return { ok: true, koleksi: KOLEKSI, tabel: neonAda() ? TABEL_NEON : [] };
  if (body.action === 'cadangan-data') return { ok: true, ...(await halaman(body.sumber, String(body.nama), String(body.after || '') || null, 50, key, h)) };
  const tok = await h.accessToken(), parent = await h.folderId(tok);
  const q = encodeURIComponent("'" + parent + "' in parents and trashed=false and appProperties has { key='kind' and value='cadangan-db' }");
  const r = await h.gfetch('https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id,name,size,modifiedTime,webViewLink)&orderBy=modifiedTime%20desc&pageSize=30', {}, tok);
  if (!r.ok) throw new h.Fail('Gagal membaca Drive (' + r.status + ').', 502);
  return { ok: true, berkas: ((await r.json()).files || []).filter((f) => NAMA.test(f.name)) };
}

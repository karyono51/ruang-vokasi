/* Pusat arsip: daftar minggu lama dari kedua koleksi absensi guru. */
import { arsipDaftar, arsipAbsen, hapusArsip } from '../functions/foto-drive/src/arsip.js';
class Fail extends Error {}
const d = (id, tanggal) => ({ $id: id, tipe: 'absen', tanggal, payload: JSON.stringify({ rows: { s1: { s: 'H' } } }) });
const aw = async (p) => p.startsWith('/users/') ? { labels: ['admin'], email: 'a@x' }
  : { documents: p.includes('/akun/') ? [{ $id: 's1', sekolah: 'MEDINA' }] : p.includes('/observasi/') ? [d('a', '2026-01-06')] : p.includes('/absen_kelas/') ? [d('a', '2026-01-06'), d('b', '2026-01-07'), d('c', '2099-01-05')] : [] };
const r = await arsipDaftar('u', { sekolah: 'MEDINA' }, 'k', { aw, Fail });
const ok = JSON.stringify(r.daftar) === JSON.stringify([{ minggu: '2026-01-05', jenis: 'harian', jumlah: 2 }]);
console.log(ok ? '  ok   daftar minggu lama' : '  GAGAL ' + JSON.stringify(r.daftar));
let gagal = ok ? 0 : 1; const T = (n, c) => { console.log((c ? '  ok   ' : '  GAGAL ') + n); if (!c) gagal++; };
const isi = (id, col, s) => ({ $id: id, tipe: 'absen', tanggal: '2026-01-06', $createdAt: col, $updatedAt: 'u-' + col, payload: JSON.stringify({ rb: 'r', rows: s ? { s1: { s } } : {} }) });
const db = { observasi: { a: isi('a', 'lama', 'A'), o: isi('o', 'lama', 'H') }, absen_kelas: { a: isi('a', 'baru', 'I') } };
const berkas = {}; const res = (j) => ({ ok: true, status: 200, json: async () => j, text: async () => (typeof j === 'string' ? j : JSON.stringify(j)) });
const h = { Fail, accessToken: async () => 't', folderId: async () => 'p', jeda: 0,
  aw: async (p) => {
    if (p.startsWith('/users/')) return { labels: ['admin'], email: 'a@x' };
    if (p.includes('/akun/')) return { documents: [{ $id: 's1', sekolah: 'MEDINA' }] };
    const [, col, id] = p.match(/collections\/(\w+)\/documents\/?([^?]*)/);
    if (!id) return { documents: Object.values(db[col] || {}) };
    if (!db[col][id]) throw new Error('x (404): Document'); return db[col][id];
  },
  hapusDok: async (p, auth) => { const [, col, id] = p.match(/collections\/(\w+)\/documents\/(.+)/); if (col === 'absen_kelas' && !auth['X-Appwrite-Key']) throw new Error('(401)'); delete db[col][id]; },
  gfetch: async (url, o = {}) => {
    const u = decodeURIComponent(url);
    if (o.method === 'POST') { const n = JSON.parse(o.body).name; berkas[n] = ''; return res({ id: n }); }
    if (o.method === 'PATCH') { berkas[u.match(/files\/(.+)\?/)[1]] = o.body; return res({}); }
    if (u.includes('alt=media')) return res(berkas[u.match(/files\/(.+)\?/)[1]]);
    const n = u.match(/name='([^']+)'/);
    return res({ files: Object.keys(berkas).filter((k) => !n || k === n[1]).map((k) => ({ id: k, name: k })) });
  } };
const b = { jenis: 'harian', minggu: '2026-01-05', sekolah: 'MEDINA' }, jwt = { 'X-Appwrite-JWT': 'j' };
const a = await arsipAbsen('u', b, jwt, 'k', h);
const arsip = Object.values(berkas).flatMap((x) => JSON.parse(x).dokumen);
T('arsip memuat dua sesi, isian terkunci menang', a.jumlah === 2 && JSON.parse(arsip.find((x) => x.$id === 'a').payload).rows.s1.s === 'I');
const x = await hapusArsip('u', b, jwt, 'k', h);
T('terhapus dari kedua koleksi', x.ids.length === 2 && !Object.keys(db.observasi).length && !Object.keys(db.absen_kelas).length);
db.absen_kelas.b = isi('b', 'baru', 'H'); await arsipAbsen('u', b, jwt, 'k', h); db.absen_kelas.b = { ...db.absen_kelas.b, $updatedAt: 'berubah' };
T('yang berubah sesudah diarsipkan tidak dihapus', (await hapusArsip('u', b, jwt, 'k', h)).berubah === 1 && !!db.absen_kelas.b);
process.exit(gagal ? 1 : 0);

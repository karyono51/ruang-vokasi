/* Uji bolak-balik: cadangan dibuat fungsi server asli, data dihapus, dipulihkan, lalu dibandingkan. Appwrite dan Drive tiruan. */
import { buatCadangan, KOLEKSI } from '../functions/foto-drive/src/cadangan.js';
import { pulihkan } from './pulihkan-cadangan.mjs';
let gagal = 0; const T = (n, k) => { console.log((k ? '  ok   ' : '  GAGAL ') + n); if (!k) gagal++; };
class Fail extends Error { constructor(m, s) { super(m); this.status = s; } }

const simpan = new Map(KOLEKSI.map((k) => [k, new Map()]));
for (const k of KOLEKSI) for (let i = 0; i < (k === 'pkl_catat' ? 230 : 3); i++) {
  const id = `${k}_${String(i).padStart(3, '0')}`;
  simpan.get(k).set(id, { $id: id, $createdAt: 'x', $permissions: [`read("user:${i}")`], nama: 'n' + i, ts: i, kosong: null });
}
const bersih = () => JSON.stringify([...simpan].map(([k, m]) => [k, [...m.values()].map(({ $createdAt, ...d }) => d).sort((a, b) => a.$id.localeCompare(b.$id))]));
const awal = bersih();

let tulis = 0;
const api = async (method, p, body) => {
  const u = new URL('http://x' + p), m = simpan.get(u.pathname.split('/')[4]);
  if (method === 'GET') {
    const q = [...u.searchParams.values()].map((v) => JSON.parse(v)), after = q.find((x) => x.method === 'cursorAfter');
    const semua = [...m.values()].sort((a, b) => a.$id.localeCompare(b.$id)).filter((d) => !after || d.$id > after.values[0]);
    return { documents: semua.slice(0, q.find((x) => x.method === 'limit').values[0]) };
  }
  tulis++;
  if (m.has(body.documentId)) throw new Fail('sudah ada', 409);
  if (body.data.nama === 'rusak') throw new Fail('ditolak', 400);
  if (Object.keys(body.data).some((k) => k[0] === '$')) throw new Fail('atribut tidak dikenal', 400);
  m.set(body.documentId, { $id: body.documentId, $permissions: body.permissions, ...body.data });
  return {};
};
let isi = '';
await buatCadangan('k', { Fail, accessToken: async () => 't', folderId: async () => 'f',
  aw: async (p) => api('GET', p),
  gfetch: async (u, o = {}) => { if (o.method === 'PATCH') isi = o.body; return { ok: true, json: async () => (o.method === 'POST' ? { id: '1' } : { files: [] }) }; } });
const cad = JSON.parse(isi);

simpan.get('pkl_catat').clear(); simpan.get('akun').delete('akun_001');
simpan.get('hasil').get('hasil_000').nama = 'diubah sesudah cadangan';

let h = await pulihkan(cad, api);
T('simulasi menghitung yang hilang, termasuk lebih dari satu halaman', h.pkl_catat.hilang === 230 && h.akun.hilang === 1 && h.akun.ada === 2);
T('simulasi tidak menulis apa pun', tulis === 0);
h = await pulihkan(cad, api, { terapkan: true });
T('semua yang hilang dibuat kembali', h.pkl_catat.dibuat === 230 && h.akun.dibuat === 1);
T('data yang masih ada tidak ditimpa', simpan.get('hasil').get('hasil_000').nama === 'diubah sesudah cadangan' && h.hasil.dibuat === 0);
simpan.get('hasil').get('hasil_000').nama = 'n0';
T('ID, isi, dan izin sama dengan sebelum hilang', bersih() === awal);
h = await pulihkan(cad, api, { terapkan: true });
T('aman diulang', Object.values(h).every((x) => x.dibuat === 0 && x.gagal.length === 0));
h = await pulihkan({ v: 1, data: { appwrite: { akun: [{ $id: 'z', nama: 'rusak' }] } } }, api, { terapkan: true });
T('dokumen yang ditolak server dilaporkan', h.akun.gagal.length === 1);
T('berkas asing ditolak', await pulihkan({ format: 'lain' }, api).then(() => false, () => true));
T('nama koleksi salah ditolak', await pulihkan(cad, api, { koleksi: ['tidakada'] }).then(() => false, () => true));
process.exit(gagal ? 1 : 0);

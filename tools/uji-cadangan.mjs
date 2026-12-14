/* Uji cadangan data: node tools/uji-cadangan.mjs */
import fs from 'node:fs';
import { KOLEKSI, buatCadangan, aksiCadangan, masihSegar, pasangSql } from '../functions/foto-drive/src/cadangan.js';
let gagal = 0; const T = (n, k) => { console.log((k ? '  ok   ' : '  GAGAL ') + n); if (!k) gagal++; };
class Fail extends Error { constructor(m, s) { super(m); this.status = s; } }
T('daftar koleksi sama dengan appwrite.json', JSON.parse(fs.readFileSync(new URL('../appwrite.json', import.meta.url))).collections.map((c) => c.$id).sort().join() === [...KOLEKSI].sort().join());
let isi = '', label = ['admin'], sekolah = 'ALL', rusak = '';
const h = { Fail, accessToken: async () => 't', folderId: async () => 'f',
  aw: async (p) => { if (p.startsWith('/users/')) return { labels: label, email: 'a@x.id' };
    if (rusak && p.includes('/' + rusak + '/')) throw new Fail('tolak', 502);
    if (p.includes('/akun/')) return { documents: [{ $id: '1', sekolah }] };
    if (p.includes('/pkl/')) return { documents: p.includes('cursorAfter') ? [{ $id: 'z' }] : Array.from({ length: 100 }, (_, i) => ({ $id: 'd' + i })) };
    return { documents: [] }; },
  gfetch: async (u, o = {}) => { if (o.method === 'PATCH') isi = o.body; return { ok: true, json: async () => (o.method === 'POST' ? { id: '9' } : { files: [] }) }; } };
pasangSql(async () => ({ rows: [{ id: 'n1' }] }));
let r = await buatCadangan('k', h);
T('lengkap, halaman lanjutan dan Neon ikut', r.ok && JSON.parse(isi).data.appwrite.pkl.length === 101 && JSON.parse(isi).data.neon.modul_ajar.length === 1);
rusak = 'alumni'; r = await buatCadangan('k', h);
T('koleksi gagal dilaporkan dan berkas ditandai TIDAK-LENGKAP', !r.ok && r.gagal.length === 1 && /TIDAK-LENGKAP/.test(r.nama)); rusak = '';
const tolak = () => aksiCadangan('u', { action: 'cadangan-daftar' }, 'k', h).then(() => false, (e) => e.status === 403);
label = ['guru']; T('guru ditolak', await tolak()); label = ['admin']; sekolah = 'DF'; T('admin satu sekolah ditolak', await tolak());
const drive = (umur, nama = 'cadangan-tbsm_2026-12-14.json') => ({ ...h, gfetch: async () => ({ ok: true, json: async () => ({ files: [{ name: nama, modifiedTime: new Date(Date.now() - umur * 864e5).toISOString() }] }) }) });
T('jadwal dilewati bila cadangan masih baru', await masihSegar(drive(2)) === true);
T('jalan lagi setelah 7 hari', await masihSegar(drive(7)) === false);
T('cadangan tidak lengkap tidak dihitung', await masihSegar(drive(1, 'cadangan-tbsm_2026-12-14_TIDAK-LENGKAP.json')) === false);
process.exit(gagal ? 1 : 0);

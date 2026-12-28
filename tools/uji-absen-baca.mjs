/* Laporan orangtua dan "absen saya" membaca observasi dan absen_kelas; koleksi baru boleh belum ada. */
import { isianGuru, bersihkanCacheGuru } from '../functions/foto-drive/src/laporan.js';
import { absenSaya } from '../functions/foto-drive/src/arsip.js';
let gagal = 0; const T = (n, c) => { console.log((c ? '  ok   ' : '  GAGAL ') + n); if (!c) gagal++; };
const dok = (id, sid) => ({ $id: id, $createdAt: id, tipe: 'absen', kategori: 'hadir', tanggal: '2026-12-29', payload: JSON.stringify({ rows: { [sid]: { s: 'H', t: 1 } } }) });
const h = (baru) => ({ accessToken: async () => 't', folderId: async () => 'f', gfetch: async () => ({ ok: true, json: async () => ({ files: [] }) }),
  Fail: class extends Error {},
  aw: async (p) => {
    if (p.startsWith('/users/')) return { email: 'a@x.id' };
    if (p.includes('/akun/')) return { documents: [{ $id: 's1' }] };
    if (p.includes('absen_kelas/')) { if (baru instanceof Error) throw baru; return { documents: baru }; }
    return { documents: [dok('lama', 's1')] };
  } });
const baca = async (baru) => { bersihkanCacheGuru(); return isianGuru('2026-12-28', '2027-01-03', 'k', h(baru)); };
const tidakAda = new Error('Appwrite menolak permintaan (404): Collection with the requested ID could not be found.');
T('dua koleksi terbaca', (await baca([dok('baru', 's2')])).length === 2);
T('koleksi belum ada: tetap terbaca', (await baca(tidakAda)).length === 1);
T('galat lain tidak ditelan', await baca(new Error('Appwrite menolak permintaan (500): x')).then(() => false, () => true));
const saya = async (baru) => (await absenSaya('u', { minggu: '2026-12-28' }, 'k', h(baru))).sesi.length;
T('absen saya membaca keduanya', await saya([dok('baru', 's1')]) === 2);
T('absen saya tanpa koleksi baru', await saya(tidakAda) === 1);
process.exit(gagal ? 1 : 0);

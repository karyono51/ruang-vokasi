import { catat } from '../functions/foto-drive/src/catat.js';
class Fail extends Error { constructor(m, s) { super(m); this.status = s; } }
const hari = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10), id = (s) => 'p_' + hari.replace(/-/g, '') + 'm' + s;
const docs = {}, izin = {};
const h = { Fail,
  aw: async (p) => { if (p.startsWith('/users/')) return { email: 'a@x.id' }; if (p.includes('akun/')) return { documents: [{ $id: 's1', nama: 'Ani', sekolah: 'DF' }] };
    const d = docs[p.split('/').pop()]; if (!d) throw new Fail('(404)', 502); return d; },
  kirim: async (m, p, a, b) => { const k = b && b.documentId || p.split('/').pop(); if (m === 'DELETE') delete docs[k]; else { docs[k] = b.data; if (b.permissions) izin[k] = b.permissions; } } };
let gagal = 0;
const cek = (n, ok) => { console.log((ok ? '  ok   ' : '  GAGAL ') + n); if (!ok) gagal++; };
const kirim = (i, jenis, p, x = {}) => catat('u1', { id: i, data: { jenis, tanggal: hari, sid: x.sid || 's1', payload: JSON.stringify(p) }, ...x }, 'k', h).then(() => 200, (e) => e.status);
cek('antrean akun lain ditolak, tidak berpindah pemilik', await kirim('j9', 'jurnal', {}, { sid: 's2' }) === 403 && !docs.j9);
cek('absen selfie kelas diterima', await kirim('k_' + hari.replace(/-/g, '') + 'ms1', 'absenkelas', { tipe: 'masuk' }) === 200);
cek('refleksi diterima', await kirim('rfabc123', 'refleksi', { skala: 3 }) === 200);
cek('absen sendiri diterima', await kirim(id('s1'), 'absen', { tipe: 'masuk' }) === 200);
cek('pemilik diambil dari akun, bukan kiriman', docs[id('s1')].sid === 's1' && docs[id('s1')].nama === 'Ani');
cek('siswa hanya diberi izin baca', izin[id('s1')].join() === 'read("user:u1")');
cek('absen ganda 409', await kirim(id('s1'), 'absen', { tipe: 'masuk' }) === 409);
cek('menyerobot ID teman ditolak', await kirim(id('s2'), 'absen', { tipe: 'masuk' }) === 400);
await kirim('j1', 'jurnal', { isi: 'a', cat: 'palsu', verif: 1 });
cek('catatan guru tidak bisa dipalsukan', !/palsu|verif/.test(docs.j1.payload));
docs.j1.payload = JSON.stringify({ cat: 'bagus' });
await kirim('j1', 'jurnal', { isi: 'b' });
cek('catatan guru dipertahankan', JSON.parse(docs.j1.payload).cat === 'bagus');
docs.j2 = { sid: 's2', jenis: 'jurnal' };
cek('jurnal teman tidak bisa dihapus', await kirim('j2', 'jurnal', {}, { hapus: 1 }) === 403);
process.exit(gagal ? 1 : 0);

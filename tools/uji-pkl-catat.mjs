import { catat } from '../functions/foto-drive/src/catat.js';
class Fail extends Error { constructor(m, s) { super(m); this.status = s; } }
const hari = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10), id = (s) => 'p_' + hari.replace(/-/g, '') + 'm' + s;
const docs = {}, izin = {};
const drive = {}; // fileId -> metadata Drive
const h = { Fail, accessToken: async () => 't',
  gfetch: async (u) => { const m = drive[decodeURIComponent(u.split('/files/')[1].split('?')[0])]; return m ? { ok: true, status: 200, json: async () => m } : { ok: false, status: 404, json: async () => ({}) }; },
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
drive.F_milik_12345 = { appProperties: { uid: 'u1' } }; drive.F_teman_12345 = { appProperties: { uid: 'u2' } };
drive.F_soal_123456 = { appProperties: { uid: 'u1', kind: 'soal' } }; drive.F_sampah_1234 = { appProperties: { uid: 'u1' }, trashed: true };
const abs = (t, foto) => kirim(id('s1'), 'absen', { tipe: t, foto });
const idPulang = 'p_' + hari.replace(/-/g, '') + 'p' + 's1';
cek('selfie milik sendiri diterima', await kirim(idPulang, 'absen', { tipe: 'pulang', foto: 'drive:F_milik_12345' }) === 200);
const idIzin = 'p_' + hari.replace(/-/g, '') + 'i' + 's1';
cek('selfie unggahan teman ditolak', await kirim(idIzin, 'absen', { tipe: 'izin', foto: 'drive:F_teman_12345' }) === 403 && !docs[idIzin]);
cek('berkas soal tidak bisa dipakai sebagai selfie', await kirim(idIzin, 'absen', { tipe: 'izin', foto: 'drive:F_soal_123456' }) === 403);
cek('berkas di tempat sampah ditolak', await kirim(idIzin, 'absen', { tipe: 'izin', foto: 'drive:F_sampah_1234' }) === 403);
cek('berkas tidak ada di Drive ditolak', await kirim(idIzin, 'absen', { tipe: 'izin', foto: 'drive:F_hilang_12345' }) === 400);
cek('ID foto tidak valid ditolak', await kirim(idIzin, 'absen', { tipe: 'izin', foto: 'drive:../x' }) === 400);
cek('absen tanpa foto (izin) tetap diterima', await kirim(idIzin, 'absen', { tipe: 'izin' }) === 200);
await kirim('j5', 'jurnal', { isi: 'a', foto: 'drive:F_milik_12345' });
drive.F_milik_12345 = { appProperties: { uid: 'u2' } }; // pemilik berubah/dihapus: jurnal yang sudah menyimpan foto itu tetap bisa diubah teksnya
cek('ubah jurnal dengan foto yang sama tidak diperiksa ulang', await kirim('j5', 'jurnal', { isi: 'b', foto: 'drive:F_milik_12345' }) === 200);
cek('jurnal baru dengan foto teman ditolak', await kirim('j6', 'jurnal', { isi: 'c', foto: 'drive:F_teman_12345' }) === 403);
process.exit(gagal ? 1 : 0);

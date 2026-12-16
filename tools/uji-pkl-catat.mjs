import { catat } from '../functions/foto-drive/src/catat.js';
class Fail extends Error { constructor(m, s) { super(m); this.status = s; } }
const hari = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10), id = (s) => 'p_' + hari.replace(/-/g, '') + 'm' + s;
const docs = {}, izin = {};
let galatBaca = false; const tugas = [{ status: 'aktif', mulai: '2026-01-01' }];
const drive = {}; // fileId -> metadata Drive
const h = { Fail, accessToken: async () => 't',
  gfetch: async (u) => { const m = drive[decodeURIComponent(u.split('/files/')[1].split('?')[0])]; return m ? { ok: true, status: 200, json: async () => m } : { ok: false, status: 404, json: async () => ({}) }; },
  aw: async (p) => { if (p.startsWith('/users/')) return { email: 'a@x.id' }; if (p.includes('akun/')) return { documents: [{ $id: 's1', nama: 'Ani', sekolah: 'DF' }] };
    if (p.includes('/pkl_tugas/documents?')) { if (galatBaca) throw new Fail('jaringan', 502); return { documents: tugas.map((t) => ({ jenis: 'tugas', sid: 's1', payload: JSON.stringify(t) })) }; }
    if (p.includes('/pkl_catat/documents?')) { if (galatBaca) throw new Fail('jaringan', 502); const Q = new URLSearchParams(p.split('?')[1]).getAll('queries[]').map((x) => JSON.parse(x)).filter((x) => x.method === 'equal'); return { documents: Object.values(docs).filter((d) => d.payload && Q.every((x) => x.values.includes(d[x.attribute]))) }; }
    const d = docs[p.split('/').pop()]; if (!d) throw new Fail('(404)', 502); return d; },
  kirim: async (m, p, a, b) => { const k = b && b.documentId || p.split('/').pop(); if (m === 'DELETE') delete docs[k]; else { docs[k] = b.data; if (b.permissions) izin[k] = b.permissions; } } };
let gagal = 0;
const cek = (n, ok) => { console.log((ok ? '  ok   ' : '  GAGAL ') + n); if (!ok) gagal++; };
const kirim = (i, jenis, p, x = {}) => catat('u1', { id: i, data: { jenis, tanggal: hari, sid: x.sid || 's1', payload: JSON.stringify(p) }, ...x }, 'k', h).then(() => 200, (e) => e.status);
cek('antrean akun lain ditolak, tidak berpindah pemilik', await kirim('j9', 'jurnal', {}, { sid: 's2' }) === 403 && !docs.j9);
const semuaTugas = tugas.splice(0);   /* tanpa penempatan: absen harian kelas berlaku */
cek('absen selfie kelas diterima', await kirim('k_' + hari.replace(/-/g, '') + 'ms1', 'absenkelas', { tipe: 'masuk' }) === 200);
tugas.push(...semuaTugas);
cek('refleksi diterima', await kirim('rfabc123', 'refleksi', { skala: 3 }) === 200);
cek('absen sendiri diterima', await kirim(id('s1'), 'absen', { tipe: 'masuk' }) === 200);
cek('pemilik diambil dari akun, bukan kiriman', docs[id('s1')].sid === 's1' && docs[id('s1')].nama === 'Ani');
cek('siswa hanya diberi izin baca', izin[id('s1')].filter((p) => p.includes('user:')).join() === 'read("user:u1")');
cek('absen tanpa pembimbing: izin sekolah DF + hubin DF', izin[id('s1')].filter((p) => p.includes('label:')).join() === 'read("label:darulfatwa"),update("label:darulfatwa"),delete("label:darulfatwa"),read("label:hubindarulfatwa"),update("label:hubindarulfatwa"),delete("label:hubindarulfatwa")');
cek('absen selfie kelas tetap izin sekolah saja', izin['k_' + hari.replace(/-/g, '') + 'ms1'].filter((p) => p.includes('label:')).join() === 'read("label:darulfatwa"),update("label:darulfatwa"),delete("label:darulfatwa")');
tugas[0].guruId = 'xg1abc';
const idP = (s) => 'p_' + hari.replace(/-/g, '') + 'i' + s;
await kirim(idP('s1'), 'absen', { tipe: 'izin', ket: 'sakit gigi' });
cek('absen dengan pembimbing: label pembimbing + hubin, tanpa label sekolah', izin[idP('s1')].filter((p) => p.includes('label:')).join() === 'read("label:pbxg1abc"),update("label:pbxg1abc"),delete("label:pbxg1abc"),read("label:hubindarulfatwa"),update("label:hubindarulfatwa"),delete("label:hubindarulfatwa")');
await kirim('jpb1', 'jurnal', { isi: 'a' });
cek('jurnal dengan pembimbing: tanpa label sekolah', izin.jpb1 && !izin.jpb1.some((p) => p.includes('label:darulfatwa"') && !p.includes('hubin')) && izin.jpb1.some((p) => p.includes('pbxg1abc')));
await kirim('rfpb1', 'refleksi', { skala: 2 });
cek('refleksi tetap izin sekolah walau ada pembimbing', izin.rfpb1.some((p) => p === 'read("label:darulfatwa")') && !izin.rfpb1.some((p) => p.includes('pb')));
delete tugas[0].guruId;
for (const k of [idP('s1'), 'jpb1', 'rfpb1']) { delete docs[k]; delete izin[k]; }   /* bersihkan: uji berikutnya memakai ID yang sama */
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
/* aturan PKL di server */
const kemarin = new Date(Date.parse(hari) - 86400000).toISOString().slice(0, 10), idHari = (t, c) => 'p_' + t.replace(/-/g, '') + c + 's1';
cek('jurnal baru tanpa absen masuk pada tanggalnya ditolak', await catat('u1', { id: 'j7', data: { jenis: 'jurnal', tanggal: kemarin, sid: 's1', payload: '{}' } }, 'k', h).then(() => 200, (e) => e.status) === 400 && !docs.j7);
const idJ8 = 'j8'; docs[idHari(hari, 'm')] = docs[id('s1')];
cek('jurnal baru setelah absen masuk diterima', await kirim(idJ8, 'jurnal', { isi: 'ok' }) === 200);
cek('ubah jurnal lama tidak memeriksa absen lagi', await catat('u1', { id: 'j5', data: { jenis: 'jurnal', tanggal: kemarin, sid: 's1', payload: JSON.stringify({ isi: 'c', foto: 'drive:F_milik_12345' }) } }, 'k', h).then(() => 200, (e) => e.status) === 200);
docs[idHari(kemarin, 'm')] = { jenis: 'absen', sid: 's1', tanggal: kemarin, payload: JSON.stringify({ tipe: 'masuk' }) };
delete docs[id('s1')]; delete docs[idHari(hari, 'm')];
cek('jurnal setelah lewat tengah malam: masuk kemarin belum pulang diterima', await kirim('j10', 'jurnal', { isi: 'malam' }) === 200);
docs[idHari(kemarin, 'p')] = { jenis: 'absen', sid: 's1', tanggal: kemarin, payload: JSON.stringify({ tipe: 'pulang' }) };
cek('masuk kemarin yang sudah pulang tidak membuka jurnal hari ini', await kirim('j11', 'jurnal', { isi: 'x' }) === 400);
delete docs[idHari(kemarin, 'm')]; delete docs[idHari(kemarin, 'p')];
docs[idHari(hari, 'm')] = { jenis: 'absen', sid: 's1', tanggal: hari, payload: JSON.stringify({ tipe: 'masuk', uji: 1 }) };
cek('absen uji tidak membuka jurnal', await kirim('j12', 'jurnal', { isi: 'x' }) === 400);
delete docs[idHari(hari, 'm')];
tugas[0].mulai = new Date(Date.parse(hari) + 86400000).toISOString().slice(0, 10);
cek('absen sebelum Mulai PKL ditolak di server', await kirim(idHari(hari, 's'), 'absen', { tipe: 'sakit' }) === 400 && !docs[idHari(hari, 's')]);
tugas[0].mulai = '2026-01-01';
tugas.length = 0;
cek('absen tanpa penempatan ditolak di server', await kirim(idHari(hari, 's'), 'absen', { tipe: 'sakit' }) === 400);
tugas.push({ status: 'dibatalkan', mulai: '2026-01-01' });
cek('penempatan dibatalkan dianggap belum ditempatkan', await kirim(idHari(hari, 's'), 'absen', { tipe: 'sakit' }) === 400);
tugas.length = 0; tugas.push({ status: 'selesai', mulai: '2026-01-01' }, { status: 'aktif', mulai: '2026-01-01' });
cek('penempatan aktif dipakai bila ada beberapa', await kirim(idHari(hari, 's'), 'absen', { tipe: 'sakit' }) === 200);
galatBaca = true; tugas.length = 0; delete docs[idHari(hari, 'p')];
cek('galat baca data: absen tetap diterima (aplikasi sudah memeriksa)', await kirim(idHari(hari, 'p'), 'absen', { tipe: 'pulang' }) === 200);
cek('galat baca data: jurnal baru tetap diterima', await kirim('j13', 'jurnal', { isi: 'x' }) === 200);
galatBaca = false;
/* peralihan absen harian kelas <-> Selfie PKL */
const kls = (c) => kirim('k_' + hari.replace(/-/g, '') + c + 's1', 'absenkelas', { tipe: { i: 'izin', s: 'sakit', p: 'pulang' }[c] });
const besok = new Date(Date.parse(hari) + 86400000).toISOString().slice(0, 10);
tugas.length = 0; tugas.push({ status: 'aktif', mulai: '2026-01-01' });
cek('selama PKL berjalan: absen harian kelas ditolak', await kls('p') === 400 && !docs['k_' + hari.replace(/-/g, '') + 'ps1']);
tugas.length = 0; tugas.push({ status: 'aktif', mulai: besok });
cek('PKL belum mulai: absen harian kelas diterima', await kls('p') === 200);
tugas.length = 0; tugas.push({ status: 'aktif', mulai: '2026-01-01', selesai: kemarin });
cek('PKL sudah lewat tanggal Selesai: absen harian kelas diterima', await kls('i') === 200);
tugas.length = 0; tugas.push({ status: 'selesai', mulai: '2026-01-01' });
cek('penempatan berstatus selesai: absen harian kelas diterima', await kls('s') === 200);
const idS = idHari(hari, 's'), idK = 'k_' + hari.replace(/-/g, '') + 'is1';
delete docs[idS];
tugas.length = 0; tugas.push({ status: 'aktif', mulai: '2026-01-01', selesai: kemarin });
cek('PKL sudah lewat tanggal Selesai: absen PKL ditolak (kembali ke absen harian)', await kirim(idS, 'absen', { tipe: 'sakit' }) === 400 && !docs[idS]);
tugas.length = 0; tugas.push({ status: 'aktif', mulai: '2026-01-01', selesai: hari });
cek('hari terakhir PKL: absen PKL masih diterima', await kirim(idS, 'absen', { tipe: 'sakit' }) === 200 && !!docs[idS]);
delete docs[idK];
cek('hari terakhir PKL: absen harian kelas ditolak (belum ada catatan)', await kls('i') === 400 && !docs[idK]);
galatBaca = true; tugas.length = 0; tugas.push({ status: 'aktif', mulai: '2026-01-01' });
cek('galat baca data: absen harian kelas tetap diterima', await kls('i') === 200 && !!docs[idK]);
galatBaca = false;
process.exit(gagal ? 1 : 0);

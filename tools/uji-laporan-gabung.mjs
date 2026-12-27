#!/usr/bin/env node
/* Laporan orangtua harus sama dengan rekap guru: isian menu Absensi (observasi) digabung dengan absen selfie. Server tiruan. */
import * as lp from '../functions/foto-drive/src/laporan.js';
import { denganAbsensi, rekap } from '../functions/foto-drive/src/aturan-hadir.js';
let gagal = 0;
const T = (n, ok, info) => { console.log((ok ? '  ok   ' : '  GAGAL ') + n + (ok ? '' : ' ' + JSON.stringify(info))); if (!ok) { gagal++; process.exitCode = 1; } };
class Fail extends Error { constructor(m, c) { super(m); this.status = c; } }
const ids = ['s1', 's2', 's3'];
const selfie = [
  { $id: 'd1', sid: 's1', tanggal: '2026-10-05', jenis: 'absenkelas', payload: JSON.stringify({ tipe: 'masuk', jam: '06:50' }) },
  { $id: 'd2', sid: 's2', tanggal: '2026-10-05', jenis: 'absenkelas', payload: JSON.stringify({ tipe: 'masuk', jam: '06:55' }) },
  { $id: 'd3', sid: 's2', tanggal: '2026-10-06', jenis: 'absenkelas', payload: JSON.stringify({ tipe: 'masuk', jam: '06:58' }) },
];
const sesi = (tanggal, rows, tipe = 'absen', kategori = 'hadir') => ({ $id: 'o' + tanggal + tipe + kategori + Object.keys(rows).join(''), tipe, kategori, tanggal, payload: JSON.stringify({ rows }) });
const observasi = [
  sesi('2026-10-05', { s3: { s: 'S', t: 5, c: 'RAHASIA GURU' } }),
  sesi('2026-10-07', { s2: { s: 'H', t: 5 }, s3: { s: 'A', t: 5 } }),
  sesi('2026-10-07', { s3: { s: 'I', t: 9 } }),
  sesi('2026-10-08', { s1: { s: 'H', t: 5 } }, 'absen', 'praktik'),
  sesi('2026-10-20', { s1: { s: 'H', t: 5 } }),
];
let tolakTanggal = false, obsMati = false;
const panggil = [];
const aw = async (path) => {
  if (path.includes('pkl_nilai/documents/')) {
    const satu = path.includes('ortu');
    return { jenis: 'tautan', payload: JSON.stringify({ rn: 'X TSM-1', rb: 'r1', sid: satu ? 's1' : '', exp: Date.now() + 3600e3, ids: (satu ? ['s1'] : ids).map((id) => ({ id, nama: 'Nama ' + id })) }) };
  }
  const q = decodeURIComponent(path.replace(/\+/g, ' '));
  if (path.includes('observasi/documents')) {
    panggil.push(q);
    if (obsMati) throw new Error('Appwrite (503) sibuk');
    if (tolakTanggal && q.includes('"attribute":"tanggal"')) throw new Error('Appwrite (400) indeks');
    return { documents: observasi };
  }
  if (path.includes('/pkl/documents')) return { documents: q.includes('selfiekelas') ? [{ payload: JSON.stringify({ rb: 'r1', ids }) }] : [] };
  const sid = (/"attribute":"sid","values":(\[[^\]]*\])/.exec(q) || [])[1];
  return { documents: selfie.filter((d) => !sid || JSON.parse(sid).includes(d.sid)) };
};
const h = { aw, Fail, accessToken: async () => 't', folderId: async () => 'f', gfetch: async () => ({ ok: true, status: 200, json: async () => ({ files: [] }) }) };
const KELAS = 'a'.repeat(24), ORTU = 'ortu' + 'b'.repeat(20);
const lapor = (t) => { lp.bersihkanCacheTautan(); lp.bersihkanCacheGuru(); return lp.laporanOrtu({ t, minggu: '2026-10-05' }, 'k', h); };

const r = await lapor(KELAS);
const [a, b, c] = r.siswa;
T('hari kelas: 5, 6, 7 (praktik dan minggu lain tidak ikut)', r.hari === 3 && r.hariKelas.join() === '2026-10-05,2026-10-06,2026-10-07', r.hariKelas);
T('s1 hadir 1, tanpa keterangan 2', a.H === 1 && a.A === 2, a);
T('s2 hadir 3 (isian guru ikut)', b.H === 3 && b.A === 0, b);
T('s3 sakit 1, izin 1 (koreksi terbaru menang), tanpa keterangan 1', c.S === 1 && c.I === 1 && c.A === 1, c);
T('isian guru muncul di rincian bertanda dicatat guru', r.rec.some((x) => x.g === 1 && x.tipe === 'sakit' && x.tgl === '2026-10-05'), r.rec);
T('catatan guru tidak dikirim', !JSON.stringify(r).includes('RAHASIA'), null);
const klien = rekap(ids, denganAbsensi(selfie.map((d) => ({ sid: d.sid, tanggal: d.tanggal, ...JSON.parse(d.payload) })),
  observasi.filter((o) => o.kategori === 'hadir' && o.tanggal < '2026-10-12').flatMap((o) => Object.entries(JSON.parse(o.payload).rows).map(([sid, x]) => ({ sid, tanggal: o.tanggal, s: x.s, t: x.t })))), '');
T('angka sama dengan aturan layar guru', ids.every((id, n) => ['H', 'T', 'I', 'S', 'A'].every((k) => klien.per[id][k] === r.siswa[n][k])), [klien.per, r.siswa]);
const o = await lapor(ORTU);
T('link per siswa: hari kelas dari seluruh kelas, sama dengan link kelas', o.hari === 3 && o.siswa.length === 1 && o.siswa[0].A === 2 && o.siswa[0].H === 1, o.siswa);
T('link per siswa: data teman sekelas tidak dikirim', o.rec.every((x) => x.s === 0) && !JSON.stringify(o).includes('Nama s2'), o.rec);
tolakTanggal = true; panggil.length = 0;
const r2 = await lapor(KELAS);
T('tanpa indeks tanggal: dibaca lewat ts, hasil sama', panggil.length === 2 && JSON.stringify(r2.siswa) === JSON.stringify(r.siswa), panggil.length);
tolakTanggal = false; panggil.length = 0; lp.bersihkanCacheGuru();
await lp.laporanOrtu({ t: KELAS, minggu: '2026-10-05' }, 'k', h); await lp.laporanOrtu({ t: ORTU, minggu: '2026-10-05' }, 'k', h);
T('isian guru satu minggu dibaca sekali per 60 detik (hemat kuota)', panggil.length === 1, panggil.length);
obsMati = true;
const r3 = await lapor(KELAS);
T('observasi gagal dibaca: laporan tetap keluar dan ditandai belum lengkap', r3.lengkap === false && r3.siswa[0].H === 1 && r.lengkap === true, r3.lengkap);
console.log(gagal ? 'GAGAL: ' + gagal : '\nSemua lulus');

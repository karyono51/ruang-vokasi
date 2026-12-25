/* Pembanding saringan daftar PKL: pkSaring baru (+ PklInti.saring) lawan salinan beku JS lama, data acak berbiji tetap. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const js = pklSemua(), lama = baca('./_pkl-saring-lama.js');
const tetapan = lama.slice(0, lama.indexOf('function pkAttr(a,o){'));
const baru = js.slice(js.indexOf('function pkAlatSaring(){'), js.indexOf('function pkDefault(k){'));
let biji = 7;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
function dunia(kode) {
  const c = {
    PK_TIPE: { masuk: 'Masuk', pulang: 'Pulang', izin: 'Izin', sakit: 'Sakit' },
    pkKl: (o) => o.kelas || '', pkNm: (o) => o.nama || '(siswa)', pkTempatNama: (id) => 'T-' + id, pkUser: (id) => (id === 'g1' ? { nama: 'Zed' } : null),
    pkTempatBerkoordinat: (o) => !!o.lat, pkPksStatus: (o) => ['x', o.pks || 'Belum ada'], pkKunjunganAkhir: (id) => (id === 't1' ? { tanggal: '10' } : id === 't2' ? { tanggal: '90' } : null),
    pkHariSejak: (t) => +t, pkTerisiJalan: (id) => (id === 't3' ? 0 : 2), pkReact: (m, id, d) => JSON.stringify([m, id, d]),
  };
  vm.createContext(c);
  vm.runInContext([baca('../js/pkl-inti.js'), tetapan, kode].join('\n'), c);
  return c;
}
const L = dunia(lama.slice(lama.indexOf('function pkAttr(a,o){'))), B = dunia(baru);
const TAB = ['tempat', 'tugas', 'absen', 'jurnal', 'kunjungan', 'nilai', 'cek', 'rekap', 'daftar', 'lain'];
const rec = () => ({ id: acak(['t1', 't2', 't3', 't4']), tempatId: acak(['t1', 't2', '', undefined, '10', '2']), kelas: acak(['XII A', 'XII B', '']), sid: acak(['s1', 's2', 's3', '']), nama: acak(['Ani', 'budi', 'Cici']),
  guruId: acak(['g1', 'g2', '']), guruNama: acak(['', 'Ana']), status: acak(['aktif', 'selesai', 'dibatalkan', '']), tipe: acak(['masuk', 'pulang', 'izin', 'sakit', '']), verif: acak(['', 'guru']), cat: acak(['', 'ok']),
  lat: acak(['', '-6.9']), mode: acak(['daring', 'luring', '']), kota: acak(['Bandung', ' bandung ', 'Sumedang', '']), bidang: acak(['Motor', '', 'Mobil']), pks: acak(['Berlaku', 'Habis', '']) });
const NILAI = ['', '', '', 't1', 't2', '10', 'XII A', 's1', 'g1', 'g2', 'aktif', 'masuk', 'sudah', 'belum', 'daring', 'bandung', 'motor', 'Berlaku', 'perlu', 'aman', 'ada', 'tidak-ada'];
const N = 3000;
for (let n = 0; n < N; n++) {
  const tab = acak(TAB), recs = Array.from({ length: acak([0, 1, 3, 8, 20]) }, rec), bungkus = tab === 'rekap';
  const data = bungkus ? recs.map((g) => ({ g })) : recs;
  const flt = {}; for (let i = 0; i < 3; i++) flt[acak(['tempat', 'kelas', 'siswa', 'guru', 'status', 'tipe', 'verif', 'mode', 'kota', 'bidang', 'pks', 'monitor', 'koord'])] = acak(NILAI);
  const jalan = (c) => {
    c.PK = { flt: { [tab]: { ...flt } }, sarBuka: { [tab]: n % 2 } };
    const h = c.pkSaring(tab, data, bungkus ? (x) => x.g : undefined);
    return JSON.stringify({ list: h.list, aktif: h.aktif, bar: h.bar, flt: c.PK.flt, sar: c.PK.sar });
  };
  assert.strictEqual(jalan(B), jalan(L), 'beda pada keadaan ' + n + ' (' + tab + ')');
}
console.log('saringan PKL: ' + N + ' keadaan sama dengan kode lama');

/* Pembanding Beranda PKL pembimbing: pkl-beranda.js baru (+ PklInti.beranda) lawan salinan beku JS lama, data acak berbiji tetap. */
import sumber from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const js = sumber('beranda');
const a = js.indexOf('function pkbStafData('); assert(a >= 0);
const baru = js.slice(a, js.indexOf('\n}\n', a) + 3), lama = baca('./_pkl-beranda-lama.js');
let biji = 31;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
const banyak = () => Array.from({ length: acak([0, 1, 4, 12, 50]) }, () => ({ id: acak(['1', '2', '3', 't', 'u']), sid: acak(['a', 'b', 'c', 'd']), tempatId: acak(['t', 'u']), nama: acak(['Ani', 'budi', 'Édi']),
  tanggal: acak(['2026-11-01', '2026-12-01', '2027-01-01']), tipe: acak(['masuk', 'izin', 'sakit']), uji: acak([0, 0, 1]), verif: acak(['', '', 'guru']), cat: acak(['', '', 'c']),
  kendala: acak(['', '  ', 'rantai \n putus', 'x'.repeat(200)]), mulai: acak(['', '2027-01-01']), selesai: acak(['', '2026-11-01']), grup: acak(['', 'g', 'h']), ts: acak([0, 1, 5, 9]),
  dari: acak(['me', 'lain']), judul: acak(['', 'J']), untuk: acak(['', 'semua']), penting: acak([0, 1]) }));
const N = 2000;
for (let n = 0; n < N; n++) {
  const D = { absen: banyak(), jurnal: banyak(), tempat: banyak(), info: banyak() }, G = banyak(), adm = !!acak([0, 1]), lihat = !!acak([0, 1]), bim = !!acak([0, 1]);
  const hasil = (kode) => {
    const salin = (k) => D[k].map((x) => ({ ...x }));
    const c = { PKBR: { maks: acak.length + 3 }, S: { user: { id: 'me' } }, actRole: () => (adm ? 'admin' : 'guru'), pkToday: () => '2026-12-01', pkbBimbingan: () => G.map((x) => ({ ...x })),
      pkList: salin, pkListSaya: salin, pkNm: (o) => o.nama, pkKl: () => 'XII', pkTempatNama: (id) => 'T' + id, pkHariTempat: (id) => id,
      pkbStatusHari: (g, t, A) => (A.length ? [A[0].tipe === 'masuk' ? 'Hadir' : A[0].tipe === 'izin' ? 'Izin' : 'Sakit', 'ok'] : [g.tempatId === 't' ? 'Belum absen' : 'Libur', '']),
      pkKunjunganAkhir: (id) => (id === 't' ? { tanggal: '10' } : id === 'u' ? { tanggal: '90' } : null), pkHariSejak: (t) => +t, pkbTgl: (t) => 'tgl ' + t, isLihat: () => lihat, pkHanyaBimbingan: () => bim };
    vm.createContext(c); vm.runInContext(baca('../js/pkl-inti.js') + '\n' + kode, c);
    return JSON.stringify(c.pkbStafData());
  };
  assert.strictEqual(hasil(baru), hasil(lama), 'beda pada keadaan ' + n);
}
console.log('beranda PKL pembimbing: ' + N + ' keadaan sama dengan kode lama');

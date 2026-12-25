/* Pembanding tahap 4: lingkup guru, rekap, dan penerima pesan (PklInti.daftar) lawan salinan beku JS lama, data acak berbiji tetap. */
import { pklSemua } from './_ts-pkl.mjs';
import sumber from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const fungsi = (js, n) => { const a = js.indexOf('function ' + n + '('); assert(a >= 0, n); return js.slice(a, js.indexOf('\n}\n', a) + 3); };
const js = pklSemua(), br = sumber('beranda');
const baru = ['pkTempatSaya', 'pkSidSaya', 'pkListSaya', 'pkRekapBaris'].map((n) => fungsi(js, n)).join('') + ['pkbOptUntuk', 'pkbPenerima', 'pkbUntukTeks'].map((n) => fungsi(br, n)).join('');
const lama = baca('./_pkl-daftar-lama.js'), inti = baca('../js/pkl-inti.js');
let biji = 7;
const angka = () => (biji = (biji * 48271) % 2147483647);
const acak = (L) => L[angka() % L.length];
const data = () => ({ id: acak(['1', '2', '3']), sid: acak(['s1', 's2', 's3']), tempatId: acak(['t1', 't2', '1', '']), guruId: acak(['', 'g1', 'g2']), dari: acak(['g1', 'g2']), dibuatOleh: acak(['', 'g1']), nama: acak(['', 'Budi', 'ani', 'Contoh']), kelas: acak(['', 'XII']), status: acak(['', 'aktif', 'dibatalkan']), guruNama: acak(['', 'Pak A']), items: acak([undefined, { a: 1 }, { a: 1, b: 1 }]) });
const daftar = () => Array.from({ length: acak([0, 1, 3, 8]) }, data);
const JENIS = ['tugas', 'tempat', 'kunjungan', 'absen', 'jurnal', 'nilai', 'info', 'cek'];
const N = 3000;
for (let n = 0; n < N; n++) {
  const D = Object.fromEntries(JENIS.map((k) => [k, daftar()])), roster = daftar(), peran = acak(['admin', 'guru', 'hubin']), staf = !!acak([0, 1]), untuk = acak(['semua', 't:t1', 't:x', 's1', '', undefined]), R = daftar();
  const jalan = (kode) => {
    const c = {
      actRole: () => peran, S: { user: { id: 'g1' } }, isStaff: () => staf, akunTampilNama: (x) => x !== 'Contoh', pkHanyaBimbingan: () => peran === 'guru',
      pkList: (k) => D[k].slice(), PK_CEK: [['a', 'A'], ['b', 'B']], pkRosterSiswa: () => roster, pkRekap: (sid) => ({ sid }), pkCekOf: (sid) => D.cek.filter((x) => x.sid === sid)[0] || null,
      pkNm: (o) => o.nama || '(siswa)', pkKl: (o) => o.kelas || '', pkNilaiAkhir: (x) => (x.id === '1' ? null : +x.id), pkUser: (id) => (id === 'g2' ? { id, nama: 'Zed' } : null), pkNisSiswa: (u) => (u ? u.id : ''),
      pkBandingNis: (a, b) => a.nama.localeCompare(b.nama, 'id'), pkTempatNama: (id) => 'T-' + id, pkO: (v, l, ket) => ({ v, l, ket }), pkG: (g, o) => ({ g, o }), pkbBimbingan: () => D.tugas,
    };
    vm.createContext(c); vm.runInContext(inti + '\n' + kode, c);
    return JSON.stringify([c.pkTempatSaya(), c.pkSidSaya(), JENIS.map((k) => c.pkListSaya(k)), c.pkRekapBaris(), c.pkbOptUntuk(), c.pkbPenerima(untuk), c.pkbUntukTeks(untuk, R)]);
  };
  assert.strictEqual(jalan(baru), jalan(lama), 'beda pada keadaan ' + n);
}
console.log('daftar, rekap, dan penerima pesan PKL: ' + N + ' keadaan sama dengan kode lama');

/* Urutan tiap tab lawan pembanding lama (disalin dari pkl.js v76). */
{
  const c = {}; vm.createContext(c); vm.runInContext(inti, c);
  const u = c.PklInti.daftar.urut, t = (id) => 'T-' + id, nm = (o) => o.nama || '(siswa)', teks = (a, b) => String(a).localeCompare(String(b), 'id');
  const acuan = [
    [(L) => u.tempat(L), (a, b) => teks(a.nama, b.nama)],
    [(L) => u.tugas(L, t, nm), (a, b) => t(a.tempatId).localeCompare(t(b.tempatId), 'id') || nm(a).localeCompare(nm(b), 'id')],
    [(L) => u.jurnal(L), (a, b) => (a.verif ? 1 : 0) - (b.verif ? 1 : 0) || String(b.tanggal).localeCompare(String(a.tanggal))],
    [(L) => u.kunjungan(L), (a, b) => String(b.tanggal).localeCompare(String(a.tanggal))],
    [(L) => u.nilai(L), (a, b) => teks(a.nama, b.nama)],
    [(L) => u.nama(L, nm), (a, b) => nm(a).localeCompare(nm(b), 'id')],
  ];
  for (let n = 0; n < 1000; n++) {
    const L = daftar().map((x) => ({ ...x, tanggal: acak(['', '2026-01-02', '2026-12-01']), verif: acak(['', 'guru']) }));
    acuan.forEach(([baruUrut, lamaBanding], i) => assert.strictEqual(JSON.stringify(baruUrut(L.slice())), JSON.stringify(L.slice().sort(lamaBanding)), 'urutan ' + i));
  }
  console.log('urutan daftar PKL: sama dengan kode lama');
}

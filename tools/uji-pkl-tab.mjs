/* Pembanding susunan baris tab PKL: pkl.js baru (+ PklInti.tab) lawan salinan beku JS lama, data acak berbiji tetap. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const js = pklSemua();
const fungsi = (n) => { const a = js.indexOf('function ' + n + '(){'); assert(a >= 0, n); return js.slice(a, js.indexOf('\n}\n', a) + 3); };
const NAMA = ['pkTempatData', 'pkTugasData', 'pkAbsenData', 'pkJurnalData', 'pkKunjunganData', 'pkNilaiData', 'pkCekData', 'pkRekapData'];
const a0 = js.indexOf('function pkAlatTab(){'), alat = js.slice(a0, js.indexOf('function pkTempatData(){'));
let biji = 11;
const angka = () => (biji = (biji * 48271) % 2147483647);
const acak = (L) => L[angka() % L.length];
const teks = () => acak(['', 'a', 'B "x" <y> $&', undefined]);
const data = () => ({
  id: acak(['1', '2', '3']), sid: acak(['s1', 's2', 's"<']), tempatId: acak(['t1', 't2', '']), nama: teks(), kelas: teks(), bidang: teks(), alamat: teks(), kota: teks(), instruktur: teks(),
  instrTelp: acak(['', 812, undefined]), jam: teks(), hari: acak(['', '12345', '123456', 'x']), pks: teks(), pksMitra: teks(), pksSelesai: teks(), fasilitas: teks(), kuota: acak(['', 0, 4]),
  lat: acak(['', '1']), lng: acak(['', '1']), pksFile: teks(), guruId: acak(['', 'g1', 'gx']), guruNama: teks(), mulai: acak(['', '2026-01-01', '2027-01-01']), status: acak(['', 'aktif', 'selesai']),
  tipe: acak(['masuk', 'lain']), tanggal: acak(['', '2026-12-01']), a: 1, lokasi: acak(['ya', 'tidak', '?']), jarak: acak([null, undefined, 0, 25]), cat: teks(), r: acak([0, 1]), koreksi: acak([0, 1]),
  uraian: teks(), kendala: teks(), unit: teks(), verif: acak(['', 'guru', 'instruktur', 'keduanya', 'lain']), mode: acak(['daring', '']), temuan: teks(), tindak: teks(),
  tp1: acak(['', null, 0, 80]), tp2: acak(['', 90]), tp3: acak([undefined, 70]), tp4: acak([100, '']), catGuru: teks(), catInstr: teks(),
});
const daftar = () => Array.from({ length: acak([0, 1, 2, 6]) }, data);
function uji(n) {
  const L = daftar(), blm = daftar(), harian = daftar().map((g) => ({ ...data(), g: { stub: acak([0, 1]), tempatId: g.tempatId }, masuk: teks(), pulang: teks(), nis: teks() }));
  const rek = daftar().map((g) => ({ g: { sid: g.sid, stub: acak([0, 1]), tempatId: g.tempatId }, nis: teks(), nama: teks(), kelas: teks(), r: { hadir: 1, izin: 2, sakit: 3, alpa: 4, luar: 5 }, jurnal: 2, cek: 1, nilai: acak([null, undefined, 0, 88]) }));
  const peran = acak(['admin', 'guru', 'hubin']), staf = !!acak([0, 1]), lihat = !!acak([0, 1]), aktif = acak([0, 2]), total = acak([0, 5]), kosong = acak(['', 'k']);
  return (kode) => {
    const c = {
      pkNm: (o) => o.nama || '(siswa)', pkKl: (o) => o.kelas || '', pkTempatNama: (id) => 'T-' + id, pkUser: (id) => (id === 'g1' ? { nama: 'Zed' } : null), pkTglRingkas: (t) => 'tgl ' + t,
      PK_HARI: [['12345', 'Sen-Jum'], ['123456', 'Sen-Sab']], PK_CEK: [['a', 'A'], ['b', 'B']], PK_TIPE: { masuk: 'Masuk' }, pkPksStatus: (t) => ['ok', t.pks || '-'],
      pkList: () => [{ tempatId: '1', status: 'aktif' }, { tempatId: '2', status: 'selesai' }], pkTerisiJalan: (id) => (id === '3' ? 0 : 1),
      pkKunjunganAkhir: (id) => (id === '1' ? { tanggal: '10' } : id === '2' ? { tanggal: '90' } : null), pkHariSejak: (t) => +t,
      esc: (s) => String(s).replace(/"/g, '&quot;').replace(/</g, '&lt;'), pkAksi: (k, id) => '<div>' + k + id + '</div>', pkThumb: (o) => 'f' + o.id, pkTandaAbsen: (o) => 't' + o.id,
      pkPeriodeTeks: (g) => 'p' + g.mulai, pkNilaiAkhir: (x) => (x.tp4 === '' ? null : x.tp4), pkPredikat: (v) => 'P' + v, pkRekap: () => ({ sakit: 1, izin: 2, alpa: 3 }),
      pkCekOf: (sid) => (sid === 's1' ? { items: { a: 1 } } : sid === 's2' ? {} : null), pkToday: () => '2026-12-23', pkBolehTempatkan: () => peran !== 'guru', isStaff: () => staf, actRole: () => peran, isLihat: () => lihat,
      pkoAbsenHari: () => harian,
      PK: { kq: { 1: 'isian' }, _tempat: { T: L, kosong }, _tugas: { G: L, kosong }, _absen: { A: L, blm, total, aktif }, _jurnal: { J: L, kosong }, _kunjungan: { K: L, kosong }, _nilai: { N: L, kosong }, _cek: { G: L, kosong }, _rekap: rek },
    };
    vm.createContext(c); vm.runInContext(baca('../js/pkl-inti.js') + '\n' + kode, c);
    return NAMA.map((f) => JSON.stringify(c[f]()));
  };
}
const lama = baca('./_pkl-tab-lama.js'), baru = alat + NAMA.map(fungsi).join('');
const N = 3000;
for (let n = 0; n < N; n++) { const jalan = uji(n); const A = jalan(baru), B = jalan(lama); NAMA.forEach((f, i) => assert.strictEqual(A[i], B[i], 'beda ' + f + ' pada keadaan ' + n)); }
console.log('susunan tab PKL: ' + N + ' keadaan sama dengan kode lama');

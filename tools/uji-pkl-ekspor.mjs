/* Uji pembanding isi tabel ekspor PKL: ekspor.ts (lewat js/pkl-inti.js) lawan salinan beku JS lama. node tools/uji-pkl-ekspor.mjs */
import sumber from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const io = sumber('io');
const env = io.slice(io.indexOf('function pkoEnv(){'), io.indexOf('function pkoEkspor(tab){'));
let benih = 7; const acak = (n) => (benih = (benih * 48271) % 2147483647) % n;
const pilih = (...a) => a[acak(a.length)];
const teks = () => pilih('', 'A', 'Budi "B"', undefined, 'é – panjang');
const angka = () => pilih('', 0, 80.5, undefined, null, 100);
const hadir = () => ({ hadir: acak(9), izin: acak(3), sakit: acak(3), alpa: acak(3), luar: acak(3) });
const baris = (i) => ({
  id: 'i' + i, sid: pilih('s1', 's2', 'x'), tempatId: pilih('t1', '', undefined), guruId: pilih('g', '', undefined), guruNama: teks(), nama: teks(), kelas: teks(),
  status: pilih('aktif', 'selesai', '', 'lain'), tanggal: pilih('2026-12-01', '2026-12-22'), jam: teks(), tipe: pilih('masuk', 'izin', 'aneh'), lokasi: pilih('ya', 'tidak', ''), jarak: angka(),
  foto: teks(), fotoAda: pilih(true, false), cat: teks(), catGuru: teks(), catInstr: teks(), bidang: teks(), alamat: teks(), kota: teks(), instruktur: teks(), instrTelp: teks(), kuota: pilih(0, 3, undefined),
  pksSelesai: teks(), mulai: teks(), selesai: teks(), unit: teks(), uraian: teks(), verif: pilih('guru', 'keduanya', '', undefined), diberi: teks(), kendala: teks(), mode: pilih('daring', 'luring'), temuan: teks(), tindak: teks(),
  tp1: angka(), tp2: angka(), tp3: angka(), tp4: angka(), g: { stub: pilih(true, false), tempatId: 't1' }, d: '2026-12-22', nis: teks(), masuk: teks(), pulang: teks(), r: hadir(), jurnal: acak(9), cek: acak(12), nilai: pilih(null, 0, 88), guru: teks(),
});
const TAB = ['tempat', 'tugas', 'absen', 'jurnal', 'kunjungan', 'nilai', 'cek', 'rekap', 'ngawur'];
let jumlah = 0;
for (let k = 0; k < 3000; k++) {
  const tab = TAB[k % TAB.length], L = Array.from({ length: acak(4) }, (_, i) => baris(i)), A = Array.from({ length: acak(3) }, (_, i) => baris(i + 9));
  const t = baris(99), r = hadir(), ft = pilih('', '2026-12-01'), saring = teks() || '', u = pilih(null, { nama: 'U', kelas: 'XII' }), v = pilih(null, 90), m = pilih(null, 0, 4), kj = pilih(null, { tanggal: '2026-11-02' }), ya = acak(2);
  A.forEach((a) => { a.tanggal = ft || '2026-12-22'; a.uji = pilih(true, false); });
  const c = {
    PK: { ft }, PK_TIPE: { masuk: 'Masuk', izin: 'Izin' }, PK_CEK: Array.from({ length: 11 }, (_, i) => ['c' + i, 'C' + i]), PKO_PENDEK: Array.from({ length: 11 }, (_, i) => 'P' + i),
    pkoList: () => L, pkoSaringTeks: () => saring, pkoKode: () => 'medina', pkToday: () => '2026-12-22', pkTP: () => ['a', 'b', 'c', 'd'], pkTgl: (x) => 'tgl ' + x, pkTglHari: (x) => 'hari ' + x, pkUser: () => u,
    pkoNis: () => '001', pkNm: (x) => 'nm ' + x.sid, pkKl: (x) => 'kl ' + x.sid, pkTempatNama: (x) => 'tp ' + x, pkoKota: (x) => 'kota ' + x, pkoGuruNama: (g) => g.guruNama || '', pkoStatusTeks: (s) => 's ' + s,
    pkTerisi: () => 2, pkPksStatus: () => ['ok', 'Berlaku'], pkKunjunganAkhir: () => kj, pkSaring: (_, d) => ({ list: d }), pkListSaya: () => A.slice(), pkSelisihMnt: () => m, pkTugasSiswa: () => pilihTetap,
    pkNilaiAkhir: () => v, pkPredikat: (x) => (x == null ? '' : 'B'), pkRekap: () => r, pkoCekItem: () => !!ya,
  };
  const pilihTetap = ya ? t : null;
  vm.createContext(c);
  const jalan = (kode) => { vm.runInContext(kode, c); return JSON.stringify(c.pkoTabel(tab)); };
  // v99: catatan kaki rekap sengaja berubah (hari kerja tiap bengkel)
  const lama = jalan(baca('./_pkl-ekspor-lama.js')).replace('hari kerja Senin-Jumat sejak mulai PKL', 'hari kerja tiap bengkel sejak mulai PKL sampai kemarin');
  const baru = jalan(baca('../js/pkl-inti.js') + '\n' + env);
  assert.strictEqual(baru, lama, 'tab ' + tab + ', kasus ' + k); jumlah++;
}
console.log('uji-pkl-ekspor: ' + jumlah + ' keadaan sama dengan JS lama');

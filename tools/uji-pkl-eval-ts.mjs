// Pembanding: arHitung baru (lewat PklInti) sama dengan salinan JS lama (tools/_arsip-hitung-lama.js).
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const baru = baca('../js/arsip-absen.js'), lama = baca('_arsip-hitung-lama.js');
function dunia(kode) {
  const c = { D: { absen: [] }, S: { users: [], observasi: [] }, document: { addEventListener() {} } };
  c.pkList = (k) => (k === 'absenkelas' ? [] : c.D.absen); c.pkNm = (a) => 'N' + a.sid.slice(1) % 3; c.pkKl = (a) => 'K' + a.sid; c.abPay = (r) => ({ rows: r.rows });
  vm.createContext(c); vm.runInContext(baca('../js/pkl-inti.js'), c); vm.runInContext(kode, c);
  return c;
}
const A = dunia(baru), B = dunia(lama);
let s = 7; const acak = (n) => (s = (s * 48271) % 2147483647) % n;
const tgl = () => '2027-03-' + String(1 + acak(21)).padStart(2, '0');
const id = () => 's' + acak(7);
const bersih = (L) => JSON.stringify(L.map((x) => [x.nama, x.kelas, x.H, x.S, x.I, x.A].join()).sort());
for (let i = 0; i < 4000; i++) {
  const data = {
    absen: Array.from({ length: acak(20) }, () => ({ sid: id(), tanggal: tgl(), tipe: ['masuk', 'pulang', 'izin', 'sakit', 'lain'][acak(5)], uji: !acak(8) })),
    users: ['s0', 's1', 's2', 's3', 's4'].map((u, n) => ({ id: u, nama: 'N' + (n % 3), kelas: n ? 'XI' : undefined })),
    obs: Array.from({ length: acak(6) }, () => ({ tipe: acak(6) ? 'absen' : 'x', kategori: acak(6) ? 'hadir' : 'x', tanggal: tgl(),
      rows: Object.fromEntries(Array.from({ length: acak(6) }, () => [id(), { s: ['H', 'S', 'I', 'A'][acak(4)] }])) })),
  };
  // Salinan lama menghitung per sesi; dibandingkan hanya pada data satu sesi per tanggal (hitung ganda diuji di uji-absensi).
  data.obs = data.obs.filter((o, n, L) => L.findIndex((x) => x.tanggal === o.tanggal) === n);
  const sn = ['2027-03-01', '2027-03-08', '2027-03-15'][acak(3)];
  for (const c of [A, B]) { c.D.absen = data.absen; c.S.users = data.users; c.S.observasi = data.obs; }
  for (const j of ['pkl', 'harian']) assert.equal(bersih(A.ArsipAbsen.hitung(j, sn)), bersih(B.arHitung(j, sn)), `${i} ${j}`);
  const t = tgl(); assert.equal(A.ArsipAbsen.senin(t), B.arSenin(t)); assert.equal(A.ArsipAbsen.akhir(t), B.arAkhir(t)); assert.equal(A.ArsipAbsen.senin(), B.arSenin());
}
console.log('Evaluasi mingguan: 4.000 keadaan sama (harian dan PKL)');

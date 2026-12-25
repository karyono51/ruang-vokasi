/* Pembanding tahap 6 bagian 2 lawan salinan beku JS lama. */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
import { pklSemua } from './_ts-pkl.mjs';
const fungsi = (js, n) => {
  const a = js.indexOf('function ' + n + '('); assert(a >= 0, n);
  const b = js.slice(a, js.indexOf('\n', a));
  return (b.endsWith('}') && b.split('{').length === b.split('}').length ? b : js.slice(a, js.indexOf('\n}\n', a) + 2)) + '\n';
};
const NAMA = ['pkSedangPkl', 'pkMasaPkl', 'pkAdaBimbingan', 'pkOptKoreksi', 'pkKoreksiData', 'pkSuratBuka'];
const kode = (f) => 'var suratBaru = null;\n' + NAMA.map((n) => fungsi(f.endsWith('js/pkl.js') ? pklSemua() : baca(f), n)).join('');
const inti = baca('../js/pkl-inti.js');
let biji = 7;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
const tgl = () => acak(['', '2026-12-01', '2026-12-24', '2027-01-05']);
const data = () => ({ id: acak(['a', 'b']), sid: acak(['s1', 's2']), guruId: acak(['g1', 'g2', '']), tempatId: acak(['t1', '']), status: acak(['aktif', 'selesai', 'dibatalkan']), mulai: tgl(), selesai: tgl(), tanggal: tgl(), tipe: acak(['masuk', 'alpa', 'x']), nama: acak(['', 'Budi Ani']), cat: acak(['', 'c']), data: acak(['', 'data:lama']), pksFile: acak(['', 'data:x', 'drive:1', 'lain']) });
const jalan = (js, o) => {
  const log = [], c = vm.createContext({
    S: { user: { id: 'g1' } }, PK_KOREKSI: [['masuk', 'Hadir'], ['alpa', 'Alpa']],
    pkList: (k) => o[k], pkTugasSiswa: (s) => o.tugas.find((t) => t.sid === s) || null, pkToday: () => '2026-12-24', pkSiswaBukanXII: () => o.bukan,
    pkTempatSaya: () => o.saya, isLihat: () => o.lihat, pkNm: (g) => 'n' + g.sid, pkTempatNama: (i) => 't' + i, pkO: (v, l, k) => [v, l, k || ''],
    pkSlug: (n) => String(n || '').replace(/ /g, '-'), ldCall: o.drive ? () => 0 : undefined, toast: (m) => log.push(m),
    pkBukaPdf: (d, n) => log.push([d, n || '']), pkRepoDrive: (p) => { log.push(p); return { then: () => ({ catch: () => 0 }) }; },
  });
  vm.runInContext(inti + js, c);
  return JSON.stringify([c.pkSedangPkl(o.sid, o.t), c.pkMasaPkl(o.sid, o.t), c.pkAdaBimbingan(), c.pkOptKoreksi(), c.pkKoreksiData(o.t), c.pkSuratBuka(o.surat), log]);
};
const baru = kode('../js/pkl.js'), lama = kode('./_pkl-lanjut6-lama.js');
const daftar = () => Array.from({ length: acak([0, 1, 4]) }, data);
for (let n = 0; n < 1500; n++) {
  const o = { tugas: daftar(), koreksi: daftar(), sid: acak(['s1', 's2']), t: tgl(), bukan: acak([true, false]), saya: acak([null, {}]), lihat: acak([true, false]), drive: acak([true, false]), surat: acak([null, data()]) };
  assert.strictEqual(jalan(baru, o), jalan(lama, o), 'kasus ' + n);
}
const c = vm.createContext({}); vm.runInContext(inti, c);
for (const jam of ['06:00', '16:00', '23:00']) for (const akhir of [null, 'h', 'k']) for (const p of [true, false])
  assert.strictEqual(c.PklInti.lanjut.waktunyaIngat(p, jam, () => '16:00', akhir, 'h'), !(!p || jam < '16:00' || akhir === 'h'));
console.log('uji-pkl-tahap6b: lolos');

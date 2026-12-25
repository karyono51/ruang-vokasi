/* Pembanding tahap 6 bagian 3 lawan salinan beku JS lama. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const fungsi = (js, n) => {
  let i = js.indexOf('function ' + n + '('), h = 0, b = ''; assert(i >= 0, n);
  for (const l of js.slice(i).split('\n')) { b += l + '\n'; h += l.split('{').length - l.split('}').length; if (!h) break; }
  return b;
};
const N = ['pkBandingNis', 'pkAbsId', 'pkSlug', 'pkJam', 'pkHariSejak', 'pkOptSiswa', 'pkOptGuru'];
const inti = baca('../js/pkl-inti.js'), lama = baca('./_pkl-bagian3-lama.js'), baru = pklSemua();
let biji = 11;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
const siswa = () => ({ id: acak(['s1', 's2', 's3']), nama: acak(['Ani', 'Édi Ö', '']), kelas: acak(['', 'XII-1', 'XII-2']), nis: acak(['', '12', '9', '12.3']) });
const jalan = (js, o) => {
  const c = vm.createContext({
    uid: () => 'u', pkToday: () => '2026-12-24', pkSidSaya: () => o.sy, pkSiswaAll: () => o.siswa, pkPeserta: (u) => u.id !== o.luar,
    pkList: () => o.nilai, pkNilaiAkhir: (n) => n.v, pkTugasSiswa: (s) => o.tugas[s] || null, pkAktifTugas: (s) => o.aktif[s] || null,
    pkTempatNama: (i) => 't' + i, pkUser: (i) => (i === 's3' ? null : { nama: 'x', kelas: o.kl }), pkGuruPilihan: () => o.siswa,
    pkBimbing: (i) => (i === 's1' ? 2 : 0), pkO: (v, l, k, d) => [v, l, k ?? '', !!d], pkG: (g, l) => [g, l],
  });
  vm.runInContext(inti + N.map((n) => fungsi(js, n)).join(''), c);
  return JSON.stringify([Math.sign(c.pkBandingNis(o.a, o.b)), c.pkAbsId(o.sid, o.tgl, o.tipe), c.pkSlug(o.a.nama + ' -Z', 5), c.pkJam(o.ts),
    c.pkHariSejak(o.tgl), c.pkOptSiswa(o.ctx, o.f), c.pkOptGuru(o.f)]);
};
for (let i = 0; i < 2000; i++) {
  const t = () => acak([undefined, { tempatId: 'a' }]);
  const o = { a: siswa(), b: siswa(), sid: acak(['s1', 'a b', '']), tgl: acak(['', '2026-12-01', 'x']), tipe: acak(['masuk', 'pulang', 'izin', 'sakit', 'alpa']),
    ts: acak([1798070000000, 1798100000000]), siswa: Array.from({ length: acak([0, 1, 3]) }, siswa), sy: acak([null, {}, { s1: 1 }]), luar: acak(['', 's2']),
    nilai: acak([[], [{ sid: 's1', v: 80 }], [{ sid: 's2', v: null }]]), tugas: { s1: t(), s2: t() }, aktif: { s1: t(), s2: t() }, kl: acak(['', 'XII']),
    ctx: acak(['nilai', 'tugas']), f: acak([null, {}, { id: 'i', sid: 's1' }, { sid: 's3' }, { sid: 'z' }]) };
  assert.strictEqual(jalan(baru, o), jalan(lama, o), 'kasus ' + i);
}
console.log('uji-pkl-bagian3: 2000 kasus sama');

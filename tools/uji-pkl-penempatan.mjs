/* Pembanding aturan penempatan: penempatan.ts lawan salinan beku JS lama, data acak berbiji tetap. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const LAMA = "function lamaTugasSiswa(sid){var L=pkList('tugas').filter(function(t){return t.sid===sid&&t.status!=='dibatalkan'});return L.filter(function(t){return t.status!=='selesai'})[0]||L[0]||null}\nfunction lamaPksStatus(t){\n if(!t.pks&&!t.pksMitra)return ['bad','Perjanjian belum diisi'];\n if(t.pksSelesai&&t.pksSelesai<pkToday())return ['bad','Perjanjian berakhir'];\n return ['ok','Perjanjian berlaku'];\n}\nfunction lamaKunjunganAkhir(tid){var L=pkList('kunjungan').filter(function(k){return k.tempatId===tid}).sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))});return L[0]||null}\nfunction lamaTerisi(tid,exc){return pkList('tugas').filter(function(t){return t.tempatId===tid&&t.status==='aktif'&&t.id!==exc}).length}\nfunction lamaBimbing(gid,exc){return pkList('tugas').filter(function(t){return t.guruId===gid&&t.status==='aktif'&&t.id!==exc}).length}\nfunction lamaMasukMalam(sid){\n var A=pkList('absen').filter(function(x){return x.sid===sid}),t=pkToday();\n if(A.some(function(x){return x.tanggal===t&&x.tipe==='masuk'}))return null;\n return A.filter(function(m){return m.tipe==='masuk'&&!m.koreksi&&m.tanggal<t&&Date.now()-m.ts<18*3600000&&!A.some(function(p){return p.tipe==='pulang'&&p.tanggal===m.tanggal})})[0]||null;\n}\n";
let D, biji = 7;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
const c = { pkList: (k) => D[k], pkToday: () => '2026-12-23', Date: { now: () => 1000 * 3600000 } };
vm.createContext(c);
const baru = pklSemua().split('\n').filter((l) => /^function pk(TugasSiswa|PksStatus|KunjunganAkhir|Terisi|Bimbing|MasukMalam)\(/.test(l)).join('\n');
vm.runInContext([baca('../js/pkl-inti.js'), baru, LAMA].join('\n'), c);
const sid = ['a', 'b'], tgl = ['2026-12-22', '2026-12-23', '2026-12-10'];
for (let n = 0; n < 1500; n++) {
  const banyak = (f) => Array.from({ length: acak([0, 1, 2, 4]) }, f);
  D = { tugas: banyak(() => ({ id: acak(['1', '2']), sid: acak(sid), tempatId: acak(sid), guruId: acak(sid), status: acak(['aktif', 'selesai', 'dibatalkan', undefined]) })),
    kunjungan: banyak(() => ({ tempatId: acak(sid), tanggal: acak(tgl) })),
    absen: banyak(() => ({ sid: acak(sid), tanggal: acak(tgl), tipe: acak(['masuk', 'pulang']), koreksi: acak([0, 0, 1]), ts: acak([999, 990, 970]) * 3600000 })) };
  const t = { pks: acak(['', 'x']), pksMitra: acak(['', 'y']), pksSelesai: acak(['', ...tgl, '2027-01-01']) };
  for (const [f, a] of [['TugasSiswa', ['a']], ['PksStatus', [t]], ['KunjunganAkhir', ['a']], ['Terisi', ['a', '1']], ['Bimbing', ['a', '1']], ['MasukMalam', ['a']]])
    assert.strictEqual(JSON.stringify(c['pk' + f](...a)), JSON.stringify(c['lama' + f](...a)), f);
}
console.log('OK 1500 data acak aturan penempatan sama');

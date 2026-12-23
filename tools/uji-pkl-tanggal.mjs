/* Pembanding format tanggal jurnal mingguan: tanggal.ts lawan salinan beku JS lama. */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const LAMA = "function lamaTglPendek(s){var d=new Date(s+'T00:00:00');return isNaN(d.getTime())?String(s):d.toLocaleDateString('id-ID',{day:'numeric',month:'short'})}\nfunction lamaTglPanjang(s){var d=new Date(s+'T00:00:00');return isNaN(d.getTime())?String(s):d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}\nfunction lamaHariTgl(s){var d=new Date(s+'T00:00:00');return isNaN(d.getTime())?String(s):PKMG_HARI[d.getDay()]+', '+d.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}\nfunction lamaAwal(sid){\n var tg=pkTugasSiswa(sid),J=pkJurnalSiswa(sid);\n return (tg&&tg.mulai)||(J[0]&&J[0].tanggal)||pkToday();\n}\nfunction lamaTinggi(n){return Math.min(26,Math.floor(132/n))}\n";
let k;
const c = { PKMG_HARI: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], pkTugasSiswa: () => k.tg, pkJurnalSiswa: () => k.J, pkToday: () => '2026-12-23' };
vm.createContext(c);
const baru = baca('../js/pkl-mingguan.js').split('\n').filter((l) => /^function pkmg(TglPendek|TglPanjang|HariTgl|Awal|Tinggi)\(/.test(l)).join('\n');
vm.runInContext([baca('../js/pkl-inti.js'), baru, LAMA].join('\n'), c);
let n = 0;
for (const s of ['2026-12-23', '2027-01-01', '2026-02-28', '', 'x']) for (const f of ['TglPendek', 'TglPanjang', 'HariTgl']) { assert.strictEqual(c['pkmg' + f](s), c['lama' + f](s)); n++; }
for (const tg of [null, {}, { mulai: '2026-12-01' }]) for (const J of [[], [{ tanggal: '2026-12-10' }]]) { k = { tg, J }; assert.strictEqual(c.pkmgAwal('s'), c.lamaAwal('s')); n++; }
for (const h of [1, 5, 6, 7]) { assert.strictEqual(c.pkmgTinggi(h), c.lamaTinggi(h)); n++; }
console.log('OK', n, 'keadaan tanggal mingguan sama');

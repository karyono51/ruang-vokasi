/* Pembanding pilihan tempat PKL: pilihan.ts lawan salinan beku JS lama, data acak berbiji tetap. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const LAMA = "function lama(ctx,f){\n var exc=ctx==='tugas'&&f&&f.id||'',A=[],B=[],C=[];\n (ctx==='kunjungan'&&pkTempatSaya()||pkList('tempat')).slice().sort(pkUrutNama).forEach(function(t){\n  var n=pkTerisi(t.id,exc),nj=pkTerisiJalan(t.id,exc),kuota=+t.kuota||0,isi=n+(kuota?'/'+kuota:'')+' siswa',ps=pkPksStatus(t),k=pkKunjunganAkhir(t.id),h=k?pkHariSejak(k.tanggal):null;\n  if(ctx==='tugas'){\n   var penuh=!!kuota&&n>=kuota;\n   (penuh?B:A).push(pkO(t.id,t.nama,[t.kota,isi,ps[0]==='bad'?ps[1]:''].filter(Boolean).join(' \u00b7 '),penuh));\n  }else{\n   (nj?(h==null||h>30?A:B):C).push(pkO(t.id,t.nama,[t.kota,isi,k?'Terakhir dimonitor '+h+' hari lalu':'Belum pernah dimonitor'].filter(Boolean).join(' \u00b7 ')));\n  }\n });\n return [pkO('','(pilih tempat PKL)')].concat(ctx==='tugas'?[pkG('Masih ada kuota',A),pkG('Kuota penuh',B)]:[pkG('Perlu monitoring (lebih dari 30 hari)',A),pkG('Sudah dipantau',B),pkG('Belum ada siswa aktif',C)]);\n}\n";
let T, S, saya, biji = 11;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
const c = { pkList: () => T, pkTempatSaya: () => saya, pkTerisi: (id) => S[id].n, pkTerisiJalan: (id) => S[id].j, pkPksStatus: (t) => S[t.id].p,
  pkKunjunganAkhir: (id) => S[id].k, pkHariSejak: (x) => x, pkUrutNama: (a, b) => String(a.nama).localeCompare(String(b.nama), 'id'),
  pkO: (v, l, ket, off) => [v, l, ket, off], pkG: (j, isi) => [j, isi] };
vm.createContext(c);
const src = pklSemua(), i = src.indexOf('function pkOptTempat(');
vm.runInContext([baca('../js/pkl-inti.js'), src.slice(i, src.indexOf('\n}\n', i) + 3), LAMA].join('\n'), c);
for (let n = 0; n < 800; n++) {
  T = Array.from({ length: acak([0, 1, 3, 5]) }, (_, x) => ({ id: 't' + x, nama: acak(['B', 'A', 'C']), kota: acak(['', 'Bandung']), kuota: acak([0, 2, '3', undefined]) }));
  S = Object.fromEntries(T.map((t) => [t.id, { n: acak([0, 2, 3]), j: acak([0, 1]), p: acak([['ok', 'x'], ['bad', 'Habis']]), k: acak([null, { tanggal: 5 }, { tanggal: 40 }, { tanggal: null }]) }]));
  saya = acak([null, T.slice(0, 1)]);
  for (const ctx of ['tugas', 'kunjungan']) for (const f of [null, { id: 'z' }]) assert.strictEqual(JSON.stringify(c.pkOptTempat(ctx, f)), JSON.stringify(c.lama(ctx, f)));
}
console.log('OK 800 data acak pilihan tempat sama');

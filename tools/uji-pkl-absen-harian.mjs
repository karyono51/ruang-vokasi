/* Pembanding absen harian: versi baru lawan salinan beku JS lama, data acak berbiji tetap. */
import sumber from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const LAMA = "function lama(){\n var d=PK.ft||pkToday(),F=PK.flt.absen||{},A=pkListSaya('absen').filter(function(x){return x.tanggal===d&&!x.uji}),akt={},sS=pkSidSaya(),R0=pkRosterSiswa().filter(function(u){return !sS||sS[u.id]});\n pkListSaya('tugas').filter(function(g){return g.status==='aktif'}).forEach(function(g){akt[g.sid]=g});\n /* seluruh siswa kelas (termasuk yang belum ditempatkan atau belum absen), tanpa akun contoh \"Siswa\", urut NIS */\n var G=R0.map(function(u){return akt[u.id]||{sid:u.id,nama:u.nama,kelas:u.kelas,sekolah:u.sekolah||'',tempatId:'',status:'',stub:true}});\n Object.keys(akt).forEach(function(k){if(!R0.some(function(u){return u.id===k})&&akunTampilNama(pkNm(akt[k])))G.push(akt[k])});\n return G.filter(function(g){return (!F.tempat||g.tempatId===F.tempat)&&(!F.kelas||pkKl(g)===F.kelas)&&(!F.siswa||g.sid===F.siswa)}).map(function(g){\n  var mine=A.filter(function(x){return x.sid===g.sid}),pick=function(tp){return mine.filter(function(x){return x.tipe===tp})[0]||null},m=pick('masuk'),p=pick('pulang'),iz=pick('izin'),sk=pick('sakit');\n  var selesaiSiswa=g.stub&&pkList('tugas').some(function(x){return x.sid===g.sid&&x.status==='selesai'}),\n    /* di luar masa PKL penempatannya, siswa tidak dihitung \"Belum absen\" */\n    st=iz?'Izin':sk?'Sakit':m?'Hadir':selesaiSiswa||(!g.stub&&g.selesai&&d>g.selesai)?'Selesai':(!g.stub&&g.mulai&&d<g.mulai)?'Belum mulai':pkMasukKerja(d,pkHariTempat(g.tempatId))?'Belum absen':'Libur',lok=m?(m.lokasi==='ya'?'Di lokasi':m.lokasi==='tidak'?'Di luar lokasi'+(m.jarak!=null?' \u00b1'+m.jarak+' m':''):'Tidak diketahui'):'';\n  return {g:g,d:d,nis:pkNisSiswa(pkUser(g.sid)),nama:pkNm(g),kelas:pkKl(g),masuk:m?m.jam||'':'',pulang:p?p.jam||'':'',status:st,lokasi:lok,cat:[m,iz,sk].filter(Boolean).map(function(x){return x.cat||''}).filter(Boolean).join('; ')};\n }).sort(pkBandingNis);\n}\n";
let D, biji = 3;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
const c = { PK: {}, pkToday: () => '2026-12-23', pkListSaya: (k) => D[k], pkList: (k) => D[k], pkSidSaya: () => D.saya, pkRosterSiswa: () => D.R, akunTampilNama: (n) => n !== 'c',
  pkNm: (g) => g.nama || g.sid, pkKl: (g) => g.kelas || '', pkUser: (s) => s, pkNisSiswa: (s) => 'n' + s, pkMasukKerja: (d, h) => h, pkHariTempat: (t) => t === 'x', pkBandingNis: (a, b) => String(a.nis).localeCompare(String(b.nis)) };
vm.createContext(c);
const js = sumber('io'), i = js.indexOf('function pkoAbsenHari(');
vm.runInContext([baca('../js/pkl-inti.js'), js.slice(i, js.indexOf('\n}\n', i) + 3), LAMA].join('\n'), c);
const sid = ['a', 'b', 'c'], tgl = ['', '2026-12-01', '2026-12-31'];
for (let n = 0; n < 2000; n++) {
  const banyak = (f) => Array.from({ length: acak([0, 1, 3, 6]) }, f);
  D = { saya: acak([null, { a: 1, b: 1 }]), R: banyak(() => ({ id: acak(sid), nama: 'u', kelas: acak(['XI', 'XII']), sekolah: acak(['', 'DF']) })),
    tugas: banyak(() => ({ sid: acak(sid), nama: acak(['t', 'c']), kelas: 'XII', tempatId: acak(['x', 'y']), status: acak(['aktif', 'selesai']), mulai: acak(tgl), selesai: acak(tgl) })),
    absen: banyak(() => ({ sid: acak(sid), tanggal: acak(['2026-12-23', '2026-12-22']), uji: acak([0, 0, 1]), tipe: acak(['masuk', 'pulang', 'izin', 'sakit']), jam: acak(['', '07:00']), lokasi: acak(['ya', 'tidak', '']), jarak: acak([null, 5]), cat: acak(['', 'k']) })) };
  c.PK = { ft: acak(['', '2026-12-22']), flt: { absen: acak([{}, { tempat: 'x' }, { kelas: 'XII' }, { siswa: 'a' }]) } };
  assert.strictEqual(JSON.stringify(c.pkoAbsenHari()), JSON.stringify(c.lama()));
}
console.log('OK 2000 data acak absen harian sama');

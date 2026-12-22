/* Uji pembanding aturan hitung PKL: aturan.ts (lewat js/pkl-inti.js) lawan salinan beku JS lama. node tools/uji-pkl-aturan.mjs */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const c = vm.createContext({});
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8'), c);
const L = vm.createContext({});
vm.runInContext(`
function pkIso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function tglLibur(teks){var out=[];String(teks||'').split(/\\n|;/).forEach(function(b){var m=b.match(/\\d{4}-\\d{2}-\\d{2}/g);if(!m)return;
 var d=new Date(m[0]+'T00:00:00'),e=new Date((m[1]||m[0])+'T00:00:00');for(var n=0;d<=e&&n<62;n++,d.setDate(d.getDate()+1))out.push(pkIso(d))});return out}
function masukKerja(tgl,jadwal){var j=String(jadwal||'12345').split('|');return j[0].indexOf(new Date(tgl+'T00:00:00').getDay())>-1&&(j[1]||'').indexOf(tgl)<0}
function hariKerja(a,b,hari){if(!a||!b||b<a)return 0;var n=0,d=new Date(a+'T00:00:00'),e=new Date(b+'T00:00:00');for(;d<=e;d.setDate(d.getDate()+1)){if(masukKerja(pkIso(d),hari))n++}return n}
function rekap(t,A,tdy,hr){var from=t&&t.mulai||'',to=t&&t.selesai&&t.selesai<tdy?t.selesai:tdy;
 if(from)A=A.filter(function(x){return x.tanggal>=from&&x.tanggal<=to});
 function hari(tp){var s={};A.filter(function(x){return x.tipe===tp}).forEach(function(x){s[x.tanggal]=1});return Object.keys(s)}
 var h=hari('masuk'),iz=hari('izin'),sk=hari('sakit'),ada={};h.concat(iz,sk).forEach(function(x){ada[x]=1});
 var hk=from?hariKerja(from,to,hr):0,kmrn=(function(){var d=new Date(tdy+'T00:00:00');d.setDate(d.getDate()-1);return pkIso(d)})(),akhir=to>=tdy?kmrn:to,
  alpa=from?Math.max(0,hariKerja(from,akhir,hr)-Object.keys(ada).filter(function(x){return x<=akhir&&masukKerja(x,hr)}).length):0;
 return {hadir:h.length,izin:iz.length,sakit:sk.length,alpa:alpa,hk:hk,luar:A.filter(function(x){return x.tipe==='masuk'&&x.lokasi==='tidak'}).length}}
function nilaiAkhir(n){if(!n)return null;var s=[1,2,3,4].map(function(i){return n['tp'+i]===''||n['tp'+i]==null?null:+n['tp'+i]}).filter(function(x){return x!==null&&!isNaN(x)});
 return s.length?Math.round(s.reduce(function(a,b){return a+b},0)/s.length*10)/10:null}
function predikat(v){return v==null?'':v>=90?'Sangat baik':v>=75?'Baik':v>=60?'Cukup':'Perlu bimbingan'}
`, L);
let benih = 7; const acak = (n) => (benih = (benih * 48271) % 2147483647) % n, pilih = (a) => a[acak(a.length)];
const tgl = () => new Date(Date.UTC(2026, 8, 1 + acak(200))).toISOString().slice(0, 10);
let n = 0;
const sama = (nama, ...arg) => { n++; assert.strictEqual(JSON.stringify(c.PklInti[nama](...arg)), JSON.stringify(L[nama](...arg)), nama + ' ' + JSON.stringify(arg)); };
for (let i = 0; i < 4000; i++) {
  const libur = pilih(['', tgl(), tgl() + ' sampai ' + tgl(), tgl() + ';' + tgl() + '\n libur', '2026-01-01 - 2027-01-01', 'tanpa tanggal']);
  sama('tglLibur', libur);
  const jadwal = pilih(['12345', '123456', '234560', '012346', '0123456', '', undefined]);
  const hr = (jadwal || '12345') + pilih(['', '|' + L.tglLibur(libur).join(','), '|' + tgl() + ',' + tgl()]);
  const a = tgl(), b = tgl();
  sama('masukKerja', a, pilih([hr, jadwal]));
  sama('hariKerja', pilih([a, '']), pilih([b, '']), hr);
  const tugas = pilih([null, {}, { mulai: a }, { mulai: a, selesai: b }, { mulai: '', selesai: b }]), hariIni = pilih([tgl(), a, b]);
  const absen = Array.from({ length: acak(30) }, () => ({ tanggal: pilih([tgl(), a, hariIni]), tipe: pilih(['masuk', 'masuk', 'pulang', 'izin', 'sakit']), lokasi: pilih(['ya', 'tidak', '?']) }));
  sama('rekap', tugas, absen, hariIni, hr);
  const nl = pilih([null, Object.fromEntries([1, 2, 3, 4].map((k) => ['tp' + k, pilih(['', null, undefined, 0, 59, 60, 74.95, 75, 89.99, 90, 100, '80', 'x', acak(1001) / 10])]))]);
  sama('nilaiAkhir', nl);
  sama('predikat', pilih([null, L.nilaiAkhir(nl), 59.9, 60, 75, 90]));
}
console.log('OK aturan PKL sama dengan JS lama: ' + n + ' perbandingan');

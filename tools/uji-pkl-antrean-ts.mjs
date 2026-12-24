// Pembanding: aturan antrean TypeScript sama dengan salinan JS lama
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const c = { S: { user: { id: 's1' } }, actRole: () => c.peran, Date: { now: () => 7 } };
vm.createContext(c);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8'), c);
vm.runInContext(`
function lamaPack(k,o){var rest={};Object.keys(o).forEach(function(x){if(['r','d','err','fotoAda','dibuat','pm'].indexOf(x)<0)rest[x]=o[x]});
 return {jenis:k,sekolah:String(o.sekolah||'').slice(0,8),nama:k==='tugas'?'':String(o.nama||o.judul||'').slice(0,200),ts:o.ts||Date.now(),oleh:String((S.user&&S.user.id)||'').slice(0,64),
  sid:String(o.sid||'').slice(0,64),tanggal:String(o.tanggal||'').slice(0,10),payload:JSON.stringify(rest)};}
function lamaParse(d){var o={};try{o=JSON.parse(d.payload||'{}')}catch(e){}
 o.id=d.$id;o.jenis=d.jenis;o.ts=d.ts;o.sid=d.sid||o.sid||'';o.tanggal=d.tanggal||o.tanggal||'';o.sekolah=d.sekolah||o.sekolah||'';if(d.$createdAt)o.dibuat=d.$createdAt;o.r=1;o.d=0;return o;}
function lamaBukan(o){var me=S.user&&S.user.id;if(!me||o.r)return false;if(o.pm)return o.pm!==String(me);
 return actRole()==='guru'&&!!o.sid&&o.sid!==String(me)&&!/^kr_/.test(String(o.id));}`, c);
let n = 0; const pilih = a => a[(n = (n * 48271 + 11) % 2147483647) % a.length];
for (let i = 0; i < 3000; i++) {
  const o = {}; for (const [k, v] of Object.entries({ id: ['a', 'kr_1', 'p_1'], sid: ['', 's1', 's2', 'x'.repeat(80)], nama: ['', 'Ana'], judul: ['', 'J'.repeat(300)], sekolah: ['', 'DF', 'MEDINA-PANJANG'], tanggal: ['', '2026-12-24T01'], ts: [0, 5], r: [0, 1], d: [0, 1], pm: ['', 's1', 's2'], err: ['', 'e'] })) if (pilih([0, 1, 1])) o[k] = pilih(v);
  c.peran = pilih(['guru', 'siswa', 'admin']); c.o = o; c.k = pilih(['tugas', 'jurnal', 'absen']);
  c.d = { $id: 'z', jenis: c.k, ts: 3, sid: o.sid, tanggal: o.tanggal, payload: pilih(['', '{rusak', JSON.stringify(o)]), $createdAt: pilih(['', 'x']) };
  for (const [a, b] of [['lamaPack(k,o)', 'PklInti.antrean.kemas(k,o,S.user.id)'], ['lamaParse(d)', 'PklInti.antrean.urai(d)'], ['lamaBukan(o)', 'PklInti.antrean.bukanMilik(o,S.user.id,actRole())']])
    assert.strictEqual(JSON.stringify(vm.runInContext(b, c)), JSON.stringify(vm.runInContext(a, c)), b);
}
console.log('OK antrean TS: 3000 keadaan sama');

// Pembanding: aturan muat TypeScript sama dengan salinan JS lama
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const c = {}; vm.createContext(c);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8'), c);
vm.runInContext(`
function boleh(inc,me,db,now,P,D){return !!(inc&&inc.u===me&&inc.db===db&&now-inc.full<P&&D.tugas&&(D.tugas.length+D.tempat.length>0||(inc.pt===0&&Object.keys(D).some(function(k){return D[k].length>0}))))}
function gab(a,s,i){var neu;if(i){neu=a.slice();s.forEach(function(o){var i=neu.findIndex(function(y){return y.id===o.id});if(i<0)neu.push(o);else if(neu[i].r&&!neu[i].d)neu[i]=o});}
 else{var keep=a.filter(function(x){return !x.r||x.d});neu=s.slice();keep.forEach(function(x){var i=neu.findIndex(function(y){return y.id===x.id});if(i<0)neu.push(x);else neu[i]=x});}return neu}
function tnd(l,mx,K,now){var ns=Object.assign({},l);K.forEach(function(c){ns[c]=mx[c]&&(!ns[c]||mx[c]>ns[c])?mx[c]:(ns[c]||now)});return ns}`, c);
let n = 1; const acak = m => (n = (n * 48271) % 2147483647) % m;
const daftar = () => Array.from({ length: acak(5) }, () => ({ id: 'i' + acak(6), r: acak(2), d: acak(2), v: acak(99) }));
const sama = (a, b) => assert.strictEqual(JSON.stringify(vm.runInContext(a, c)), JSON.stringify(vm.runInContext(b, c)), a);
for (let i = 0; i < 3000; i++) {
  c.a = daftar(); c.s = daftar(); c.i = !!acak(2);
  c.D = { tugas: daftar(), tempat: daftar(), absen: daftar() };
  c.inc = acak(5) ? { u: 'u' + acak(2), db: 'd' + acak(2), full: acak(20), pt: acak(2), s: {} } : null;
  const w = () => ['', '2026-01', '2026-02'][acak(3)];
  c.l = { x: w(), y: w() }; c.mx = { x: w(), y: w() };
  sama('PklInti.muat.gabung(a,s,i)', 'gab(a,s,i)');
  sama("PklInti.muat.bolehInkremental(inc,'u0','d0',20,10,D)", "boleh(inc,'u0','d0',20,10,D)");
  sama("PklInti.muat.tandaBaru(l,mx,['x','y'],'kini')", "tnd(l,mx,['x','y'],'kini')");
}
console.log('OK muat TS: 3000 keadaan sama');

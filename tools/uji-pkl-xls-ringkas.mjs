/* Pembanding rakit/ringkas/galat impor tempat: tempatXls.ts lawan salinan beku JS lama. */
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const c = { uid: () => 'u1', S: { user: { id: 'g' } } };
vm.createContext(c); vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js', import.meta.url), 'utf8') + '\n' + "function pkxRakit(it){\n var o=it.rec?Object.assign({},it.rec,it.p):Object.assign({id:uid(),negeri:'dalam',radius:200,dibuatOleh:(typeof S!=='undefined'&&S.user&&S.user.id)||''},it.p);\n if(!o.radius)o.radius=200;\n return o;\n}\nfunction pkxRingkas(h){\n var b=h.ok.filter(function(x){return x.baru}).length,u=h.ok.length-b,t=[];\n if(b)t.push(b+' tempat baru');if(u)t.push(u+' diperbarui');if(h.same)t.push(h.same+' tidak berubah');if(h.err.length)t.push(h.err.length+' ditolak');\n return t.join(', ');\n}\nfunction pkxGalat(h){\n return h.err.slice(0,6).map(function(x){return 'Baris '+x.line+': '+x.msg}).join('\\n')+(h.err.length>6?'\\n\u2026dan '+(h.err.length-6)+' lainnya':'');\n}\n", c);
const X = c.PklInti.xls; let n = 0;
for (const b of [0, 1, 3]) for (const u of [0, 2]) for (const same of [0, 4]) for (const e of [0, 2, 9]) {
  const h = { ok: [...Array(b).fill({ baru: true }), ...Array(u).fill({})], same, err: Array.from({ length: e }, (_, i) => ({ line: i + 2, msg: 'm' })) };
  assert.strictEqual(X.ringkas(h), c.pkxRingkas(h)); assert.strictEqual(X.galat(h), c.pkxGalat(h)); n++;
}
for (const it of [{ p: { nama: 'a' } }, { p: { radius: 0 } }, { rec: { id: 'x', radius: 50 }, p: { nama: 'b' } }, { rec: { id: 'y' }, p: {} }]) {
  assert.strictEqual(JSON.stringify(X.rakit(it, c.uid, 'g')), JSON.stringify(c.pkxRakit(it))); n++;
}
console.log('OK', n, 'keadaan impor tempat sama');

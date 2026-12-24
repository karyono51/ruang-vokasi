import fs from 'node:fs';import assert from 'node:assert';
const inti=new Function(fs.readFileSync('js/pkl-inti.js','utf8')+';return PklInti')();
const O=n=>(...a)=>[n,...a],tp=['a','b','c','d'];
const d={optSiswa:O('s'),optTempat:O('t'),optGuru:O('g'),optKoreksi:O('k'),optUntuk:O('u'),koreksi:[1],negeri:[2],hari:[3],status:[4],mode:[5],verif:[6]};
const lama=new Function('pkTP','pkOptSiswa','pkOptTempat','pkOptGuru','pkOptKoreksi','pkbOptUntuk','PK_KOREKSI','PK_NEGERI','PK_HARI','PK_STATUS','PK_MODE','PK_VERIF',fs.readFileSync('tools/_pkl-skema-lama.js','utf8')+';return pkSchema')
 (()=>tp,d.optSiswa,d.optTempat,d.optGuru,d.optKoreksi,d.optUntuk,d.koreksi,d.negeri,d.hari,d.status,d.mode,d.verif);
const rata=L=>L.map(x=>({...x,o:typeof x.o==='function'?x.o({id:1}):x.o}));
let n=0;
for(const k of ['koreksi','tempat','tugas','jurnal','info','jurnalcat','kunjungan','nilai','lain']){const a=rata(inti.skemaFormulir(k,{tp,...d}));assert.deepStrictEqual(a,rata(lama(k)),k);n+=a.length}
console.log('sama: 9 formulir,',n,'kolom');

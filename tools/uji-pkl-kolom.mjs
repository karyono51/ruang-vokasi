import fs from 'node:fs';import assert from 'node:assert';
const baru=new Function(fs.readFileSync('js/pkl-inti.js','utf8')+';return PklInti')();
const norm=l=>l||[],flat=l=>l,O=(v,l,ket)=>({v,l,ket});
let PK,S={user:{id:'g1'}},b;
const lama=new Function('pkNorm','pkFlat','pkO','pkField','pkToday','pkHanyaBimbingan','S','G',fs.readFileSync('tools/_pkl-kolom-lama.js','utf8').replace(/\bPK\./g,'G.PK.')+';return {pkKolom,pkDefault}');
const G={},L=lama(norm,flat,O,()=>'', ()=>'2026-12-24',()=>b,S,G);
const pick=a=>a[Math.random()*a.length|0];
for(let i=0;i<20000;i++){
 const fl={k:'x',l:'L',t:pick(['text','select','date']),r:pick([0,1]),o:[O('a','A','k'),O('b','B')],fb:pick([undefined,'f']),jd:pick([undefined,'j']),cari:pick([0,true])},v=pick([null,'','a','b','z',5]);
 assert.deepStrictEqual(baru.susunKolom({norm,datar:flat,opsi:O},fl,v,{}),L.pkKolom(fl,v,{}));
 const k=pick(['tempat','tugas','koreksi','info','jurnal','kunjungan','nilai']),u=pick(['','s1']),ft=pick(['','2026-12-01']);b=pick([true,false]);
 G.PK={ft,pesanUntuk:u};
 assert.deepStrictEqual(baru.nilaiAwal(k,{hariIni:'2026-12-24',guruSendiri:b?'g1':'',tanggalDipilih:ft,pesanUntuk:u}),L.pkDefault(k));
}
console.log('sama: 20000 keadaan');

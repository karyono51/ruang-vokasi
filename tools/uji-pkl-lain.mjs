// Pembanding: koreksi absen dan kalender jurnal, salinan JS lama lawan js/pkl-inti.js.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const c={};vm.createContext(c);
vm.runInContext(fs.readFileSync(new URL('../js/pkl-inti.js',import.meta.url),'utf8')+`
var H='2027-03-04';function pkToday(){return H}
function ymd(t){var d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function pkJamPulang(tp){var m=/(\\d{1,2})[.:](\\d{2})\\s*$/.exec(String(tp&&tp.jam||''));return m&&+m[1]<24&&+m[2]<60?('0'+m[1]).slice(-2)+':'+m[2]:'16:00'}
function pkIcs(g,tp,jadwal){
 var hari=jadwal.split('|')[0],libur=(jadwal.split('|')[1]||'').split(',').filter(Boolean);
 var jam=pkJamPulang(tp).replace(':','')+'00',mulai=g.mulai&&g.mulai>pkToday()?g.mulai:pkToday(),d=new Date(mulai+'T00:00:00');
 while(hari.indexOf(d.getDay())<0)d.setDate(d.getDate()+1);
 var by=hari.split('').map(function(x){return ['SU','MO','TU','WE','TH','FR','SA'][+x]}).join(','),tgl=ymd(d.getTime()).replace(/-/g,'');
 return [].concat(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ruang Vokasi//PKL//ID','BEGIN:VEVENT','UID:jurnal-'+g.id+'@ruang-vokasi','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\\.\\d+/,''),
  'DTSTART:'+tgl+'T'+jam,'DURATION:PT15M','RRULE:FREQ=WEEKLY;BYDAY='+by+(g.selesai?';UNTIL='+g.selesai.replace(/-/g,'')+'T235959':''),
  ]).concat(libur.length?['EXDATE:'+libur.map(function(x){return x.replace(/-/g,'')+'T'+jam}).join(',')]:[],['SUMMARY:Isi jurnal PKL','DESCRIPTION:Buka Ruang Vokasi\\\\, menu PKL\\\\, Tulis jurnal.','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Isi jurnal PKL','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR','']).join('\\r\\n');
}
function pkTerapkanKoreksi(A,K){
 var ganti={};K.forEach(function(k){ganti[k.sid+'|'+k.tanggal]=k});
 return A.filter(function(a){return !ganti[a.sid+'|'+a.tanggal]}).concat(K.filter(function(k){return k.tipe!=='alpa'}).map(function(k){
  return {id:k.id,sid:k.sid,nama:k.nama,kelas:k.kelas,sekolah:k.sekolah,tanggal:k.tanggal,tipe:k.tipe,cat:k.cat,olehNama:k.oleh,jam:'',ts:k.ts,lokasi:'?',koreksi:1,r:k.r}}));
}
`,c);
const P=c.PklInti.lain,ac=a=>a[Math.floor(Math.random()*a.length)],cap=s=>s.replace(/DTSTAMP:\w+/,'');
for(let i=0;i<3000;i++){
 const g={id:'g'+i,mulai:ac(['','2027-01-05','2027-04-01']),selesai:ac(['','2027-06-30'])},tp=ac([null,{},{jam:ac(['08.00-16.00','7:30 - 9.15','25.00','pagi'])}]);
 const j=ac(['12345','123456','0','234560'])+ac(['','|2027-03-10','|2027-03-10,2027-05-01']);
 assert.equal(cap(P.ics(g,tp,j,'2027-03-04',new Date())),cap(c.pkIcs(g,tp,j)));
 assert.equal(P.jamPulang(tp),c.pkJamPulang(tp));
 const r=()=>({id:'x'+Math.random(),sid:ac(['a','b']),tanggal:ac(['1','2']),tipe:ac(['masuk','izin','alpa']),oleh:'G',ts:1,r:1});
 const A=[r(),r(),r()],K=ac([[],[r()],[r(),r()]]);
 assert.equal(JSON.stringify(P.terapkanKoreksi(A,K)),JSON.stringify(c.pkTerapkanKoreksi(A,K)));
}
console.log('uji-pkl-lain: 3000 keadaan sama');

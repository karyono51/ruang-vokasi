import fs from 'node:fs';import assert from 'node:assert';
const baru=new Function(fs.readFileSync('js/pkl-inti.js','utf8')+';return PklInti')();
const pick=a=>a[Math.random()*a.length|0];
const T={masuk:'Masuk',pulang:'Pulang',izin:'Izin',sakit:'Sakit'},jarak=(a,b,c,d)=>a+b+c+d,A=()=>pick([undefined,'','Data sudah lengkap','Masuk sudah ada','Di luar jam']);
for(let i=0;i<30000;i++){
 const f={tipe:pick(Object.keys(T)),foto:pick(['','x']),cat:pick([undefined,'c'])},tp=pick([undefined,{nama:'B',lat:'1',lng:'2',radius:pick([0,'50'])}]);
 const K={masuk:A(),pulang:A(),izin:A(),sakit:A(),mulai:pick([0,1])},wajib=pick([0,1]),tolak=pick(['tolak','tanda']),ada=tp?pick([true,false]):false,gps=pick([null,{acc:5,lat:3,lng:4}]),gm=pick(['','m']),kirim=pick([0,1]),msg=pick(['','e']),sesi=pick([undefined,2]);
 const PK={f,gps,gpsMsg:gm,kirim,msg,absenSesi:sesi};
 const lama=new Function('PK','S','PK_TIPE','ICO','svg','pkTugasSiswa','pkById','pkFotoWajib','pkSet','pkTempatBerkoordinat','pkToday','pkJam','pkJarak','pkAbsenKunci',fs.readFileSync('tools/_pkl-absenform-lama.js','utf8')+';return pkAbsenFormData()')
  (PK,{user:{id:'s'}},T,{},()=>'i',()=>({tempatId:'t'}),()=>tp,()=>wajib,()=>({tolak}),()=>ada,()=>'d',()=>'j',jarak,()=>K);
 assert.deepStrictEqual(baru.dataFormAbsen({sesi,tanggal:'d',jam:'j',f,tempat:tp,wajib,tolak,berkoordinat:ada,gps,gpsPesan:gm,jenis:T,ikonKamera:'i',pesan:msg,kirim,kunci:K,jarak}),lama);
}
console.log('sama: 30000 keadaan');

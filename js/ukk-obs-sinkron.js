/* ukk-obs-sinkron.js: lembar observasi mengikuti lembar kerja UKK (9 Des 2026). Dimuat setelah observasi-editor.js.
   Saat unit disimpan dari editor Kelola UKK dan unit terhubung ke lembar observasi (mode pasangan atau paket),
   bagian B (Proses kerja) pada lembar itu disusun ulang mengikuti butir lembar kerja:
     - urutan aspek B = urutan butir; teks aspek = nama komponen; petunjuk otomatis "Siswa ...; standar: ..." ikut diperbarui
       (petunjuk yang ditulis sendiri oleh guru dipertahankan);
     - butir baru = aspek baru (ID baru dari penghitung nid lembar); butir dihapus = aspeknya dihapus;
     - judul bagian "(N item)" ikut diperbarui. Bagian A, C, D tidak disentuh.
   Pasangan butir-aspek disimpan di butir (ob = ID aspek), jadi pada simpan berikutnya pasangan tidak ditebak ulang.
   Pertama kali (belum ada ob): dipasangkan menurut teks yang sama, sisanya menurut urutan.
   Tidak disinkronkan bila lembar dipakai lebih dari satu unit, atau lembar tidak bisa diedit. */
function uosNorm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function uosHint(t,std){t=obeT(t);var a='Siswa '+t.charAt(0).toLowerCase()+t.slice(1);return (obeT(std)?a+'; standar: '+obeT(std)+'.':a+'.').slice(0,OBE.MAXD)}
function uosAuto(d,t){d=obeT(d);if(!d)return true;var a='siswa '+uosNorm(t);return d.indexOf('; standar:')>-1&&/^Siswa /.test(d)||uosNorm(d)===a}
function uosBagianB(g){for(var i=0;i<g.length;i++)if(/^B\b/i.test(obeT(g[i].g)))return i;return g.length>=2?1:-1}
/* Rencana sinkron: null bila tidak berlaku; {st,ubah,items,pesan} bila berlaku (ubah=false bila lembar sudah sama). */
function uosRencana(doc){
 var o=doc&&doc.obs;if(!o||o.mode==='tanpa'||!o.lembar)return null;
 var k=o.lembar,L=OBU.lb[k];if(!L||typeof obeBolehEdit!=='function'||!obeBolehEdit(k))return null;
 var lain=(typeof JOBS!=='undefined'?JOBS:[]).filter(function(j){return j.ukk&&j.id!==doc.id&&j.obs&&j.obs.mode!=='tanpa'&&j.obs.lembar===k&&!j.dihapus});
 if(lain.length)return {lewat:'Lembar '+L.nama+' juga dipakai unit '+lain.map(function(j){return j.id}).join(', ')+', jadi bagian B-nya tidak diubah otomatis.'};
 var st=obeDariLembar(L,obeDocOf(k)),bi=uosBagianB(st.g);if(bi<0)return null;
 var G=st.g[bi],lama=G.items.slice(),byId={},pakai={},items=doc.items.map(function(i){return Object.assign({},i)});
 lama.forEach(function(a){byId[a.id]=a});
 var awal=!items.some(function(i){return i.ob});
 items.forEach(function(i){if(i.ob&&byId[i.ob]&&!pakai[i.ob])pakai[i.ob]=1;else i.ob=''});
 items.forEach(function(i){if(i.ob)return;var n=uosNorm(i.t);var a=lama.filter(function(x){return !pakai[x.id]&&uosNorm(x.t)===n})[0];if(a){i.ob=a.id;pakai[a.id]=1}});
 if(awal){var sisa=lama.filter(function(x){return !pakai[x.id]});items.forEach(function(i){if(!i.ob&&sisa.length){var a=sisa.shift();i.ob=a.id;pakai[a.id]=1}})}
 var tambah=0,teks=0;
 var baru=items.map(function(i){
  var a=i.ob&&byId[i.ob];
  if(!a){tambah++;var id='n'+(st.nid++);i.ob=id;return {id:id,t:obeT(i.t),d:uosHint(i.t,i.std)}}
  var d=uosAuto(a.d,a.t)?uosHint(i.t,i.std):a.d;
  if(a.t!==obeT(i.t)||a.d!==d)teks++;
  return {id:a.id,t:obeT(i.t),d:d};
 });
 var hapus=lama.filter(function(x){return !pakai[x.id]}).length;
 var urut=lama.map(function(x){return x.id}).filter(function(id){return pakai[id]}).join('|')!==baru.filter(function(x){return byId[x.id]}).map(function(x){return x.id}).join('|');
 G.items=baru;G.g=obeT(G.g).replace(/\(\s*\d+\s*item\s*\)/i,'('+baru.length+' item)');
 var ubah=!!(tambah||hapus||urut||teks||G.g!==L.grup[bi].g);
 var bag=[];if(tambah)bag.push(tambah+' aspek ditambah');if(hapus)bag.push(hapus+' aspek dihapus');if(urut)bag.push('urutan diubah');if(teks)bag.push(teks+' teks diperbarui');
 return {st:st,k:k,nama:L.nama,ubah:ubah,items:items,ringkas:bag.join(', '),hapus:hapus,tambah:tambah,obs:typeof obeJumlahObs==='function'?obeJumlahObs(k):0};
}
function uosTerap(r){var er=obeStore(r.st);if(er)return er;try{obeDraftBuang(r.k)}catch(e){}return ''}
/* Teks petunjuk di tab Butir pemeriksaan editor UKK */
function uosNote(s){
 var o=s&&s.obs;if(!o||o.mode==='tanpa'||!o.lembar||!OBU.lb[o.lembar])return '';
 return '<p class="note uos-note">Tersambung ke <b>'+esc(OBU.lb[o.lembar].nama)+'</b>. Urutan, tambah, dan hapus butir di sini ikut diterapkan ke bagian B lembar observasi saat unit disimpan. Bagian A, C, D tidak berubah.</p>';
}

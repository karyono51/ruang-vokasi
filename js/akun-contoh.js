/* akun-contoh.js: satu aturan bersama untuk akun contoh (Siswa, Siswa X/XI/XII, Siswa XdF, Siswa XIIdF, Siswa XmD, dst).
   - akunContoh(u): true bila akun bertanda contoh. Penanda tegas u.contoh (true/false) menang; bila belum ada, dikenali dari pola nama.
   - akunTampil(u): dipakai SEMUA daftar siswa, rekap, ekspor, dan hitungan. Akun contoh disembunyikan kecuali admin menyalakan saklar.
   - Saklar hanya memengaruhi tampilan admin dan disimpan di perangkat admin. Akun contoh yang ditampilkan tetap diberi lencana "Contoh"
     dan TIDAK ikut rata-rata, sebaran kompetensi, maupun ekspor (lihat akunHitung). */
var AC_KEY='tbsm-contoh-tampil';
var AC_POLA=/^siswa(\s+((xii|xi|x)\s?(df|md)?|\d{1,2}))?$/i;
function akunContohNama(nama){return AC_POLA.test(String(nama||'').trim().replace(/\s+/g,' '))}
/* penanda tegas disimpan per akun di perangkat admin (peta id => true/false); tanpa penanda, dikenali dari pola nama.
   Tidak memakai kolom baru di Appwrite, jadi skema server tidak berubah. */
function akunContohPeta(){try{return JSON.parse(localStorage.getItem('tbsm-contoh-peta')||'{}')||{}}catch(e){return {}}}
function akunContohTetapkan(id,v){var m=akunContohPeta();if(v===null||v===undefined)delete m[id];else m[id]=!!v;try{localStorage.setItem('tbsm-contoh-peta',JSON.stringify(m))}catch(e){}}
function akunContoh(u){
 if(!u)return false;
 var m=akunContohPeta();
 if(u.id&&m[u.id]===true)return true;
 if(u.id&&m[u.id]===false)return false;
 return akunContohNama(u.nama);
}
function akunContohAdmin(){try{return !!(typeof S!=='undefined'&&S.user&&typeof actRole==='function'&&actRole()==='admin')}catch(e){return false}}
function akunContohTampilOn(){if(!akunContohAdmin())return false;try{return localStorage.getItem(AC_KEY)==='1'}catch(e){return false}}
function akunContohSet(on){try{if(on)localStorage.setItem(AC_KEY,'1');else localStorage.removeItem(AC_KEY)}catch(e){}}
/* true = akun boleh muncul di daftar/rekap */
function akunTampil(u){return !akunContoh(u)||akunContohTampilOn()}
/* true = akun ikut dihitung (rata-rata, sebaran, ekspor): contoh TIDAK pernah dihitung */
function akunHitung(u){return !akunContoh(u)}
/* varian berbasis nama/id untuk data yang hanya menyimpan nama siswa (hasil, observasi, absen) */
function akunContohByNama(nama){
 var us=((typeof S!=='undefined'&&S.users)||[]).filter(function(u){return u.nama===nama&&hasRole(u,'siswa')});
 if(us.length)return us.some(akunContoh);
 return akunContohNama(nama);
}
function akunContohById(id){var u=((typeof S!=='undefined'&&S.users)||[]).filter(function(x){return x.id===id})[0];return u?akunContoh(u):false}
function akunTampilNama(nama){return !akunContohByNama(nama)||akunContohTampilOn()}
function akunLencana(u){return akunContoh(u)?' <span class="pill small" style="opacity:.8">Contoh</span>':''}
function akunContohDaftar(){return (S.users||[]).filter(function(u){return hasRole(u,'siswa')&&akunContoh(u)})}
/* penyaring untuk catatan hasil/LKPD/absen (punya sid dan/atau siswa): dipakai schHasilList. Siswa contoh tetap melihat catatannya sendiri. */
function akunContohHasil(r){
 if(!r)return false;
 if(akunContohTampilOn())return true;
 if(typeof S!=='undefined'&&S.user&&r.sid&&r.sid===S.user.id)return true;
 var contoh=r.sid?akunContohById(r.sid):false;
 if(!contoh&&!r.sid)contoh=akunContohByNama(r.siswa);
 return !contoh;
}

/* ---- kartu admin (Administrasi Akademik > Tata kelola) ---- */
var AC={sure:false,busy:false};
function akunContohKartu(){
 var L=akunContohDaftar().sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')}),on=akunContohTampilOn();
 var h='<div class="card"><div class="row sb"><b>Akun contoh</b><span class="pill">'+L.length+' akun</span></div>'+
  '<p class="note">Akun contoh (Siswa XIIdF, Siswa XmD, dan sejenisnya) dipakai untuk uji coba. Secara bawaan disembunyikan dari rekap, daftar hadir, hitungan Semua, rata-rata, sebaran kompetensi, ekspor, dan jumlah anggota rombel. Saklar ini hanya memengaruhi tampilan admin di perangkat ini; akun contoh yang ditampilkan berlencana Contoh dan tidak ikut dihitung atau diunduh.</p>'+
  '<label class="row" style="gap:8px;align-items:center"><input type="checkbox" data-cn="tampil"'+(on?' checked':'')+'> Tampilkan akun contoh di rekap</label>';
 h+=L.length?L.map(function(u){
  var sk=String(u.sekolah||'').toUpperCase(),nm=(typeof SCH_LIST!=='undefined'&&SCH_LIST[sk])?SCH_LIST[sk].pendek:'Belum diatur';
  return '<div class="akd-line"><span><b>'+esc(u.nama)+'</b> · Kelas '+esc(u.kelas||'-')+' · '+esc(nm)+'</span><button type="button" class="btn small" data-cn="lepas" data-id="'+esc(u.id)+'">Lepas tanda</button></div>'}).join(''):'<p class="muted">Belum ada akun contoh.</p>';
 var lain=(S.users||[]).filter(function(u){return hasRole(u,'siswa')&&u.aktif!==false&&!akunContoh(u)});
 h+='<label class="f">Tandai akun sebagai contoh<select id="cn-pilih"><option value="">Pilih akun siswa…</option>'+lain.sort(function(a,b){return String(a.nama).localeCompare(String(b.nama),'id')}).map(function(u){return '<option value="'+esc(u.id)+'">'+esc(u.nama)+' · '+esc(u.kelas||'-')+'</option>'}).join('')+'</select></label>'+
  '<div class="row"><button type="button" class="btn small" data-cn="tandai">Tandai contoh</button>'+
  '<button type="button" class="btn small danger" data-cn="bersih"'+(L.length&&!AC.busy?'':' disabled')+'>'+(AC.busy?'Membersihkan…':AC.sure?'Ketuk lagi untuk menghapus':'Bersihkan data uji')+'</button></div>'+
  '<p class="note">Bersihkan data uji menghapus hasil, LKPD, dan observasi milik akun contoh di perangkat ini dan di server. Akunnya tidak dihapus.</p></div>';
 return h;
}
async function akunContohBersih(){
 if(AC.busy)return;
 var ids={};akunContohDaftar().forEach(function(u){ids[u.id]=1});
 var nama=function(x){return x.sid?!!ids[x.sid]:akunContohByNama(x.siswa)};
 var hasil=(S.results||[]).filter(nama),lk=(S.lkpd||[]).filter(nama),ob=(S.observasi||[]).filter(function(r){return r.tipe==='siswa'&&(r.guruId?!!ids[r.guruId]:akunContohByNama(r.guru))});
 AC.busy=true;AC.sure=false;render();
 var gagal=0;
 try{
  if(Cloud.on&&typeof hnHapusId==='function'){
   var tugas=[['hasil',hasil],['lkpd',lk],['observasi',ob]];
   for(var i=0;i<tugas.length;i++){var d=tugas[i][1].filter(function(x){return x.r&&x.id}).map(function(x){return x.id});if(d.length){var r=await hnHapusId(tugas[i][0],d);gagal+=r.gagal}}
  }
  var ada=function(a){return function(x){return a.indexOf(x)<0}};
  S.results=(S.results||[]).filter(ada(hasil));S.lkpd=(S.lkpd||[]).filter(ada(lk));S.observasi=(S.observasi||[]).filter(ada(ob));
  persist();
  toast(gagal?'Selesai, '+gagal+' dokumen gagal dihapus':'Data uji akun contoh dibersihkan ('+(hasil.length+lk.length+ob.length)+' catatan)');
 }catch(e){toast('Gagal membersihkan: '+String((e&&e.message)||e).slice(0,100))}
 AC.busy=false;render();
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('change',function(e){var t=e.target;if(t&&t.dataset&&t.dataset.cn==='tampil'){akunContohSet(t.checked);if(typeof syncRoster==='function')syncRoster();render()}});
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-cn]');if(!b||b.tagName==='INPUT'||b.tagName==='SELECT')return;
 if(!akunContohAdmin())return;
 var a=b.dataset.cn;
 if(a==='lepas'){akunContohTetapkan(b.dataset.id,false);if(typeof syncRoster==='function')syncRoster();render()}
 else if(a==='tandai'){var el=document.getElementById('cn-pilih'),v=el&&el.value;if(!v){toast('Pilih akun siswa dulu');return}akunContohTetapkan(v,true);if(typeof syncRoster==='function')syncRoster();render()}
 else if(a==='bersih'){if(typeof can==='function'&&!can('hapus')){toast('Hanya admin yang dapat menghapus data');return}if(!AC.sure){AC.sure=true;render();return}akunContohBersih()}
});

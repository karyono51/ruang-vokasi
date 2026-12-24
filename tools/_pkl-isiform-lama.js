var PK_HOOK={
 tugas:{tempatId:function(f,v){var tp=pkById('tempat',v);if(tp&&!f.instruktur)f.instruktur=tp.instruktur||'';return true}},
 kunjungan:{tempatId:function(f,v){if(f.guruId)return false;var g=pkList('tugas').filter(function(x){return x.tempatId===v&&x.status==='aktif'&&x.guruId})[0];if(!g)return false;f.guruId=g.guruId;return true}}
};
function pkKetPerbarui(t){
 try{var op=t.options&&t.options[t.selectedIndex],el=t.parentNode&&t.parentNode.querySelector&&t.parentNode.querySelector('[data-pkket]');if(!el)return;var k=op&&op.getAttribute&&op.getAttribute('data-ket')||'';el.textContent=k;el.hidden=!k}catch(x){}
}

function pkField(fl,val,f){
 var n=' data-pkl="'+fl.k+'"',v=val==null?'':val,h;
 if(fl.t==='foto'){
  var w=pkFotoWajib('jurnal'),src=v?pkFotoSrc({id:(f&&f.id)||'',foto:v}):'';
  return '<div class="f">'+esc(fl.l)+(w?' *':' (opsional)')+'<div class="pk-row">'+(src?'<img class="pk-pv" src="'+src+'" alt="Foto kegiatan">':'<div class="pk-pv pk-kosong">'+(v?'Foto tersimpan':(w?'Foto wajib':'Belum ada foto'))+'</div>')+
   '<div style="display:grid;gap:8px"><button type="button" class="btn primary" data-act="pkl-fotoj">'+svg(ICO.camera||'',18)+' '+(v?'Ganti foto':'Ambil / pilih foto')+'</button>'+(v?'<button type="button" class="btn small danger" data-act="pkl-fotoj-hapus">Hapus foto</button>':'')+
   '<input type="file" accept="image/*" data-pklfotoj hidden></div></div></div>';
 }
}
function pkKolom(fl,val,f){
 if(fl.t==='foto')return {t:'html',k:fl.k,html:pkField(fl,val,f)};
 return PklInti.susunKolom({norm:pkNorm,datar:pkFlat,opsi:pkO},fl,val,f||{});
}

function pkNilaiTeks(f){var v=pkNilaiAkhir(f);return v==null?'Nilai akhir: isi minimal satu TP (rata-rata keempat TP).':'Nilai akhir (rata-rata TP yang terisi): <b>'+v+'</b> · '+pkPredikat(v)}

function pkDrafData(){
 var d=pkDrafBaca();if(!d)return null;
 var w=new Date(d.ts),jam=isNaN(w)?'':w.toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 return {nama:PK_DRAFNAMA[d.k]||d.k,jam:jam};
}
function pkDrafLanjut(){
 var d=pkDrafBaca();if(!d)return;
 pkFormBuka(d.k,d.id||undefined);Object.assign(PK.f,d.f);PK.fno=(PK.fno||0)+1;PK.drafKotor=1;render();
}
document.addEventListener('input',function(e){
 var t=e.target;if(t&&t.dataset&&t.dataset.pkkoord){(PK.kq=PK.kq||{})[t.dataset.pkkoord]=t.value;return}
 if(!t||!t.dataset||PK.mode==='list')return;
 if(t.dataset.pkl==='lat'&&PK.fk==='tempat'&&PK.f){var tp=pkLokTempel(t.value);if(tp){pkLokIsi(tp[0],tp[1],'Koordinat dari Google Maps terbaca.');return}}
  if(t.dataset.pkl&&PK.f){PK.f[t.dataset.pkl]=t.value;if(PK.mode==='form')pkDrafTunda();if(PK.fk==='nilai'&&/^tp[1-4]$/.test(t.dataset.pkl)){var el=document.getElementById('pk-na');if(el)el.innerHTML=pkNilaiTeks(PK.f)}}
});
document.addEventListener('change',function(e){
 if(e.target&&e.target.dataset&&e.target.dataset.pksurat!==undefined){pkSuratUnggah(e.target.files&&e.target.files[0]);return}
 var t=e.target;if(!t||!t.dataset||!S.user)return;
 if(t.dataset.pkset!==undefined){var sp={};sp[t.dataset.pkset]=t.value;pkSetSimpan(sp);return}
 if(t.dataset.pksetf!==undefined){var sf={};sf[t.dataset.pksetf]=t.checked?1:0;pkSetSimpan({foto:sf});return}
 if(t.dataset.pkfilter!==undefined&&t.tagName==='SELECT'){
  var pf=String(t.dataset.pkfilter).split(':');(PK.flt[pf[0]]=PK.flt[pf[0]]||{})[pf[1]]=t.value;render();
 }else if(t.dataset.pkl&&PK.f&&t.tagName==='SELECT'){
  PK.f[t.dataset.pkl]=t.value;if(PK.mode==='form')pkDrafTunda();
  var hk=(PK_HOOK[PK.fk]||{})[t.dataset.pkl];
  if(hk&&hk(PK.f,t.value))render();else pkKetPerbarui(t);
 }else if(t.dataset.pklfoto!==undefined&&t.files&&t.files[0]){
  pklFotoTerima(t.files[0],t);
 }else if(t.dataset.pklfotoj!==undefined&&t.files&&t.files[0]){
  pkCompress(t.files[0],function(u){if(!u){PK.msg='Foto gagal diproses. Coba lagi.';render();return}PK.f.foto=u;PK.msg='';if(PK.mode==='form')pkDrafTunda();render()});
 }else if(t.dataset.pkft!==undefined){PK.ft=t.value;render()}
 else if(t.dataset.pkcek!==undefined){if(isLihat()){toast('Peran ini hanya dapat melihat data.');t.checked=!t.checked;return}pkCekToggle(t.dataset.pkcek,t.dataset.i,t.checked)}
 else if(false)pkCekToggle(t.dataset.pkcek,t.dataset.i,t.checked);
});


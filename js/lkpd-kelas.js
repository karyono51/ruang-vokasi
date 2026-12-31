/* lkpd-kelas.js: LKPD Praktik disusun per kelas dengan pola yang sama seperti Unit Ujian (pengganti Unit Ujian).
   Daftar kartu per kelas -> buka modul. Guru: kelola LKPD (baru, edit, terbit/draft, pratinjau, rekap). */
LK.open=false;
function lkcNum(id){var n=parseInt(String(id).split('-').pop(),10);return isNaN(n)?999:n}
function lkcModules(kelas,staff){
 lkRefreshModules();
 return LKPD_MODULES.filter(function(m){return m.kelas===kelas&&lkTampil(m)&&schAkunOk(m)&&(staff||(m.status==='published'&&m.active!==false))})
  .sort(function(a,b){return lkcNum(a.id)-lkcNum(b.id)||String(a.id).localeCompare(String(b.id))});
}
function lkcRecs(m,staff){return schHasilList(S.lkpd||[]).filter(function(x){return x.moduleId===m.id&&(staff||x.sid===S.user.id)})}
function lkcKelasInfo(k){return KELAS[k]||{judul:'Kelas '+k,sub:''}}
/* lkListView: tampilan daftar LKPD ada di js/lkpd-mode.js (menggantikan salinan lama yang pernah ada di sini); dibungkus lkpd-analisis.js dan lkpd-io.js. */
var viewLKPD0=viewLKPD;
viewLKPD=function(){
 if(!LK.open&&!LK.detail&&!LK.editor)return lkListView();
 var h=viewLKPD0();
 if(LK.detail)return h;
 return h;
};
/* Unit Ujian lama (sementara): pilih kelas lewat chip karena baris kelas di dasbor kini membuka LKPD */
/* v100: tombol Kelas X/XI/XII di atas Unit Ujian dihapus; kelas dipilih lewat menu dasbor (baris UKK Kelas X/XI/XII) */
document.addEventListener('click',function(e){
 var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act,v=b.dataset.v,m;
 if(a.indexOf('lkc-')!==0&&a!=='kat-kelas')return;
 if(a==='kat-kelas'){if(kelasBoleh().indexOf(v)>-1){S.kelas=v;render()}return}
 if(a==='lkc-list'){LK.open=false;LK.detail=null;LK.editor=null;LK.preview=false;LK.tab='materi';render();window.scrollTo(0,0)}
 else if(a==='lkc-open'){LK.module=v;LK.tab='materi';LK.detail=null;LK.editor=null;LK.preview=false;LK.open=true;render();window.scrollTo(0,0)}
 else if(a==='lkc-preview'&&isStaff()){LK.module=v;LK.tab='materi';LK.detail=null;LK.editor=null;LK.preview=true;LK.open=true;render();window.scrollTo(0,0)}
 else if(a==='lkc-edit'&&isStaff()){m=LKPD_MODULES.find(function(x){return x.id===v});if(m){LK.module=v;LK.tab='editor';LK.detail=null;LK.preview=false;LK.open=true;LK.editor=lkEditorDefaults(m);render();window.scrollTo(0,0)}}
 else if(a==='lkc-new'&&isStaff()){var d=lkEditorDefaults(null);d.kelas=S.kelas;if(KELAS[S.kelas])d.fase=KELAS[S.kelas].fase;LK.tab='editor';LK.detail=null;LK.preview=false;LK.open=true;LK.editor=d;render();window.scrollTo(0,0)}
 else if(a==='lkc-rekap'){LK.tab='riwayat';LK.detail=null;LK.editor=null;LK.preview=false;LK.kf=isStaff()?S.kelas:'';LK.open=true;render();window.scrollTo(0,0)}
});

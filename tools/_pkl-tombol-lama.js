/* Salinan beku tombol ekspor tab PKL sebelum pindah ke TypeScript. Hanya untuk uji pembanding. */
function pkoTombol(tab){
 var A=PKO_AKSI[tab]||[],lihat=pkoKepsek(),t=[];
 if(tab==='tugas'&&!pkBolehTempatkan())lihat=true;
 if(A.indexOf('imp')>-1&&!lihat)t.push({impor:true,act:'',v:tab,label:'Impor Excel'});
 if(A.indexOf('tpl')>-1&&!lihat)t.push({act:'pkl-tpl-tab',v:tab,label:'Template'});
 if(A.indexOf('xls')>-1)t.push({act:'pkl-xls-tab',v:tab,label:tab==='rekap'?'Excel tabel ini':'Ekspor Excel'});
 if(A.indexOf('pdf')>-1)t.push({act:'pkl-pdf-tab',v:tab,label:PKO_PDFLABEL[tab]});
 return t;
}
function pkxTombol(){
 var lihat=typeof isLihat==='function'&&isLihat(),t=[];
 if(!lihat)t.push({impor:true,xls:true,act:'',v:'',label:'Impor Excel'},{act:'pkl-tpl-tempat',v:'',label:'Template'});
 t.push({act:'pkl-xls-tempat',v:'',label:'Ekspor Excel'},{act:'pkl-pdf-tab',v:'tempat',label:'Cetak PDF'});
 return t;
}
function pkKotakSaring(tab,Z,total){
 return {item:(PK.sar||{})[tab]||[],buka:!!(PK.sarBuka||{})[tab],aktif:Z.aktif,tampil:Z.list.length,total:total,satuan:PK_SATUAN[tab]||'data'};
}

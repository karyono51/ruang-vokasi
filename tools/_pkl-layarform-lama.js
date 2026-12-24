// salinan JS lama (v66)
var PK_JUDUL={koreksi:'Koreksi absen',tempat:'Tempat PKL',tugas:'Penempatan siswa',jurnal:'Jurnal kegiatan',jurnalcat:'Catatan jurnal',kunjungan:'Monitoring PKL',nilai:'Nilai PKL',info:'Pesan ke siswa'};
function pkFormView(){
 var k=PK.fk,sk=k==='jurnalcat'?'jurnalcat':k,F=pkSchema(sk),f=PK.f||{};
 var h='<div class="card"><b>'+esc(PK_JUDUL[k]||k)+(f.id?' · ubah':' · baru')+'</b>';
 if((k==='nilai'||k==='kunjungan')&&!f.id&&pkHanyaBimbingan()&&!(k==='nilai'?Object.keys(pkSidSaya()).length:pkTempatSaya().length))h+='<div class="note">Anda belum membimbing siswa, jadi belum ada pilihan. Minta Admin atau Wakasek Hubin menetapkan siswa bimbingan Anda.</div>';
 if(k==='jurnalcat'&&f.uraian)h+='<div class="note">'+esc(f.tanggal)+' · '+esc(f.unit||'')+' · '+esc(f.uraian)+(f.kendala?'<br><b>Kendala/pertanyaan siswa:</b> '+esc(f.kendala):'')+'</div>';
 if(k==='info')h+='<div class="note">Pesan tampil di Beranda PKL siswa penerima. Jangan menulis data pribadi atau hal rahasia: pesan ini bukan percakapan tertutup.</div>';
 var kolom=[];
 F.forEach(function(fl){
  kolom.push(pkKolom(fl,f[fl.k],f));
  if(k==='tempat'&&fl.k==='lng')kolom.push(pkLokData());
  if(k==='tempat'&&fl.k==='pksSelesai')kolom.push(pkSuratData(f));
 });
 PK.formulir=kolom;
 h+=pkReact('formulir','pk-formulir',{id:k+':'+(f.id||'')+':'+(PK.fno||0),kolom:kolom});
 if(k==='nilai')h+='<div class="note" id="pk-na">'+pkNilaiTeks(f)+'</div>';
 return h+pkAksiAtas('pkl-save','Simpan')+'</div>';
}

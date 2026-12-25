/* Cetak PDF (Lampiran 2 dan 5) dan ekspor Excel PKL. Dipindah apa adanya dari js/pkl.js (tahap 4). */
import { pkById, pkKl, pkKunjunganAkhir, pkList, pkNilaiAkhir, pkNisSiswa, pkNm, pkPksStatus, pkPredikat, pkRekap, pkSelisihMnt, pkSlug, pkTempatNama, pkToday, pkTugasSiswa, pkUser } from './dataOrang';
declare const window: Dok;
declare const schEf: Dok;
declare const needP: Dok;
declare const pkSemesterTeks: Dok;
declare const schNama: Dok;

/* ---------- PDF: Daftar Nilai PKL (Lampiran 5) dan Jurnal PKL (Lampiran 2) ---------- */
export function pkTgl(s?: Dok): Dok{if(!s)return '-';const d=new Date(s+'T00:00:00');return isNaN(d.getTime())?String(s):d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}
/* tanggal ringkas untuk daftar: 11 Jan 2027 (bukan 2027-01-11) */
export function pkTglRingkas(s?: Dok): Dok{if(!s)return '-';const d=new Date(s+'T00:00:00');return isNaN(d.getTime())?String(s):d.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}
export function pkPeriodeTeks(g?: Dok): Dok{return pkTglRingkas(g.mulai)+' s.d. '+pkTglRingkas(g.selesai)}
/* penempatan sedang berjalan: hari ini di antara mulai dan selesai (tanggal kosong = tidak membatasi) */
export function pkSedangJalan(g?: Dok,t?: Dok): Dok{return !((g.mulai&&g.mulai>t)||(g.selesai&&g.selesai<t))}
export function pkTglHari(s?: Dok): Dok{if(!s)return '-';const d=new Date(s+'T00:00:00');return isNaN(d.getTime())?String(s):d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'short',year:'numeric'})}
export function pkPdfSiap(): Dok{
 if(typeof needP==='function')return needP();
 if(window.jspdf&&window.jspdf.jsPDF)return true;toast('Pustaka PDF belum termuat.');return false;
}
export const PK_TH={fillColor:[11,107,58],textColor:255,fontStyle:'bold'};
export function pkAscii(x?: Dok): Dok{return PklInti.pdfNilai.ascii(x)}
export function pkKop(doc?: Dok,judul?: Dok): Dok{PklInti.pdfNilai.kop(doc,judul,typeof schEf==='function'?schEf():{nama:'',alamat:'',program:''})}
export function pkTtd(doc?: Dok,y?: Dok,kiri?: Dok,kanan?: Dok): Dok{PklInti.pdfNilai.ttd(doc,y,kiri,kanan,typeof schEf==='function'?schEf().kota:'Bandung')}
export function pkPdfFoot(doc?: Dok): Dok{PklInti.pdfNilai.kaki(doc,typeof schNama==='function'?schNama():'Praktik TBSM')}
export function pkPdfIdent(doc?: Dok,rows?: Dok,y?: Dok): Dok{return PklInti.pdfNilai.identitas(doc,rows,y)}
export function pkIdentSiswa(sid?: Dok): Dok{
 const u=pkUser(sid)||{},tg=pkTugasSiswa(sid),tp=tg&&pkById('tempat',tg.tempatId),gu=tg&&tg.guruId&&pkUser(tg.guruId),sc=typeof schEf==='function'?schEf():{};
 let nis='';try{nis=typeof akNis==='function'?akNis(u):''}catch{}
 return {u:u,tg:tg,tp:tp,guru:gu?gu.nama:(tg&&tg.guruNama)||'',instr:(tg&&tg.instruktur)||(tp&&tp.instruktur)||'',
  rows:[['Nama peserta didik',u.nama||'-'],['NISN/NIS',nis||'-'],['Kelas',u.kelas||'-'],['Semester',pkSemesterTeks(u.sekolah||(typeof schKode==='function'?schKode():''))],['Program keahlian',sc.program||'-'],['Tempat PKL',tp?tp.nama:'-'],
   ['Tanggal PKL','Mulai: '+pkTgl(tg&&tg.mulai)+'   Selesai: '+pkTgl(tg&&tg.selesai)],['Nama instruktur',(tg&&tg.instruktur)||(tp&&tp.instruktur)||'-'],['Nama pembimbing',gu?gu.nama:((tg&&tg.guruNama)||'-')]]};
}
export function pkPdfNilaiHal(doc?: Dok,sid?: Dok): Dok{
 const n=pkList('nilai').filter(function(x?: Dok){return x.sid===sid})[0],I=pkIdentSiswa(sid);
 PklInti.pdfNilai.halamanNilai(doc,{nilai:n,rows:I.rows,guru:I.guru,instr:I.instr,tp:pkTP(),akhir:pkNilaiAkhir(n),hadir:pkRekap(sid)},{kop:pkKop,ttd:pkTtd,kepala:PK_TH,predikat:pkPredikat});
}
export function pkPdfNilai(sids?: Dok): Dok{
 if(!pkPdfSiap())return;
 const L=sids.filter(function(sid?: Dok){return pkList('nilai').some(function(x?: Dok){return x.sid===sid})});
 if(!L.length){toast('Belum ada nilai PKL untuk dicetak.');return}
 const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
 L.forEach(function(sid?: Dok,i?: Dok){if(i)doc.addPage();pkPdfNilaiHal(doc,sid)});
 pkPdfFoot(doc);
 const u=pkUser(L[0]);doc.save('Nilai-PKL-'+(L.length>1?'semua':pkSlug((u&&u.nama)||'siswa',30))+'.pdf');
}
export function pkJurnalSiswa(sid?: Dok): Dok{return pkList('jurnal').filter(function(x?: Dok){return x.sid===sid}).sort(function(a?: Dok,b?: Dok){return String(a.tanggal).localeCompare(String(b.tanggal))})}
export function pkJurnalEnv(): Dok{
 return {jurnal:pkJurnalSiswa,identitas:pkIdentSiswa,kop:pkKop,identPdf:pkPdfIdent,gayaKepala:PK_TH,ascii:pkAscii,hariTgl:pkTglHari,ttd:pkTtd,
  siap:pkPdfSiap,toast:toast,doc:function(){return new window.jspdf.jsPDF({unit:'mm',format:'a4'})},kaki:pkPdfFoot,slug:pkSlug};
}
export function pkPdfJurnalHal(doc?: Dok,sid?: Dok): Dok{PklInti.cetak.halJurnal(pkJurnalEnv(),doc,sid)}
export function pkPdfJurnal(sid?: Dok): Dok{PklInti.cetak.pdfJurnal(pkJurnalEnv(),sid)}

/* Excel: semua tab PKL dalam satu buku kerja */
export function pkXls(): Dok{
 if(typeof XLSX==='undefined'){toast('Pustaka Excel belum termuat.');return}
 const wb=XLSX.utils.book_new();
 PklInti.lembarBuku({saya:pkListSaya,rekap:pkRekapBaris,guru:pkUser,nama:pkNm,kelas:pkKl,tempatNama:pkTempatNama,kunjunganAkhir:pkKunjunganAkhir,statusPks:pkPksStatus,
  nis:function(sid?: Dok){return pkNisSiswa(pkUser(sid))},tipe:PK_TIPE,selisih:pkSelisihMnt,cek:PK_CEK,cekOf:pkCekOf,tp:pkTP(),nilaiAkhir:pkNilaiAkhir,predikat:pkPredikat})
  .forEach(function(l?: Dok){XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(l[1].length?l[1]:[{Keterangan:'Belum ada data'}]),l[0])});
 XLSX.writeFile(wb,'pkl-'+(typeof schKode==='function'&&schKode()||'semua').toLowerCase()+'-'+pkToday()+'.xlsx');
}

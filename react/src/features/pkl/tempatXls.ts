// Excel Tempat PKL: daftar kolom, pembacaan nilai sel, penguraian baris impor, serta isi ekspor, template, dan petunjuk.
// Tanpa DOM, pustaka Excel, dan data global. Membaca/menulis berkas dan menyimpan tetap di js/pkl-xls.js.
import type { Sel } from './ekspor';

export type Kolom = { k: string; h: string; a: string[]; ml?: number };
/** Membaca tanggal seri Excel (XLSX.SSF.parse_date_code). */
export type Seri = ((n: number) => { y: number; m: number; d: number } | null | undefined) | null;
export type Tempat = Record<string, unknown> & { id?: string; nama?: string; kota?: string };
type Hari = string[][];
export type Hasil = { ok: { line: number; baru: boolean; rec: Tempat | null; p: Tempat }[]; err: { line: number; msg: string }[]; same: number; contoh: number };

export const BATAS_BARIS = 500, BATAS_TEKS = 1000;
export const KOL: Kolom[] = [
 {k:'nama',h:'Nama dunia kerja',a:['nama','namatempat','namatempatpkl','tempatpkl','namaperusahaan','perusahaan','dudi','mitra']},
 {k:'bidang',h:'Bidang usaha',a:['bidang','bidangusahakompetensi','bidangusahakompetensiyangdilatih']},
 {k:'alamat',h:'Alamat',a:[],ml:1},
 {k:'kota',h:'Kota/kabupaten',a:['kota','kabupaten']},
 {k:'negeri',h:'Lokasi',a:['negeri','dalamluarnegeri']},
 {k:'telp',h:'Telepon/WA',a:['telepon','telp','wa','hp','nohp','notelepon']},
 {k:'pimpinan',h:'Pimpinan/HRD',a:['pimpinan','hrd']},
 {k:'instruktur',h:'Instruktur',a:['pembimbingduniakerja','instrukturpembimbingduniakerja']},
 {k:'instrTelp',h:'Kontak instruktur',a:['telpinstruktur','teleponinstruktur','hpinstruktur']},
 {k:'kuota',h:'Kuota',a:['kuotasiswa']},
 {k:'jam',h:'Jam kerja',a:['jam']},
 {k:'pks',h:'No. PKS sekolah',a:['pkssekolah','noperjanjiansekolah']},
 {k:'pksMitra',h:'No. PKS mitra',a:['pksmitra','noperjanjianmitra']},
 {k:'pksMulai',h:'PKS mulai',a:['berlakumulai','perjanjianberlakumulai']},
 {k:'pksSelesai',h:'PKS selesai',a:['berlakusampai','perjanjianberlakusampai']},
 {k:'fasilitas',h:'Fasilitas',a:['fasilitasinsentif'],ml:1},
 {k:'lat',h:'Lintang',a:['lat','latitude']},
 {k:'lng',h:'Bujur',a:['lng','long','lon','longitude']},
 {k:'radius',h:'Radius (m)',a:['radiusabsen','radiusabsenm']},
 {k:'cat',h:'Catatan',a:['keterangan'],ml:1},
 {k:'hari',h:'Hari kerja',a:['hari','harikerjabengkel']},
 {k:'libur',h:'Libur bengkel',a:['libur','tanggalliburbengkel'],ml:1}
];
export const INFO = ['Siswa aktif','Status PKS','Monitoring terakhir'];
export function hdr(s: unknown): string {return String(s==null?'':s).toLowerCase().replace(/[^a-z0-9]/g,'')}
const MAP: Record<string, Kolom> = {};
KOL.forEach((c) => { [hdr(c.h)].concat(c.a, [c.k.toLowerCase()]).forEach((a) => { if (!MAP[a]) MAP[a] = c; }); });
export const kolom = (judul: unknown): Kolom | undefined => MAP[hdr(judul)];
export const norm = (s: unknown): string => {return String(s==null?'':s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()};
export const kunci = (n: unknown, k: unknown): string => norm(n) + '|' + norm(k);
export const kosong = (v: unknown): boolean => {return v===''||v==null||(typeof v==='string'&&!v.trim())};
export function teks(v: unknown, ml?: number): string {
 if(v==null)return '';
 let s=typeof v==='number'?(isFinite(v)?String(v):''):String(v);
 s=s.replace(/\r\n?/g,'\n').trim();
 return ml?s.replace(/[ \t]+\n/g,'\n'):s.replace(/\s*\n\s*/g,' ').replace(/\s{2,}/g,' ');
}
export function angka(v: unknown): number | null {
 if(typeof v==='number')return isFinite(v)?v:null;
 const s=String(v==null?'':v).replace(/\s/g,'').replace(',','.');
 return /^-?\d+(\.\d+)?$/.test(s)?+s:null;
}
const p2 = (n: number) => (n < 10 ? '0' : '') + n;
export function tgl(v: unknown, seri: Seri): string | null {
 if(kosong(v))return '';
 let y: number, m: number, d: number;
 if(typeof v==='number'){
  if(!(v>=20000&&v<80000)||!seri)return null;
  const p=seri(v);if(!p)return null;y=p.y;m=p.m;d=p.d;
 }else{
  const s=String(v).trim(),a=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/),b=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2}|\d{4})$/);
  if(a){y=+a[1];m=+a[2];d=+a[3]}
  else if(b){d=+b[1];m=+b[2];y=+b[3];if(b[3].length===2)y+=2000}
  else return null;
 }
 const t=new Date(Date.UTC(y,m-1,d));
 if(y<1990||y>2100||t.getUTCFullYear()!==y||t.getUTCMonth()!==m-1||t.getUTCDate()!==d)return null;
 return y+'-'+p2(m)+'-'+p2(d);
}
export function urai(raw: Record<string, unknown>[], ada: Tempat[] | null | undefined, HARI: Hari, seri: Seri): Hasil {
 const ok: Hasil['ok']=[], err: Hasil['err']=[], seen: Record<string, number>={}, byKey: Record<string, Tempat>={}, byNama: Record<string, Tempat[]>={};
 let same=0, contoh=0;
 (ada||[]).forEach(function(t){const k=kunci(t.nama,t.kota);if(!byKey[k])byKey[k]=t;const n=norm(t.nama);(byNama[n]=byNama[n]||[]).push(t)});
 raw.forEach(function(r0,i){
  const line=i+2, r: Record<string, unknown>={};
  let any=false;
  Object.keys(r0).forEach(function(h){
   const c=kolom(h);if(!c)return;
   const v=r0[h];if(kosong(v))return;
   any=true;if(kosong(r[c.k]))r[c.k]=v;
  });
  if(!any)return;
  const bad=(m: string)=>{err.push({line:line,msg:m})};
  const nama=teks(r.nama);
  if(!nama)return bad('Nama dunia kerja kosong');
  if(/^\(contoh\)/i.test(nama)){contoh++;return}
  if(nama.length>200)return bad('Nama dunia kerja terlalu panjang (maksimal 200 karakter)');
  const p: Tempat={nama:nama};
  let gagal='';
  KOL.forEach(function(c){
   if(gagal||c.k==='nama')return;
   const v=r[c.k];if(kosong(v))return;
   let n: number | null, s: string | null;
   if(c.k==='negeri'){
    s=teks(v).toLowerCase();
    if(/luar/.test(s))p.negeri='luar';else if(/dalam/.test(s))p.negeri='dalam';else gagal='Lokasi harus "Dalam negeri" atau "Luar negeri": '+teks(v);
   }else if(c.k==='hari'){
    s=norm(v);const h=HARI.filter(function(x){return x[0]===s||norm(x[1])===s})[0];
    if(h)p.hari=h[0];else gagal='Hari kerja tidak dikenali: '+teks(v);
   }else if(c.k==='kuota'){
    n=angka(v);
    if(n==null||n<0||n>1000||n!==Math.floor(n))gagal='Kuota harus bilangan bulat 0 sampai 1000: '+teks(v);else p.kuota=n;
   }else if(c.k==='lat'||c.k==='lng'){
    const mx=c.k==='lat'?90:180;n=angka(v);
    if(n==null||Math.abs(n)>mx)gagal=c.h+' harus angka antara -'+mx+' dan '+mx+': '+teks(v);else p[c.k]=n;
   }else if(c.k==='radius'){
    n=angka(v);
    if(n==null||n<=0||n>50000)gagal='Radius harus angka lebih dari 0 (meter): '+teks(v);else p.radius=Math.round(n);
   }else if(c.k==='pksMulai'||c.k==='pksSelesai'){
    s=tgl(v, seri);
    if(s===null)gagal='Tanggal "'+c.h+'" tidak terbaca (tulis yyyy-mm-dd atau dd/mm/yyyy): '+teks(v);else p[c.k]=s;
   }else{
    s=teks(v,c.ml);
    if(s.length>BATAS_TEKS)gagal='Kolom "'+c.h+'" terlalu panjang (maksimal '+BATAS_TEKS+' karakter)';else p[c.k]=s;
   }
  });
  if(gagal)return bad(gagal);
  if(p.pksMulai&&p.pksSelesai&&String(p.pksSelesai)<String(p.pksMulai))return bad('PKS selesai lebih awal dari PKS mulai');
  const key=kunci(nama,p.kota||'');
  if(seen[key])return bad('Duplikat di dalam berkas (sama dengan baris '+seen[key]+'): '+nama);
  seen[key]=line;
  let ex: Tempat | null=byKey[key]||null;
  if(!ex&&!p.kota){const L=byNama[norm(nama)]||[];if(L.length===1)ex=L[0]}
  if(!ex)return ok.push({line:line,baru:true,rec:null,p:p});
  const beda=Object.keys(p).filter(function(k){
   let cur=ex![k];if(k==='negeri'&&!cur)cur='dalam';if(k==='radius'&&!cur)cur=200;if(k==='hari'&&!cur)cur='12345';
   return String(cur==null?'':cur)!==String(p[k]);
  });
  if(!beda.length)return same++;
  ok.push({line:line,baru:false,rec:ex,p:p});
 });
 return {ok:ok,err:err,same:same,contoh:contoh};
}
export const judul = (): string[] => KOL.map((c) => c.h);
export function baris(t: Tempat, HARI: Hari): Sel[] {
 return KOL.map(function(c){
  const v=t[c.k] as Sel | null | undefined;
  if(c.k==='negeri')return v==='luar'?'Luar negeri':'Dalam negeri';
  if(c.k==='hari')return (HARI.filter(function(x){return x[0]===(v||'12345')})[0]||HARI[0])[1];
  return v==null?'':v;
 });
}
export function petunjuk(): string[][] {
 return [['Kolom','Aturan'],
  ['Nama dunia kerja','Wajib. Nama + Kota yang sama dengan data yang sudah ada memperbarui tempat itu; selain itu ditambahkan sebagai tempat baru.'],
  ['Lokasi','Dalam negeri atau Luar negeri. Kosong pada tempat baru = Dalam negeri.'],
  ['Kuota','Bilangan bulat. Kosong atau 0 = tanpa batas kuota.'],
  ['PKS mulai, PKS selesai','Tanggal: yyyy-mm-dd (2027-06-30), dd/mm/yyyy (30/06/2027), atau sel tanggal Excel.'],
  ['Lintang, Bujur','Angka desimal, mis. -6.9175 dan 107.6191 (koma desimal juga diterima). Dipakai untuk cek lokasi absen siswa.'],
  ['Radius (m)','Toleransi jarak absen dalam meter. Kosong pada tempat baru = 200.'],
  ['Telepon/WA, Kontak instruktur','Format kolom sebagai Teks agar angka 0 di depan tidak hilang.'],
  ['Sel kosong','Tidak menghapus isi yang sudah ada pada tempat yang diperbarui.'],
  ['Kolom informasi','Siswa aktif, Status PKS, dan Monitoring terakhir hanya ada di berkas ekspor dan diabaikan saat impor.'],
  ['Baris contoh','Baris yang namanya diawali (CONTOH) dilewati otomatis. Hapus atau ganti dengan data Anda.'],
  ['Batas','Maksimal '+BATAS_BARIS+' baris per impor. Impor hanya untuk Guru dan Admin; sebelum diterapkan ada pratinjau jumlah baru, diperbarui, dan ditolak.']];
}
export function lebar(extra: boolean): { wch: number }[] {const W: Record<string, number> = {nama:32,alamat:34,fasilitas:30,cat:26,bidang:26,instruktur:20,pimpinan:20};
 return KOL.map((c) => ({ wch: W[c.k]||16 })).concat(extra?[{wch:12},{wch:20},{wch:18}]:[])}
export const contoh = (): Sel[] => ['(CONTOH) PT Mitra Otomotif Sejahtera','Bengkel dan servis sepeda motor','Jl. Soekarno-Hatta No. 100','Bandung','Dalam negeri','022-1234567','Bapak Andi (HRD)','Bapak Dedi','081234567890',5,'08.00-16.00','012/PKS/2026','045/MITRA/2026','2026-07-01','2027-06-30','Uang saku dan makan siang',-6.9175,107.6191,200,'','',''];

type HasilImpor = { ok: { baru?: unknown }[]; same?: number; err: { line: unknown; msg: unknown }[] };
type ItemImpor = { rec?: Record<string, unknown> | null; p: Record<string, unknown> };

/** Dokumen tempat yang akan disimpan: gabungan data lama dan baris impor, atau tempat baru. */
export function rakit(it: ItemImpor, id: () => string, pembuat: string): Record<string, unknown> {
  const o: Record<string, unknown> = it.rec ? { ...it.rec, ...it.p } : { id: id(), negeri: 'dalam', radius: 200, dibuatOleh: pembuat, ...it.p };
  if (!o.radius) o.radius = 200;
  return o;
}

export function ringkas(h: HasilImpor): string {
  const baru = h.ok.filter((x) => x.baru).length, ubah = h.ok.length - baru;
  return [baru && baru + ' tempat baru', ubah && ubah + ' diperbarui', h.same && h.same + ' tidak berubah', h.err.length && h.err.length + ' ditolak']
    .filter(Boolean).join(', ');
}

export function galat(h: HasilImpor): string {
  return h.err.slice(0, 6).map((x) => 'Baris ' + String(x.line) + ': ' + String(x.msg)).join('\n') + (h.err.length > 6 ? '\n…dan ' + (h.err.length - 6) + ' lainnya' : '');
}

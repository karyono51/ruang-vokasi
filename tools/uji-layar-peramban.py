#!/usr/bin/env python3
"""Uji peramban: semua halaman publik dan semua menu aplikasi untuk tiap peran dirender di Chromium 360 px.
Gagal bila ada galat JavaScript, gulir samping, halaman kosong, atau teks dari data pengguna yang terbaca sebagai HTML (suntikan).
Data contoh di memori; semua jaringan luar diblokir, jadi Appwrite, font, dan CDN tidak ikut diuji."""
import sys,pathlib,threading,functools,http.server
try:
    from playwright.sync_api import sync_playwright
except Exception:
    print('DILEWATI: Playwright Python belum terpasang.');sys.exit(0)
ROOT=pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def translate_path(self,path):
        f=super().translate_path(path)
        if not pathlib.Path(f).exists():
            g=ROOT/'public'/pathlib.Path(f).relative_to(ROOT)
            if g.exists(): return str(g)
        return f
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
URL='http://127.0.0.1:%d/'%srv.server_port
gagal=0;jumlah=0
def T(n,c,info=''):
    global gagal,jumlah
    jumlah+=1
    if not c: gagal+=1;print('  GAGAL',n,str(info)[:300])
# Tiap isian teks berisi potongan HTML. Bila ada layar yang lupa esc(), muncul <img src=x> dan window.__x terisi.
DATA=r"""([peran,KELAS_UJI])=>{
const X='"><img src=x onerror="window.__x=1">';
const K='nama judul title alamat kontak bidang kota catatan ket pesan isi kegiatan kendala oleh dudi pembimbing instruktur jabatan hp email username guru mapel pengamat siswa jobId moduleId moduleTitle penilai umpan topik tujuan sesiJudul kode pendek prodi nisn label status kategori'.split(' ');
const o=e=>Object.assign(Object.fromEntries(K.map(k=>[k,X+k])),e),ts=Date.now(),td='2026-12-22';
S.user={id:'u1',nama:'Pak Uji Coba Panjang Sekali Namanya, S.Pd.',username:'uji',role:peran,peran:[peran],aktif:true,kelas:peran==='siswa'?KELAS_UJI:'',sekolah:'MEDINA'};
const u=(id,role,kelas)=>o({id,role,peran:[role],kelas,sekolah:'MEDINA',aktif:true,ts});
S.users=[u('u1',peran,peran==='siswa'?KELAS_UJI:''),u('g1','guru',''),u('s1','siswa','X'),u('s2','siswa','XII')];
S.results=[o({id:'r1',ts,kelas:'X',sid:'s1',tipe:'Latihan',score:80,kompeten:true,detik:60,payload:'{}'})];
S.lkpd=[o({id:'l1',ts,kelas:'X',sid:'s1',score:80,practice:80,theory:80,kompeten:true,payload:'{}',koreksi:'',verifTs:0})];
S.observasi=['guru','siswa','ukk'].map((t,i)=>o({id:'o'+i,ts,tipe:t,guruId:'g1',kelas:'XII',tanggal:td,pengamatId:'u1',skor:80,payload:'{}'}));
AKD.D={tahun:[o({id:'t1',aktif:true,semester:'Ganjil'})],kelas:[o({id:'k1',tingkat:'X',anggota:['s1'],waliId:'g1',sekolah:'MEDINA'})],mapel:[o({id:'m1',kelompok:'umum',jp:2,kata:[X],cp:[],tingkat:['X'],sekolah:'MEDINA'})],tugas:[o({id:'tg1',guruId:'g1',mapelId:'m1',kelasId:'k1',jp:2,sekolah:'MEDINA',aktif:true})],guru:[o({id:'g1',sekolah:'MEDINA'})]};AKD.loaded=true;AKD.seeded=true;akLoad=async()=>{};
ALM.rows=[o({id:'a1',tahun:'2025',sekolah:'MEDINA',ts,tracer:null})];ALM.loaded=true;
const p=e=>o(Object.assign({sid:'s2',sekolah:'MEDINA',tanggal:td,ts,jam:'08:00',tid:'tp1',tempatId:'tp1',guruId:'u1',kelas:'XII',foto:'',acc:5,lat:-6.9,lng:107.6,jarak:10},e));
PK.D={tempat:[p({id:'tp1',radius:100,kuota:3})],tugas:[p({id:'tu1',mulai:'2026-12-01',selesai:'2027-03-01'})],absen:[p({id:'ab1',tipe:'masuk',status:'hadir'})],jurnal:[p({id:'j1'})],kunjungan:[p({id:'kj1'})],nilai:[p({id:'n1',aspek:{},skor:{}})],cek:[],setelan:[],koreksi:[],koreksisiswa:[],info:[p({id:'i1'})],absenkelas:[],selfiekelas:[]};PK.loaded=true;pkLoad=async()=>{};
S.tab='beranda';V.mode='list';render()}"""
CEK="""()=>{const d=document.documentElement,m=document.querySelector('#app main');
return {gulir:d.scrollWidth-d.clientWidth,suntik:!!window.__x||!!document.querySelector('img[src=x]'),isi:m?m.innerText.trim().length:0}}"""
def konteks(b,gelap):
    ctx=b.new_context(viewport={'width':360,'height':780},service_workers='block',color_scheme='dark' if gelap else 'light')
    ctx.route('**/*',lambda r: r.continue_() if r.request.url.startswith(URL) else r.abort())
    return ctx
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    ctx=konteks(b,False)
    halaman=sorted(x.relative_to(ROOT).as_posix().removeprefix('public/') for x in list(ROOT.glob('*.html'))+list(ROOT.glob('public/*.html'))+list(ROOT.glob('smk-*/*.html')) if not x.name.startswith('google'))
    for h in halaman+['index.html?s=medina','index.html?s=df']:
        pg=ctx.new_page();galat=[];pg.on('pageerror',lambda e:galat.append(str(e)))
        pg.goto(URL+h);pg.wait_for_timeout(500)
        o=pg.evaluate("()=>({g:document.documentElement.scrollWidth-document.documentElement.clientWidth,h:!!document.querySelector('h1')})")
        T(h+' tanpa galat',not galat,galat[:2]);T(h+' tanpa gulir samping',o['g']<=0,o);T(h+' punya judul',o['h'])
        pg.close()
    ctx.close()
    layar=0
    for i,peran in enumerate(['admin','guru','siswa','kepsek','proktor','pengawas','hubin','pengawassek','penguji','siswa XII']):
        peran,kelas=(peran.split()+['X'])[:2]
        ctx=konteks(b,i%2==1);pg=ctx.new_page();galat=[];pg.on('pageerror',lambda e:galat.append(str(e)));pg.on('dialog',lambda d:d.dismiss())
        pg.goto(URL+'index.html?s=medina');pg.wait_for_function("typeof render==='function'&&typeof akCek==='function'");pg.wait_for_timeout(600)
        pg.evaluate(DATA,[peran,kelas]);pg.wait_for_timeout(900)
        menu=pg.evaluate("[...new Set([...document.querySelectorAll('#drawer [data-act=menu]')].map(e=>e.dataset.v))]")
        T(peran+': laci menu terisi',len(menu)>0)
        for m in menu:
            n=len(galat)
            pg.evaluate("m=>{const e=[...document.querySelectorAll('#drawer [data-act=menu]')].find(x=>x.dataset.v===m);if(e)e.click()}",m)
            pg.wait_for_timeout(250)
            pg.evaluate("()=>document.querySelectorAll('#app details').forEach(d=>d.open=true)");pg.wait_for_timeout(100)
            o=pg.evaluate(CEK);layar+=1
            T('%s %s tanpa galat'%(peran,m),not galat[n:],galat[n:][:2])
            T('%s %s tanpa gulir samping'%(peran,m),o['gulir']<=0,o)
            T('%s %s ada isinya'%(peran,m),o['isi']>20,o)
            T('%s %s teks pengguna tidak jadi HTML'%(peran,m),not o['suntik'],o)
        ctx.close()
    b.close()
print('%d layar menu, %d halaman; %d pemeriksaan, %d gagal'%(layar,len(halaman)+2,jumlah,gagal))
sys.exit(1 if gagal else 0)

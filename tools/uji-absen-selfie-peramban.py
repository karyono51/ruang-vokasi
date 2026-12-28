#!/usr/bin/env python3
"""Uji peramban: isian Sakit dari menu Absensi harus muncul di Absen selfie kelas (harian dan rekap), lebar 360 px.
Akun "Siswa" tidak ikut rekap, urut NIS, kolom Nama Lengkap terkunci saat digeser. Data contoh di memori; jaringan luar diblokir."""
import sys,pathlib,threading,functools,http.server,datetime
try:
    from playwright.sync_api import sync_playwright
except Exception:
    print('DILEWATI: Playwright Python belum terpasang.');sys.exit(0)
ROOT=pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
URL='http://127.0.0.1:%d/'%srv.server_port
gagal=[]
def T(n,c,info=''):
    if not c: gagal.append(n);print('  GAGAL',n,info)
SET="""()=>{const nm=['ALGOFARI RUSTANDI','MUHAMMAD AZRIL IRHAM','MUHAMMAD PASHA PUTRA DARMAWAN','ALIF CAHAYA ABDUL RAZZAQ','Siswa'];
 const sis=nm.map((n,i)=>({id:'s'+i,nama:n,username:['26271035','26271055','26271056','26271040','siswa'][i],role:'siswa',peran:['siswa'],kelas:'X',sekolah:'MEDINA',aktif:true}));
 const g={id:'g1',nama:'Guru Uji',username:'guru',role:'guru',peran:['guru'],sekolah:'MEDINA',aktif:true};
 S.user=g;S.users=[g,...sis];sis.push({id:'x1',nama:'Siswa XdF',username:'25262524',role:'siswa',peran:['siswa'],kelas:'X',sekolah:'DF',aktif:true});S.users=[g,...sis];const ids=sis.map(u=>u.id);
 AKD.D.kelas=[{id:'r1',nama:'X TSM-1',tingkat:'X',sekolah:'MEDINA',anggota:ids.slice(),aktif:true,waliId:'g1'}];
 window.abPilihan=()=>[{key:'r1',nama:'X TSM-1',ids:ids,kelas:'X',wali:'g1'}];
 pkLoad=async()=>{};PK.loaded=true;PK.D.selfiekelas=[{id:'sk1',rb:'r1',rn:'X TSM-1',ids:ids,aktif:true,jamMasuk:'07:00',sekolah:'MEDINA'}];
 PK.D.absenkelas=[{id:'a1',sid:'s0',tanggal:'2026-12-27',tipe:'masuk',jam:'13:51',telat:true,rb:'r1',sekolah:'MEDINA'},{id:'a2',sid:'s3',tanggal:'2026-12-26',tipe:'masuk',jam:'06:50',rb:'r1',sekolah:'MEDINA'}];
 S.observasi=[];S.tab='absensi';V.mode='list';render()}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    c=b.new_context(viewport={'width':360,'height':780},service_workers='block',timezone_id='Asia/Jakarta')
    c.route('**/*',lambda r: r.continue_() if r.request.url.startswith(URL) else r.abort())
    pg=c.new_page();galat=[];pg.on('pageerror',lambda e:galat.append(str(e)))
    pg.clock.set_fixed_time(datetime.datetime(2026,12,27,7,10,tzinfo=datetime.timezone.utc))
    pg.goto(URL+'index.html?s=medina');pg.wait_for_function("typeof render==='function'&&!!window.AKSX");pg.wait_for_timeout(600)
    pg.evaluate(SET);pg.wait_for_timeout(1000)
    klik=pg.evaluate("""()=>{for(const x of document.querySelectorAll('button')){if(!/^\\W*Sakit$/.test(x.textContent.trim()))continue;let e=x;for(let i=0;i<4;i++){e=e.parentElement;if(e&&e.textContent.includes('AZRIL')&&!e.textContent.includes('PASHA')){x.click();return true}}}return false}""")
    T('tombol Sakit Azril ada di menu Absensi',klik)
    pg.wait_for_timeout(600);pg.evaluate("document.querySelector('[data-act=aks-staf]').click()");pg.wait_for_timeout(1000)
    t=pg.evaluate("[...document.querySelectorAll('.aks-tab table')].map(t=>[...t.tBodies[0].rows].map(r=>[...r.cells].map(c=>c.textContent)))")
    T('dua tabel tampil',len(t)==2,t)
    if len(t)==2:
        hari,bulan=t
        T('harian: Azril Sakit',[r[4] for r in hari if 'AZRIL' in r[2]]==['Sakit'],hari)
        T('rekap: Azril S 1, A 1',[r[4:9] for r in bulan if 'AZRIL' in r[2]]==[['0','0','0','1','1']],bulan)
        T('akun Siswa tidak ikut',all(r[2]!='Siswa' for r in hari+bulan))
        T('urut NIS',[r[1] for r in bulan]==sorted(r[1] for r in bulan),bulan)
    k=pg.evaluate("[...document.querySelectorAll('.aks-tab')].map(e=>{e.scrollLeft=999;const n=e.querySelector('tbody td:nth-child(3)');return [e.scrollLeft>0,Math.round(n.getBoundingClientRect().left-e.getBoundingClientRect().left),getComputedStyle(n).textAlign]})")
    T('kolom Nama terkunci dan rata kiri',len(k)==2 and all(x==[True,0,'left'] for x in k),k)
    T('halaman tidak melebar',pg.evaluate("document.documentElement.scrollWidth")<=360)
    T('tanpa galat',not galat,galat[:2])
    UJI="""([peran,saklar])=>{S.user.peran=[peran];S.user.role=peran;S.act=peran;localStorage.setItem('tbsm-contoh-tampil',saklar);
      const k=AKD.D.kelas[0];AKSX.renderStaf();const d=document.createElement('div');d.innerHTML=akAnggotaHtml('r1');
      return {rombel:akSiswaRombel(k).map(u=>u.nama),luar:[...d.querySelectorAll('.ak-ang')].map(e=>e.textContent).filter(t=>t.includes('Siswa')),
       selfie:[...document.querySelectorAll('.aks-tab tbody tr')].map(r=>r.cells[2].textContent),peringatan:document.querySelector('.aks-body').textContent.includes('Perlu diperiksa')}}"""
    for peran in ('guru','admin'):
        for saklar in ('0','1'):
            o=pg.evaluate(UJI,[peran,saklar]);n=peran+' saklar '+saklar
            T(n+': rombel 4 siswa asli',len(o['rombel'])==4 and not any(x.startswith('Siswa') for x in o['rombel']),o)
            T(n+': akun sekolah lain tidak di lembar selfie','Siswa XdF' not in o['selfie'],o)
            T(n+': contoh sekolah sendiri hanya bila admin menyalakan saklar',('Siswa' in o['selfie'])==(peran=='admin' and saklar=='1'),o)
            T(n+': kedua akun contoh tampil di Atur anggota',len(o['luar'])==2,o)
            T(n+': tanpa peringatan beda daftar',not o['peringatan'],o)
    # admin mengeluarkan akun sekolah lain lewat layar
    pg.evaluate("()=>{window.akPut=async()=>{};AKSX.state.ov&&AKSX.state.ov.remove();S.tab='akademik';AKD.loaded=true;AKD.mem='r1';AKD.memSel=null;const d=document.createElement('div');d.id='uji';d.innerHTML=akAnggotaHtml('r1');document.body.prepend(d)}")
    pg.click('#uji input[data-akm=x1]');pg.click('#uji [data-akd=ang-simpan]');pg.wait_for_timeout(500)
    a=pg.evaluate('AKD.D.kelas[0].anggota')
    T('Simpan anggota mengeluarkan Siswa XdF saja','x1' not in a and len(a)==5,a)
    T('tanpa galat di akhir',not galat,galat[:2])
    b.close()
print('absen selfie peramban: %d gagal'%len(gagal))
sys.exit(1 if gagal else 0)

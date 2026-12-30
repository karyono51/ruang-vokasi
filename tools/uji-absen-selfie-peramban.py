#!/usr/bin/env python3
"""Uji peramban: isian Sakit dari menu Absensi harus muncul di Absen selfie kelas (harian dan rekap), lebar 360 px.
Akun "Siswa" tidak ikut rekap, urut NIS. Data contoh di memori; jaringan luar diblokir."""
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
    BACA="""()=>{const b=(q,f)=>[...document.querySelectorAll(q)].map(r=>{const m=r.querySelector('b').textContent.match(/^(\\d+)\\. (.*)$/),n=r.querySelector('.note').textContent.split(' · ');return [m[1],n[0],m[2],n[1],...f(r)]});
      return [b('#aks-hr .abrow',r=>[r.querySelector('.abrow-h .pill').textContent]),b('#aks-rk .abrk',r=>[...r.querySelectorAll('.abrk-c .pill')].map(x=>x.textContent.split(' ')[1]))]}"""
    t=pg.evaluate(BACA)
    T('daftar harian dan rekap tampil',all(t),t)
    if len(t)==2:
        hari,bulan=t
        T('harian: Azril Sakit',[r[4] for r in hari if 'AZRIL' in r[2]]==['Sakit'],hari)
        T('rekap: Azril S 1, A 1',[r[4:9] for r in bulan if 'AZRIL' in r[2]]==[['0','0','0','1','1']],bulan)
        T('akun Siswa tidak ikut',all(r[2]!='Siswa' for r in hari+bulan))
        T('urut NIS',[r[1] for r in bulan]==sorted(r[1] for r in bulan),bulan)
    T('halaman tidak melebar',pg.evaluate("document.documentElement.scrollWidth")<=360)
    T('tanpa galat',not galat,galat[:2])
    UJI="""([peran,saklar])=>{S.user.peran=[peran];S.user.role=peran;S.act=peran;localStorage.setItem('tbsm-contoh-tampil',saklar);
      const k=AKD.D.kelas[0];AKSX.renderStaf();const d=document.createElement('div');d.innerHTML=akAnggotaHtml('r1');
      return {rombel:akSiswaRombel(k).map(u=>u.nama),luar:[...d.querySelectorAll('.ak-ang')].map(e=>e.textContent).filter(t=>t.includes('Siswa')),
       selfie:[...document.querySelectorAll('#aks-hr .abrow b,#aks-rk .abrk b')].map(b=>b.textContent.replace(/^\\d+\\. /,'')),peringatan:document.querySelector('#ab-selfie').textContent.includes('Perlu diperiksa')}}"""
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
    # siswa: kirim tanpa selfie ditolak, Izin terkirim sekali
    pg.evaluate("""()=>{document.getElementById('uji').remove();const u=S.users.find(x=>x.id==='s1');S.user=u;S.act='siswa';
      window.__kirim=[];pkPut=async(t,o)=>{__kirim.push([t,o]);PK.D.absenkelas.push(o);return true};AKSX.bukaSiswa()}""")
    pg.wait_for_selector('.aks-ov [data-act=aks-kirim]')
    pg.click('.aks-ov [data-act=aks-kirim]');pg.wait_for_timeout(500)
    T('siswa: masuk tanpa selfie tidak terkirim',pg.evaluate('__kirim.length')==0 and pg.locator('.aks-ov [role=alert]').count()==1)
    import base64
    pg.locator('.aks-ov input[type=file]').first.set_input_files({'name':'s.png','mimeType':'image/png','buffer':base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')});pg.wait_for_timeout(800)
    pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/siswa.png')
    T('siswa: foto lama ditolak','Foto lama' in pg.inner_text('.aks-ov'))
    pg.evaluate("""async()=>{const c=document.createElement('canvas');c.width=c.height=64;const b=await new Promise(r=>c.toBlob(r,'image/png'));
      const d=new DataTransfer();d.items.add(new File([b],'s.png',{type:'image/png',lastModified:Date.now()}));
      const i=document.querySelector('.aks-ov [data-aksfoto]');i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))}""");pg.wait_for_timeout(1500)
    T('siswa: foto baru tampil',pg.locator('.aks-ov img.aks-pv').count()==1)
    pg.screenshot(path='/tmp/siswa.png')
    pg.click('.aks-ov [data-act=aks-tipe][data-v=izin]');pg.fill('.aks-ov [data-aksf=cat]',' acara keluarga ')
    pg.click('.aks-ov [data-act=aks-kirim]');pg.wait_for_timeout(1000)
    k=pg.evaluate('__kirim')
    T('siswa: izin terkirim sekali dengan isi benar',len(k)==1 and k[0][0]=='absenkelas' and [k[0][1][x] for x in ('sid','tipe','cat','telat')]==['s1','izin','acara keluarga',False],k)
    T('siswa: lembar tertutup, tanpa galat',pg.locator('.aks-ov').count()==0 and not galat,galat[:2])
    pg.evaluate("AKSX.bukaSiswa()");pg.click('.aks-ov [data-act=aks-tipe][data-v=izin]')
    T('siswa: sudah tercatat, tombol foto hilang',pg.locator('.aks-ov [data-act=aks-foto]').count()==0 and 'sudah tercatat' in pg.inner_text('.aks-ov'))
    pg.evaluate("""()=>{document.querySelector('.aks-ov [data-act=aks-tutup]').click();S.tab='beranda';render()}""");pg.wait_for_timeout(800)
    T('kartu siswa: nama kelas satu baris',pg.evaluate("document.querySelector('.aks-kartu .card b').getBoundingClientRect().height")<40)
    pg.evaluate("PK.D.absenkelas.forEach(x=>{x.foto='data:image/gif;base64,R0lGODlhAQABAIAAAHd3dwAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw=='});render()");pg.wait_for_timeout(600)
    T('siswa: bukti foto tampil di kartu',pg.locator('.aks-kartu .aks-bukti img[src]').count()>0)
    pg.locator('.aks-kartu').screenshot(path='/tmp/kartu.png')
    pg.evaluate("()=>{const u=S.users.find(x=>x.id==='g1');S.user=u;S.act='guru';S.tab='absensi';render()}");pg.wait_for_timeout(500)
    pg.evaluate("AKSX.state.tgl='2026-12-27';AKSX.buka()");pg.wait_for_timeout(1200)
    pg.locator('#aks-hr').screenshot(path='/tmp/guru.png')
    T('guru: ringkasan tampil, tidak melebar',pg.locator('#aks-hr .abf button').count()==6 and pg.evaluate('document.documentElement.scrollWidth')<=360)
    b.close()
print('absen selfie peramban: %d gagal'%len(gagal))
sys.exit(1 if gagal else 0)

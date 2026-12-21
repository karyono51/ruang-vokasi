#!/usr/bin/env python3
"""Uji browser: formulir Observasi UKK di aplikasi asli, tampilan React dibandingkan dengan HTML lama (bundel diblokir) pada 390 px,
lalu pengisian sampai Simpan pada hasil React. Tanpa jaringan luar. Jalankan: python3 tools/uji-observasi-ukk-form-peramban.py [folder-tangkapan-layar]"""
import sys,pathlib,threading,functools,http.server
try:
    from playwright.sync_api import sync_playwright
except Exception:
    print('DILEWATI: Playwright Python belum terpasang.');sys.exit(0)
ROOT=pathlib.Path(__file__).resolve().parent.parent
SHOT=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
URL='http://127.0.0.1:%d/'%srv.server_port
gagal=0;jumlah=0
def T(n,c,info=''):
    global gagal,jumlah
    jumlah+=1
    if not c: gagal+=1;print('  GAGAL',n,info)
ISI="""(peran)=>{
 S.user={id:'u1',nama:'Pak Uji',username:'uji',role:peran,peran:[peran],aktif:true};
 var s=(i,n)=>({id:'s'+i,nama:n,username:'s'+i,role:'siswa',peran:['siswa'],kelas:'XII',aktif:true});
 S.users=[S.user,s(1,'Sari Rina'),s(2,'Dani <b>x</b>')];S.observasi=[];
 S.tab='observasi-ukk';OU.mode='list';OU.d=null;OU.ds=null;OU.rb='kXII';render();}"""
DIREACT="['obu-identitas','obu-butir'].every(id=>{var e=document.getElementById(id);return e&&Object.keys(e).some(k=>k.startsWith('__reactContainer'))})"
POHON="""()=>['obu-identitas','obu-butir'].map(id=>{var f=n=>n.nodeType===3?n.textContent:'<'+n.tagName+' '+[...n.attributes].filter(a=>!['value','selected','data-react'].includes(a.name)).map(a=>a.name+'='+(a.name==='style'?n.style.cssText:a.value)).sort().join(' ')+(('value' in n)&&n.tagName!=='BUTTON'?' ='+n.value:'')+'>'+[...(n.normalize(),n.childNodes)].map(f).join('')+'</>';return f(document.getElementById(id))})"""
def buka(b,peran,react,lebar=390,gelap=False):
    ctx=b.new_context(viewport={'width':lebar,'height':844},service_workers='block',color_scheme='dark' if gelap else 'light',reduced_motion='reduce')
    def rute(r):
        u=r.request.url
        if not u.startswith(URL) or (not react and 'observasi-react.js' in u): return r.abort()
        r.continue_()
    ctx.route('**/*',rute)
    pg=ctx.new_page();galat=[];pg.on('pageerror',lambda e:galat.append(str(e)))
    pg.goto(URL+'index.html');pg.wait_for_function("typeof render==='function'&&typeof obuListView==='function'");pg.wait_for_timeout(600)
    pg.evaluate(ISI,peran);pg.wait_for_timeout(700)
    pg.click('[data-act=obu-new]')
    if react: pg.wait_for_function(DIREACT)
    pg.wait_for_timeout(700)
    return ctx,pg,galat
def tunggu(pg): pg.wait_for_timeout(300);pg.wait_for_function(DIREACT);pg.wait_for_timeout(200)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for peran,lebar,gelap in [('admin',390,False),('guru',360,False),('guru',390,True)]:
        dom=[];foto=[];nama='%s-%d%s'%(peran,lebar,'-gelap' if gelap else '')
        for react in (False,True):
            ctx,pg,galat=buka(b,peran,react,lebar,gelap)
            dom.append(pg.evaluate(POHON));pg.evaluate("document.activeElement&&document.activeElement.blur()")
            pg.evaluate('document.fonts.ready.then(()=>1)');foto.append(pg.screenshot(full_page=True,animations='disabled',mask=[pg.locator('header')]))
            T(nama+' tanpa galat',not galat,galat[:2])
            T(nama+' tanpa gulir samping',pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
            if SHOT: (SHOT/('form-%s-%s.png'%(nama,'react' if react else 'lama'))).write_bytes(foto[-1])
            ctx.close()
        T(nama+' DOM sama',dom[0]==dom[1],next((x[i-100:i+100]+' || '+y[i-100:i+100] for x,y in zip(*dom) if x!=y for i in [next((k for k,(c,d) in enumerate(zip(x,y)) if c!=d),0)]),''))
        T(nama+' tangkapan layar sama persis',foto[0]==foto[1])
    # pengisian pada hasil React
    ctx,pg,galat=buka(b,'guru',True)
    pg.select_option('[data-obu=sel]','s1');tunggu(pg)
    T('pilih siswa',pg.evaluate("OU.d.sel")=='s1' and pg.input_value('[data-obu=sel]')=='s1')
    ids=pg.evaluate("obuLb(OU.d.lembar).flat.map(i=>i.id)");a=ids[0]
    kartu='#obi-'+a
    pg.click(kartu+' button[data-v="4"]')
    T('tombol skala mengatur rentang',pg.get_attribute(kartu+' .obu-nil','min')=='91' and pg.get_attribute(kartu,'data-s')=='4')
    pg.fill(kartu+' .obu-nil','50')
    T('nilai di luar rentang ditandai',pg.get_attribute(kartu+' .obu-nil','aria-invalid')=='true' and 'Nilai harus' in pg.inner_text(kartu))
    pg.fill(kartu+' .obu-nil','95');pg.click(kartu+' summary');pg.fill(kartu+' .obu-cat','rapi')
    T('nilai dan catatan tercatat',pg.evaluate("a=>OU.d.nilai[a]===95&&OU.d.cat[a]==='rapi'",a))
    for i in ids:
        pg.click('#obi-%s button[data-v="3"]'%i);pg.fill('#obi-%s .obu-nil'%i,'80')
    T('ringkasan bawah lengkap',pg.inner_text('#obuprog2')==str(len(ids)) and 'Nilai 80' in pg.inner_text('#obunilai2'))
    pg.click('[data-act=obu-slot][data-v=siswa]');tunggu(pg)
    T('siswa kedua: draf baru',pg.evaluate("OU.ds.length")==2 and pg.input_value('[data-obu=sel]')=='')
    pg.click('[data-act=obu-slot][data-v="0"]');tunggu(pg)
    T('kembali ke siswa pertama: isian utuh',pg.input_value(kartu+' .obu-nil')=='80' and pg.input_value(kartu+' .obu-cat')=='rapi' and pg.get_attribute(kartu+' button[data-v="3"]','aria-pressed')=='true')
    pg.wait_for_timeout(600);pg.reload();pg.wait_for_function("typeof render==='function'&&typeof obuListView==='function'");pg.wait_for_timeout(600)
    pg.evaluate("""()=>{S.user={id:'u1',nama:'Pak Uji',username:'uji',role:'guru',peran:['guru'],aktif:true};S.users=[S.user,{id:'s1',nama:'Sari Rina',role:'siswa',peran:['siswa'],kelas:'XII',aktif:true}];S.observasi=[];S.tab='observasi-ukk';render()}""");tunggu(pg)
    T('draf dipulihkan setelah muat ulang',pg.input_value(kartu+' .obu-nil')=='80' and pg.input_value('[data-obu=sel]')=='s1')
    pg.click('[data-act=obu-save]');pg.wait_for_timeout(900)
    T('Simpan menyimpan nilai',pg.evaluate("S.observasi.length===1&&S.observasi[0].skor===80&&S.observasi[0].guruId==='s1'"),pg.evaluate("JSON.stringify(S.observasi).slice(0,200)"))
    pg.evaluate("()=>{OU.mode='list';OU.d=null;OU.ds=null;render()}");pg.wait_for_timeout(600)
    pg.click('[data-act=obu-edit]');tunggu(pg)
    T('Ubah memuat nilai tersimpan',pg.input_value(kartu+' .obu-nil')=='80' and pg.input_value(kartu+' .obu-cat')=='rapi')
    T('pengisian tanpa galat',not galat,galat[:3]);ctx.close()
    # enter di kolom nilai, dan nama manual pada rombel Akademik
    for pilih,kelas in [('r10',None),('r12','X')]:
        ctx,pg,galat=buka(b,'guru',True)
        pg.evaluate("""rb=>{window.abPilihan=()=>[{key:'r10',nama:'X TSM 1',tingkat:'X',ids:[]},{key:'r12',nama:'XII TSM',tingkat:'XII',ids:[]}];OU.mode='list';OU.d=null;OU.ds=null;OU.rb=rb;render()}""",pilih)
        pg.wait_for_timeout(600);pg.click('[data-act=obu-new]');tunggu(pg)
        pg.select_option('[data-obu=sel]','__lain');tunggu(pg);pg.fill('[data-obu=nama]','Tes Manual')
        if kelas: pg.select_option('[data-obu=kelas]',kelas);tunggu(pg)
        ids=pg.evaluate("obuLb(OU.d.lembar).flat.map(i=>i.id)")
        for i in ids[:2]: pg.evaluate("""i=>{OU.d.lvl[i]=0;delete OU.d.lvl[i];delete OU.d.nilai[i]}""",i)
        pg.evaluate("render()");tunggu(pg)
        fokus="()=>[(document.activeElement.closest('.obu-item')||{}).id,document.activeElement.tagName,document.activeElement.dataset.v||'']"
        pg.click('#obi-%s button[data-v="3"]'%ids[0]);pg.fill('#obi-%s .obu-nil'%ids[0],'80');pg.press('#obi-%s .obu-nil'%ids[0],'Enter')
        T(pilih+' enter: aspek berikut terkunci, fokus ke tombol skala 1-nya',pg.evaluate(fokus)==['obi-'+ids[1],'BUTTON','1'],pg.evaluate(fokus))
        pg.click('#obi-%s button[data-v="3"]'%ids[1]);pg.fill('#obi-%s .obu-nil'%ids[1],'80');pg.click('#obi-%s button[data-v="3"]'%ids[2]);pg.fill('#obi-%s .obu-nil'%ids[1],'80');pg.press('#obi-%s .obu-nil'%ids[1],'Enter')
        T(pilih+' enter: aspek berikut terbuka, fokus ke kolom nilainya',pg.evaluate(fokus)[:2]==['obi-'+ids[2],'INPUT'],pg.evaluate(fokus))
        for i in ids: pg.click('#obi-%s button[data-v="3"]'%i);pg.fill('#obi-%s .obu-nil'%i,'80')
        pg.press('#obi-%s .obu-nil'%ids[-1],'Enter')
        T(pilih+' enter di aspek terakhir menutup keyboard',pg.evaluate("document.activeElement===document.body"))
        pg.click('[data-act=obu-save]');pg.wait_for_timeout(1200)
        T(pilih+' nama manual tampil di daftar setelah Simpan',pg.locator('#obu-daftar article').count()==1 and 'Tes Manual' in pg.inner_text('#obu-daftar'),pg.evaluate("[S.observasi.length,OU.rb]"))
        T(pilih+' tanpa galat',not galat,galat[:2]);ctx.close()
    b.close()
srv.shutdown()
print('Uji peramban formulir UKK:',jumlah-gagal,'dari',jumlah,'lolos');sys.exit(1 if gagal else 0)

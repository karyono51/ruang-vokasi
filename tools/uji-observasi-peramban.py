#!/usr/bin/env python3
"""Uji browser: daftar Observasi guru dan LKPD Praktik di aplikasi asli (index.html), tampilan React dibandingkan
dengan tampilan lama (bundel diblokir), di layar 390 px. Tanpa jaringan luar; data contoh di memori.
Butuh Playwright. Jalankan: python3 tools/uji-observasi-peramban.py [folder-tangkapan-layar]"""
import sys,pathlib,threading,functools,http.server
from playwright.sync_api import sync_playwright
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
ISI="""([peran,tab])=>{
 S.user={id:'u1',nama:'Pak Uji',username:'uji',role:peran,peran:[peran],aktif:true};
 var r=(i,o)=>Object.assign({id:'o'+i,ts:i,tipe:'guru',guru:'Bu Sari',mapel:'Sistem Rem',kelas:'XII',tanggal:'2026-12-1'+i,skor:88,kategori:'Sangat Baik',pengamat:'Pak Uji',pengamatId:'u1',payload:'{"nilai":{"o1":4}}'},o);
 S.observasi=[r(1,{}),r(2,{guru:'Pak Dani <b>x</b>',skor:55,kategori:'Cukup',pengamat:'Orang Lain',pengamatId:'u2'}),r(3,{guru:'Bu Rina',skor:70,kategori:'Baik'}),r(4,{guru:'Pak Eko',skor:30,kategori:'Kurang'}),
  r(5,{tipe:'siswa',guru:'Andi Saputra',mapel:'Pemeriksaan Rem Cakram',kategori:'Kompeten',skor:80}),r(6,{tipe:'ukk',guru:'Tidak Boleh Tampil'})];
 S.tab=tab;render();}"""
def buka(b,peran,tab,react,lebar=390,gelap=False):
    ctx=b.new_context(viewport={'width':lebar,'height':844},service_workers='block',color_scheme='dark' if gelap else 'light')
    def rute(route):
        u=route.request.url
        if not u.startswith(URL) or (not react and 'observasi-react.js' in u): return route.abort()
        route.continue_()
    ctx.route('**/*',rute)
    pg=ctx.new_page();galat=[];pg.on('pageerror',lambda e:galat.append(str(e)))
    pg.goto(URL+'index.html');pg.wait_for_function("typeof render==='function'&&typeof obsListView==='function'");pg.wait_for_timeout(600)
    pg.evaluate(ISI,[peran,tab])
    if react: pg.wait_for_function("window.ObservasiReact && Object.keys(document.getElementById('obs-daftar')).some(k=>k.startsWith('__reactContainer'))")
    pg.wait_for_timeout(500)
    return ctx,pg,galat
POHON="""()=>['obs-statistik','obs-daftar'].map(id=>{var f=n=>n.nodeType===3?n.textContent:'<'+n.tagName+' '+[...n.attributes].map(a=>a.name+'='+(a.name==='style'?n.style.cssText:a.value)).sort().join(' ')+'>'+[...(n.normalize(),n.childNodes)].map(f).join('')+'</>';return f(document.getElementById(id))})"""
def teks(pg,s): return pg.locator(s).all_inner_texts()
with sync_playwright() as p:
    b=p.chromium.launch()
    for peran,tab in [('admin','observasi'),('admin','observasi-siswa'),('guru','observasi'),('kepsek','observasi'),('pengawassek','observasi')]:
        hasil=[];kartu=[]
        for react in (False,True):
            ctx,pg,galat=buka(b,peran,tab,react)
            hasil.append(pg.evaluate(POHON));kartu.append(pg.locator('#obs-daftar article').count())
            T('%s %s react=%s tanpa galat'%(peran,tab,react),not galat,galat[:2])
            if react and SHOT: pg.screenshot(path=str(SHOT/('%s-%s.png'%(peran,tab))),full_page=True)
            ctx.close()
        T('%s %s DOM sama'%(peran,tab),hasil[0]==hasil[1],'\n'+str(hasil[0])[:600]+'\n'+str(hasil[1])[:600])
        T('%s %s ada kartu'%(peran,tab),kartu[0]==kartu[1]>0,kartu)
        print(peran,tab,'kartu',kartu)
    ctx,pg,galat=buka(b,'admin','observasi',True)
    T('empat kartu guru, UKK tidak ikut',pg.locator('#obs-daftar article').count()==4 and 'Tidak Boleh' not in pg.inner_text('#app'))
    pg.click('[data-act=ob-view][data-v=o1]');T('Lihat membuka detail','Detail observasi' in pg.inner_text('#app'))
    pg.evaluate("()=>{OB.mode='list';OB.view=null;render()}");pg.wait_for_timeout(200)
    pg.click('[data-act=ob-edit][data-v=o3]');T('Ubah membuka formulir',pg.evaluate("OB.mode==='form'&&OB.d.id==='o3'"))
    pg.evaluate("()=>{OB.mode='list';OB.d=null;render()}");pg.wait_for_timeout(200)
    pg.fill('#obq','rina');pg.press('#obq','Tab');pg.wait_for_timeout(300)
    T('pencarian menyaring',pg.locator('#obs-daftar article').count()==1 and 'Bu Rina' in pg.inner_text('#obs-daftar'))
    pg.fill('#obq','zzz');pg.press('#obq','Tab');pg.wait_for_timeout(300)
    T('pencarian kosong','Tidak ada observasi yang cocok.' in pg.inner_text('#obs-daftar'))
    pg.fill('#obq','');pg.press('#obq','Tab');pg.wait_for_timeout(300)
    pg.click('[data-act=ob-del][data-v=o4]');pg.wait_for_timeout(300)
    pg.get_by_role('button',name='Hapus',exact=True).last.click();pg.wait_for_timeout(500)
    T('Hapus dengan konfirmasi',pg.locator('#obs-daftar article').count()==3 and pg.evaluate("!S.observasi.some(x=>x.id==='o4')"))
    T('interaksi tanpa galat',not galat,galat[:3]);ctx.close()
    ctx,pg,galat=buka(b,'admin','observasi',True)
    n=pg.evaluate("""()=>{S.tab='observasi-ukk';OU.d=obuBaruIsi();OU.ds=[OU.d];OU.mode='form';render();return document.querySelectorAll('.obu-item').length}""")
    T('formulir Observasi UKK terbuka',n>0 and not galat,galat[:2])
    if SHOT: pg.screenshot(path=str(SHOT/'ukk-form.png'))
    ctx.close()
    # peran hanya-lihat: tanda redup harus tetap ada sesudah React menggambar
    redup=[]
    for react in (False,True):
        ctx,pg,galat=buka(b,'kepsek','observasi',react)
        redup.append(pg.evaluate("[...document.querySelectorAll('#obs-daftar .lihat-off')].map(e=>e.dataset.act+':'+e.dataset.v)"));ctx.close()
    T('tombol redup kepala sekolah sama',redup[0]==redup[1] and len(redup[0])>0,redup);print('redup',len(redup[0]),len(redup[1]))
    for lebar,gelap in [(360,False),(390,True)]:
        ctx,pg,galat=buka(b,'admin','observasi',True,lebar,gelap)
        T('tanpa gulir samping %d'%lebar,pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        if SHOT and gelap: pg.screenshot(path=str(SHOT/'gelap.png'),full_page=True)
        ctx.close()
    b.close()
srv.shutdown()
print('Uji peramban Observasi:',jumlah-gagal,'dari',jumlah,'lolos');sys.exit(1 if gagal else 0)

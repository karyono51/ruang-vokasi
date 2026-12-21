#!/usr/bin/env python3
"""Uji browser: daftar Observasi UKK di aplikasi asli (index.html), tampilan React (ObservasiReact.ukk) dibandingkan dengan tampilan lama
(bundel diblokir), di layar 390 px. Tanpa jaringan luar; data contoh di memori.
Butuh Playwright. Jalankan: python3 tools/uji-observasi-ukk-peramban.py [folder-tangkapan-layar]"""
import sys,pathlib,threading,functools,http.server
try:
    from playwright.sync_api import sync_playwright
except Exception:
    print('DILEWATI: Playwright Python belum terpasang.');sys.exit(0)
ROOT=pathlib.Path(__file__).resolve().parent.parent
if not (ROOT/'js'/'observasi-react.js').exists():
    print('DILEWATI: js/observasi-react.js tidak ada.');sys.exit(0)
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
# Lima catatan UKK kelas XII (dua kepunyaan u1, satu berisi HTML, satu lembar tak dikenal), satu kelas XI, dan dua catatan bukan UKK yang tidak boleh muncul.
ISI="""([peran,rb])=>{
 S.user={id:'u1',nama:'Pak Uji',username:'uji',role:peran,peran:[peran],aktif:true};
 var r=(i,o)=>Object.assign({id:'u'+i,ts:i,tipe:'ukk',guru:'Siswa '+i,kelas:'XII',tanggal:'2026-12-1'+i,skor:80,kategori:'Kompeten',pengamat:'Pak Uji',pengamatId:'u1',payload:'{"v":2,"nilai":{},"lvl":{}}'},o);
 S.observasi=[r(1,{skor:95,guru:'Sari Rina'}),r(2,{skor:65,guru:'Dani <b>x</b> & "Co"',pengamat:'Orang Lain',pengamatId:'u2'}),r(3,{skor:80,guru:'Eko'}),r(4,{skor:40,guru:'Fira'}),
  r(5,{skor:91,guru:'Gita',payload:'{"lembar":"tidak-ada"}'}),r(6,{kelas:'XI',guru:'Tingkat Lain'}),r(7,{tipe:'guru',guru:'Bukan UKK'}),r(8,{tipe:'siswa',guru:'Bukan UKK Juga'})];
 S.tab='observasi-ukk';OU.mode='list';OU.view=null;OU.d=null;OU.q='';OU.rb=rb;render();}"""
def buka(b,peran,react,lebar=390,gelap=False,stub=False,rb='kXII'):
    ctx=b.new_context(viewport={'width':lebar,'height':844},service_workers='block',color_scheme='dark' if gelap else 'light')
    def rute(route):
        u=route.request.url
        if not u.startswith(URL): return route.abort()
        if 'observasi-react.js' in u:
            if stub: return route.fulfill(status=200,content_type='application/javascript',body='window.ObservasiReact={daftar:function(){}};')  # bundel lama tanpa ukk
            if not react: return route.abort()
        route.continue_()
    ctx.route('**/*',rute)
    pg=ctx.new_page();galat=[];pg.on('pageerror',lambda e:galat.append(str(e)))
    pg.goto(URL+'index.html');pg.wait_for_function("typeof render==='function'&&typeof obuListView==='function'");pg.wait_for_timeout(600)
    pg.evaluate(ISI,[peran,rb])
    if react and rb: pg.wait_for_function("window.ObservasiReact && window.ObservasiReact.ukk && document.getElementById('obu-daftar') && Object.keys(document.getElementById('obu-daftar')).some(k=>k.startsWith('__reactContainer'))")
    pg.wait_for_timeout(500)
    return ctx,pg,galat
POHON="""()=>['obu-statistik','obu-daftar'].map(id=>{var e=document.getElementById(id);if(!e)return null;var f=n=>n.nodeType===3?n.textContent:'<'+n.tagName+' '+[...n.attributes].map(a=>a.name+'='+(a.name==='style'?n.style.cssText:a.value)).sort().join(' ')+'>'+[...(n.normalize(),n.childNodes)].map(f).join('')+'</>';return f(e)})"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for peran in ['admin','guru','kepsek','pengawassek']:
        hasil=[];kartu=[];tombol=[]
        for react in (False,True):
            ctx,pg,galat=buka(b,peran,react)
            hasil.append(pg.evaluate(POHON));kartu.append(pg.locator('#obu-daftar article').count())
            tombol.append(pg.evaluate("()=>({ubah:document.querySelectorAll('#obu-daftar [data-act=obu-edit]').length,hapus:document.querySelectorAll('#obu-daftar [data-act=obu-del]').length,redup:[...document.querySelectorAll('#obu-daftar .lihat-off')].map(e=>e.dataset.act+':'+e.dataset.v)})"))
            T('%s react=%s tanpa galat'%(peran,react),not galat,galat[:2])
            if react: T('%s daftar benar-benar digambar React'%peran,pg.evaluate("Object.keys(document.getElementById('obu-daftar')).some(k=>k.startsWith('__reactContainer'))"))
            if react and SHOT: pg.screenshot(path=str(SHOT/('ukk-%s.png'%peran)),full_page=True)
            ctx.close()
        T('%s DOM sama (statistik dan kartu)'%peran,hasil[0]==hasil[1],'\n'+str(hasil[0])[:700]+'\n'+str(hasil[1])[:700])
        T('%s jumlah kartu sama dan ada'%peran,kartu[0]==kartu[1]>0,kartu)
        T('%s tombol Ubah/Hapus dan penanda redup sama'%peran,tombol[0]==tombol[1],tombol)
        print(peran,'kartu',kartu,'ubah/hapus',tombol[1]['ubah'],tombol[1]['hapus'],'redup',len(tombol[1]['redup']))
    # aturan peran pada hasil React
    def hitung(peran):
        ctx,pg,galat=buka(b,peran,True);n=pg.evaluate("()=>({k:document.querySelectorAll('#obu-daftar article').length,u:document.querySelectorAll('#obu-daftar [data-act=obu-edit]').length,h:document.querySelectorAll('#obu-daftar [data-act=obu-del]').length,r:document.querySelectorAll('#obu-daftar .lihat-off[aria-disabled=true]').length,t:document.getElementById('app').innerText})");ctx.close();return n
    a=hitung('admin');g=hitung('guru');k=hitung('kepsek')
    T('admin: lima kartu UKK, tanpa catatan bukan UKK dan kelas lain',a['k']==5 and 'Bukan UKK' not in a['t'] and 'Tingkat Lain' not in a['t'],a['k'])
    T('admin boleh mengubah semua',a['u']==5 and a['h']==5,a)
    T('guru hanya melihat catatannya sendiri (4) dan boleh mengubahnya',g['k']==4 and g['u']==4 and 'Orang Lain' not in g['t'],g['k'])
    T('kepala sekolah hanya-lihat: semua Ubah/Hapus redup (seperti tampilan lama)',k['k']==5 and k['u']==5 and k['h']==5 and k['r']==10,{x:k[x] for x in 'kuhr'})
    ctx,pg,galat=buka(b,'kepsek',True)
    pg.click('[data-act=obu-edit][data-v=u3]',force=True);pg.wait_for_timeout(400)
    T('kepala sekolah: ketuk Ubah ditolak (formulir tidak terbuka)',pg.evaluate("OU.mode==='list'&&!OU.d") and not galat,galat[:2])
    pg.click('[data-act=obu-del][data-v=u3]',force=True);pg.wait_for_timeout(400)
    T('kepala sekolah: ketuk Hapus ditolak (catatan tetap)',pg.evaluate("S.observasi.some(x=>x.id==='u3')") and pg.locator('#obu-daftar article').count()==5,galat[:2]);ctx.close()
    # label kategori mengikuti kriteria, bukan kolom kategori tersimpan
    ctx,pg,galat=buka(b,'admin',True)
    T('kategori dari skor (95 Sangat Kompeten, 65 Cukup, 40 Belum)',pg.locator('#obu-daftar .pill.ok.sk').count()>=1 and 'Cukup Kompeten' in pg.inner_text('#obu-daftar') and 'Belum Kompeten' in pg.inner_text('#obu-daftar'))
    # interaksi di hasil React
    pg.click('[data-act=obu-view][data-v=u1]');pg.wait_for_timeout(300)
    T('Lihat membuka detail',pg.evaluate("OU.mode==='view'&&OU.view.id==='u1'") and not galat,galat[:2])
    pg.evaluate("()=>{OU.mode='list';OU.view=null;render()}");pg.wait_for_timeout(500)
    pg.click('[data-act=obu-edit][data-v=u3]');pg.wait_for_timeout(400)
    T('Ubah membuka formulir',pg.evaluate("OU.mode==='form'&&OU.d.id==='u3'") and pg.locator('.obu-item').count()>0,galat[:2])
    pg.evaluate("()=>{OU.mode='list';OU.d=null;OU.ds=null;render()}");pg.wait_for_function("Object.keys(document.getElementById('obu-daftar')).some(k=>k.startsWith('__reactContainer'))");pg.wait_for_timeout(300)
    pg.fill('#obuq','rina');pg.press('#obuq','Tab');pg.wait_for_timeout(500)
    T('pencarian menyaring (dan statistik tidak ikut)',pg.locator('#obu-daftar article').count()==1 and 'Sari Rina' in pg.inner_text('#obu-daftar') and pg.inner_text('#obu-statistik').count('5')>=1,pg.inner_text('#obu-statistik'))
    pg.fill('#obuq','zzz');pg.press('#obuq','Tab');pg.wait_for_timeout(500)
    T('pencarian kosong','Tidak ada observasi yang cocok.' in pg.inner_text('#obu-daftar'))
    pg.fill('#obuq','');pg.press('#obuq','Tab');pg.wait_for_timeout(500)
    pg.click('[data-act=obu-del][data-v=u4]');pg.wait_for_timeout(400)
    pg.get_by_role('button',name='Hapus',exact=True).last.click();pg.wait_for_timeout(600)
    T('Hapus dengan konfirmasi (daftar ikut diperbarui)',pg.locator('#obu-daftar article').count()==4 and pg.evaluate("!S.observasi.some(x=>x.id==='u4')"),pg.locator('#obu-daftar article').count())
    T('interaksi tanpa galat',not galat,galat[:3]);ctx.close()
    # rombel belum dipilih: tidak ada daftar dan tidak ada galat
    ctx,pg,galat=buka(b,'admin',True,rb='')
    T('tanpa rombel: tidak ada daftar, ada petunjuk',pg.locator('#obu-daftar').count()==0 and 'Pilih rombel' in pg.inner_text('#app') and not galat,galat[:2]);ctx.close()
    # bundel lama tanpa ukk (cache offline lama): tampilan lama tetap, tanpa galat
    ctx,pg,galat=buka(b,'admin',False,stub=True);pg.wait_for_timeout(800)
    T('bundel lama tanpa ukk: HTML lama tetap',pg.locator('#obu-daftar article').count()==5 and not galat and not pg.evaluate("Object.keys(document.getElementById('obu-daftar')).some(k=>k.startsWith('__reactContainer'))"),galat[:2]);ctx.close()
    for lebar,gelap in [(360,False),(390,True)]:
        ctx,pg,galat=buka(b,'admin',True,lebar,gelap)
        T('tanpa gulir samping %d'%lebar,pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        if SHOT and gelap: pg.screenshot(path=str(SHOT/'ukk-gelap.png'),full_page=True)
        ctx.close()
    b.close()
srv.shutdown()
print('Uji peramban Observasi UKK:',jumlah-gagal,'dari',jumlah,'lolos');sys.exit(1 if gagal else 0)

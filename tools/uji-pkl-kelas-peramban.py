#!/usr/bin/env python3
"""Uji peramban: PKL hanya untuk siswa kelas XII (menu samping, pintasan Beranda, alamat #pkl, kartu absen). Staf tidak terpengaruh.
Data contoh di memori; jaringan luar diblokir."""
import sys,pathlib,threading,functools,http.server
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
gagal=0;jumlah=0
def T(n,c,info=''):
    global gagal,jumlah
    jumlah+=1
    if not c: gagal+=1;print('  GAGAL',n,info)
# Tiap siswa diberi penempatan PKL aktif, untuk membuktikan bahwa selain XII tetap tidak diarahkan ke PKL.
ISI="""([peran,kelas])=>{const u={id:'u1',nama:'Uji',username:'uji',role:peran,peran:[peran],kelas,sekolah:'MEDINA',aktif:true};
 S.user=u;S.users=[u];pkLoad=async()=>{};PK.loaded=true;
 PK.D.tempat=[{id:'tp1',nama:'Bengkel Uji',sekolah:'MEDINA'}];
 PK.D.tugas=[{id:'tg1',sid:'u1',tempatId:'tp1',status:'aktif',mulai:'2020-01-01',selesai:'2099-12-31',sekolah:'MEDINA'}];
 S.tab='beranda';V.mode='list';render()}"""
BACA="""()=>({laci:!!document.querySelector('#drawer [data-v="pkl"]'),ubin:!!document.querySelector('#app main [data-v="pkl"]'),
 sedang:!!pkSedangPkl('u1'),jurnal:!!pkPerluJurnal('u1'),selfiePkl:!!document.querySelector('[data-act="aks-ke-pkl"]')})"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    def buka(peran,kelas):
        ctx=b.new_context(viewport={'width':360,'height':780},service_workers='block')
        ctx.route('**/*',lambda r: r.continue_() if r.request.url.startswith(URL) else r.abort())
        pg=ctx.new_page();galat=[];pg.on('pageerror',lambda e:galat.append(str(e)))
        pg.goto(URL+'index.html?s=medina');pg.wait_for_function("typeof render==='function'&&typeof pkSiswaBukanXII==='function'");pg.wait_for_timeout(600)
        pg.evaluate(ISI,[peran,kelas]);pg.wait_for_timeout(700)
        return ctx,pg,galat
    for kelas,boleh in [('X',False),('XI',False),('',False),('XII',True),('XII TSM 1',True)]:
        ctx,pg,galat=buka('siswa',kelas);o=pg.evaluate(BACA);n='siswa kelas "%s"'%kelas
        T(n+': menu samping PKL',o['laci']==boleh,o)
        T(n+': penempatan aktif berlaku hanya untuk XII',o['sedang']==boleh,o)
        T(n+': kartu Selfie PKL hanya untuk XII',o['selfiePkl']==boleh,o)
        if kelas=='XII': T(n+': pintasan Beranda',o['ubin'],o)
        if not boleh:
            T(n+': tanpa pintasan dan pengingat jurnal',not o['ubin'] and not o['jurnal'],o)
            pg.evaluate("()=>{S.tab='pkl';render()}");pg.wait_for_timeout(300)
            T(n+': membuka PKL dikembalikan ke Beranda',pg.evaluate("S.tab")=='beranda')
        T(n+': tanpa galat',not galat,galat[:2]);ctx.close()
    for peran in ['admin','hubin']:
        ctx,pg,galat=buka(peran,'');o=pg.evaluate(BACA)
        T(peran+': menu PKL tetap ada, penempatan siswa tetap terbaca',o['laci'] and o['sedang'] and not galat,(o,galat[:2]));ctx.close()
    b.close()
print('%d pemeriksaan, %d gagal'%(jumlah,gagal))
sys.exit(1 if gagal else 0)

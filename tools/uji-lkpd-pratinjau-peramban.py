#!/usr/bin/env python3
"""Uji baris tombol pratinjau LKPD dan tombol Pratinjau di editor, Chromium 360 px (data simulasi, server tidak ikut).
Jalankan: python3 tools/uji-lkpd-pratinjau-peramban.py [folder-gambar]. Dilewati bila Playwright tidak ada."""
import sys, pathlib, threading, functools, http.server, json
try:
    from playwright.sync_api import sync_playwright
except Exception:
    print('DILEWATI: Playwright Python belum terpasang.'); sys.exit(0)
ROOT = str(pathlib.Path(__file__).resolve().parent.parent)
SHOT = sys.argv[1] if len(sys.argv) > 1 else ''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/' % srv.server_port
ok = gagal = 0
def cek(nama, kondisi, info=''):
    global ok, gagal
    if kondisi: ok += 1
    else: gagal += 1; print('  GAGAL', nama, info)
def potret(p, n):
    if SHOT: p.screenshot(path='%s/%s.png' % (SHOT, n))
def klik(p, s, t=500): p.locator(s).first.click(); p.wait_for_timeout(t)
MODUL = """()=>{S.user={id:'g1',nama:'Bu Guru',username:'guru',role:'guru',peran:['guru'],aktif:true};
 S.lkpdModules=[{id:'LKPD-UJI1',title:'Servis Rem Depan',kelas:'XII',fase:'F',duration:90,status:'published',active:true,pemilik:'g1',
  tools:['Kunci ring 10','Jangka sorong'],safety:['Pakai sarung tangan'],steps:[['Lepas kaliper',30,'Kendurkan baut kaliper'],['Ukur tebal kampas',40,'Catat hasil'],['Pasang kembali',20,'Kencangkan sesuai torsi']],
  checks:[['Tebal kampas','Min 1,5 mm']]}];lkRefreshModules();render()}"""
def tombol(p): return p.evaluate("()=>[...document.querySelectorAll('.lk-prat button')].map(b=>b.textContent)")
def pratinjau(p, i):
    p.evaluate("(i)=>{S.tab='lkpd';LK.module=i;LK.tab='materi';LK.detail=null;LK.editor=null;LK.preview=true;LK.open=true;render();scrollTo(0,0)}", i); p.wait_for_timeout(800)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    c = b.new_context(viewport={'width': 360, 'height': 780}, service_workers='block')
    c.route('**/*', lambda r: r.continue_() if r.request.url.startswith(URL) else r.abort())
    p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(URL); p.wait_for_timeout(1500); p.evaluate(MODUL)
    p.evaluate("()=>{S.users.push(S.user);document.querySelector('[data-act=menu][data-v^=lkpd]')}"); p.wait_for_timeout(600)
    v2 = p.evaluate("()=>(LKPD_MODULES.find(m=>m.v2&&m.v2.gate)||{}).id||''")
    p.evaluate("()=>{S.user={id:'a1',nama:'Admin',username:'admin',role:'admin',peran:['admin'],aktif:true};render()}"); p.wait_for_timeout(400)
    for nama, mid in (('v1', 'LKPD-UJI1'), ('v2', v2)):
        if not mid: continue
        pratinjau(p, mid)
        t = tombol(p); isi = p.inner_text('#app')
        cek(nama + ' urutan tombol', t[:3] == ['Keluar', 'Edit', 'Cetak'] and t[3:] in ([], ['Cetak kunci']), t)
        if nama == 'v2': cek('v2 ada Cetak kunci', t[-1] == 'Cetak kunci', t)
        cek(nama + ' tanpa Editor Guru dan Rekap', 'Editor Guru' not in isi and 'Rekap LKPD' not in isi)
        cek(nama + ' Cetak hanya sekali', p.locator('[data-act=lk-print]').count() == 1, p.evaluate("()=>[...document.querySelectorAll('[data-act=lk-print]')].map(b=>b.parentElement.outerHTML.slice(0,300))"))
        cek(nama + ' muat 360 px', p.evaluate("()=>document.documentElement.scrollWidth") <= 360)
        potret(p, 'prat-' + nama)
        cek(nama + ' semua tombol bergaya sama', p.evaluate("()=>[...document.querySelectorAll('.lk-prat button')].every(b=>b.className==='btn small')"))
        klik(p, '.lk-prat [data-v]', 900)
        cek(nama + ' Edit membuka editor', p.evaluate("()=>!!LK.editor"))
        urut = p.evaluate("()=>[...document.querySelectorAll('.lke-top button')].map(b=>b.textContent)")
        cek(nama + ' tombol editor', urut == ['Kembali', 'Pratinjau', 'Simpan LKPD'], urut)
        potret(p, 'editor-' + nama)
        klik(p, '[data-lke-a=prat]', 900)
        cek(nama + ' tanpa perubahan langsung pratinjau', p.evaluate("()=>LK.preview&&LK.open&&!LK.editor"))
        klik(p, '[data-act=lk-preview-exit]', 700)
        cek(nama + ' Keluar menutup pratinjau', p.evaluate("()=>!LK.preview"))
    pratinjau(p, v2); klik(p, '.lk-prat [data-v]', 900)
    p.fill('[data-lke=title]', 'Servis Rem Diubah'); p.wait_for_timeout(300)
    klik(p, '[data-lke-a=prat]', 700)
    cek('ada perubahan: minta konfirmasi', 'Simpan LKPD, lalu buka pratinjau' in p.inner_text('body') and p.evaluate("()=>!!LK.editor"))
    p.get_by_role('button', name='Simpan dan pratinjau').last.click(); p.wait_for_timeout(1000)
    cek('tersimpan lalu pratinjau', p.evaluate("()=>LK.preview&&!LK.editor") and 'Servis Rem Diubah' in p.inner_text('#app'), p.inner_text('#app')[:300])
    p.evaluate("()=>{S.user={id:'g2',nama:'Guru Lain',username:'g2',role:'guru',peran:['guru'],aktif:true};render()}"); pratinjau(p, 'LKPD-UJI1')
    cek('bukan pemilik: tanpa Edit', 'Edit' not in tombol(p), tombol(p))
    cek('tanpa galat JS', not errs, errs)
    b.close()
print('Uji pratinjau LKPD: %d dari %d lolos' % (ok, ok + gagal))
srv.shutdown(); sys.exit(1 if gagal else 0)

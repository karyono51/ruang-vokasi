#!/usr/bin/env python3
"""Uji sinkron E-LKPD dengan Peta LKPD dan Modul ajar di Chromium 360 px (index.html asli, data simulasi, server tidak ikut).
Jalankan: python3 tools/uji-lkpd-sinkron-peramban.py [folder-gambar]. Dilewati bila Playwright tidak ada."""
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

def baru(p):
    p.evaluate("()=>{LK.editor=null;lkeDraftClear();S.user={id:'g1',nama:'Bu Guru',username:'guru',role:'guru',peran:['guru'],aktif:true};S.tab='lkpd';S.kelas='X';LK.detail=null;LK.preview=false;LK.open=false;LK.tab='materi';LK.module='';render()}")
    p.wait_for_timeout(400); p.locator('[data-act=lkc-new]').first.click(); p.wait_for_timeout(1500)
S = lambda p, e: p.evaluate('()=>LK.editor.S.' + e)
def pilih(p, sel, v, t=700):
    # Kelas adalah saringan utama: pilih kelas kode itu dulu
    if sel == '[data-sin=kode]':
        kl = p.evaluate("(k)=>(AKD_LKPD_MATRIKS.find(x=>x.k===k)||{}).kl", v)
        if kl and p.input_value('[data-lke=kelas]') != kl: p.select_option('[data-lke=kelas]', kl); p.wait_for_timeout(700)
    if sel == '[data-lke-x=salin]' and not p.locator(sel + ' option[value="%s"]' % v).count():
        p.select_option('[data-lke=kelas]', p.evaluate("(k)=>LKPD_MODULES.find(m=>m.id===k).kelas", v)); p.wait_for_timeout(700)
    p.select_option(sel, v); p.wait_for_timeout(t)
def react(p): return p.evaluate("()=>{var e=document.getElementById('lke-info');return !!e&&Object.keys(e).some(k=>k.indexOf('__reactContainer')===0)}")
def lebar(p): return p.evaluate("()=>document.documentElement.scrollWidth")
def potret(p, n, sel='#lke-info'):
    if SHOT: p.locator(sel).first.screenshot(path='%s/%s.png' % (SHOT, n))

with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []
    c = b.new_context(viewport={'width': 360, 'height': 780}, service_workers='block')
    c.route('**/*', lambda r: r.continue_() if r.request.url.startswith(URL) else r.abort())
    p = c.new_page(); p.on('pageerror', lambda e: errs.append(str(e))); p.on('dialog', lambda d: d.accept())
    p.goto(URL); p.wait_for_timeout(1500)

    baru(p)
    idawal = S(p, 'id')
    cek('kolom ID tidak tampil', p.locator('[data-lke=id]').count() == 0)
    cek('ID acak tidak tampil di layar', idawal not in p.inner_text('body'), idawal)
    cek('pilihan kode = Peta LKPD kelas terpilih', p.locator('[data-sin=kode] option').count() == p.evaluate("()=>AKD_LKPD_MATRIKS.filter(x=>x.kl===LK.editor.S.kelas).length") + 1)
    cek('Kelas di atas Kode', p.evaluate("()=>!!(document.querySelector('[data-lke=kelas]').compareDocumentPosition(document.querySelector('[data-sin=kode]'))&4)"))
    cek('hanya satu isian Kelas', p.locator('[data-lke=kelas]').count() == 1)
    cek('modul belum tampil tanpa kode', p.locator('[data-sin=modul]').count() == 0)
    cek('tab Info digambar React', react(p))

    # kode tanpa LKPD contoh, tanpa Modul ajar
    x = p.evaluate("()=>AKD_LKPD_MATRIKS.find(x=>x.k==='LKPD-TSM-ENG-01')")
    pilih(p, '[data-sin=kode]', x['k'])
    for nama, nilai, harap in (('judul', S(p, 'title'), x['j']), ('kelas', S(p, 'kelas'), x['kl']), ('menit', S(p, 'duration'), x['jp'] * 45),
                               ('prodi', S(p, 'prodi'), 'TSM'), ('cp', S(p, 'cp'), 'ENG'), ('fase', S(p, 'fase'), 'F'), ('kode', S(p, 'kode'), x['k'])):
        cek('dari Peta: ' + nama, nilai == harap, (nilai, harap))
    cek('elemen CP terisi', bool(S(p, 'elemen')), x['el'])
    cek('tujuan awal dari Peta', len(S(p, 'objectives')) == 3)
    cek('ID tidak berubah', S(p, 'id') == idawal)
    cek('Prodi dan CP disembunyikan', p.locator('[data-lke=prodi]').count() == 0)
    cek('catatan belum ada modul', 'Belum ada Modul ajar' in p.inner_text('#lke-info'))
    cek('durasi JP besar tidak ditolak', not p.evaluate("()=>lkeIssues(LK.editor).some(i=>/Alokasi/.test(i.msg))"), S(p, 'duration'))
    cek('React tetap sama dengan HTML (berkode)', react(p))
    cek('360 px tanpa geser samping', lebar(p) <= 360, lebar(p))
    potret(p, '1-kode')

    # ganti kelas: kode kelas lain dilepas beserta isiannya, lalu kembali
    p.select_option('[data-lke=kelas]', 'X'); p.wait_for_timeout(700)
    cek('ganti kelas melepas kode', S(p, 'kode') == '' and S(p, 'title') == '', (S(p, 'kode'), S(p, 'title')))
    pilih(p, '[data-sin=kode]', x['k'])

    # ganti kode: isian otomatis ikut berganti, ketikan guru dipertahankan
    p.fill('[data-lke=unit]', 'Unit ketikan guru')
    p.fill('[data-lke=title]', 'Judul buatan guru')
    y = p.evaluate("()=>AKD_LKPD_MATRIKS.find(x=>x.k==='LKPD-TSM-ENG-02')")
    pilih(p, '[data-sin=kode]', y['k'])
    cek('judul ketikan guru tetap', S(p, 'title') == 'Judul buatan guru')
    cek('unit ketikan guru tetap', S(p, 'unit') == 'Unit ketikan guru')
    cek('menit ikut kode baru', S(p, 'duration') == y['jp'] * 45)
    cek('diberi tahu isian dipertahankan', 'Tetap memakai isian Anda' in p.inner_text('#lke-info'))
    p.click('[data-sin-ganti]'); p.wait_for_timeout(600)
    cek('tombol ganti memakai judul Peta', S(p, 'title') == y['j'])

    # Modul ajar: dibuat lewat layar Modul ajar asli, lalu dilampirkan
    k = 'LKPD-TSM-ENG-03'
    p.evaluate("(k)=>{var b=document.createElement('button');b.dataset.ma=k;document.body.appendChild(b);b.click();b.remove()}", k); p.wait_for_timeout(500)
    p.click('[data-mach=step][data-id="1"]'); p.wait_for_timeout(300)
    p.fill('[data-maf="e.tujuan.0"]', 'Tujuan dari modul guru')
    p.fill('[data-maf="e.teori"]', 'Celah katup | Jarak antara pelatuk dan batang katup\nTanpa pemisah')
    p.fill('[data-maf="e.alat"]', 'Feeler gauge\nKunci ring 10')
    p.fill('[data-maf="e.k3"]', 'Mesin dingin\nPakai wearpack')
    p.fill('[data-maf="e.periksa"]', 'Celah katup IN | 0,10 mm\nCelah katup EX | 0,15 mm')
    potret(p, '2-modul', '#ma-ov')
    p.click('[data-mach=tutup]'); p.wait_for_timeout(400)
    baru(p)
    pilih(p, '[data-sin=kode]', k)
    cek('pilihan Modul muncul', p.locator('[data-sin=modul]').count() == 1)
    cek('belum dilampirkan = belum dipakai', 'Tujuan dari modul guru' not in S(p, 'objectives'))
    urut = p.evaluate("()=>{var h=document.getElementById('lke-info').innerHTML;return [h.indexOf('data-lke=\"title\"'),h.indexOf('data-sin=\"modul\"'),h.indexOf('data-lke=\"unit\"')]}")
    cek('Modul tepat di bawah Judul', 0 <= urut[0] < urut[1] < urut[2], urut)
    pilih(p, '[data-sin=modul]', '1')
    cek('tujuan dari modul', S(p, 'objectives')[0] == 'Tujuan dari modul guru')
    cek('teori dari modul', S(p, 'theory') == [['Celah katup', 'Jarak antara pelatuk dan batang katup'], ['Teori', 'Tanpa pemisah']], S(p, 'theory'))
    cek('alat dari modul', S(p, 'tools') == ['Feeler gauge', 'Kunci ring 10'])
    cek('K3 dari modul', S(p, 'safety') == ['Mesin dingin', 'Pakai wearpack'])
    cek('langkah = pertemuan, jumlah menit cocok', sum(s['m'] for s in S(p, 'steps')) == S(p, 'duration'), S(p, 'steps'))
    cek('React sama dengan HTML (modul)', react(p))
    cek('pemeriksaan dari modul', S(p, 'checks') == [['Celah katup IN', '0,10 mm'], ['Celah katup EX', '0,15 mm']], S(p, 'checks'))
    potret(p, '3-lampir')
    pilih(p, '[data-sin=modul]', '')
    cek('lepas modul: isi modul dicabut', S(p, 'safety') == [''] and S(p, 'tools') == [''] and S(p, 'steps') == [{'t': '', 'm': '', 'i': ''}])
    pilih(p, '[data-sin=modul]', '1')

    # simpan sampai tersimpan, lalu buka ulang
    p.fill('[data-lke=unit]', 'Sepeda motor 4 langkah')
    p.evaluate("()=>{var s=LK.editor.S;s.checks=[['Celah katup IN','0,10 mm',false,'']];var q=s.quiz[0];q.q='Kapan celah katup diukur?';q.o=['Mesin dingin','Mesin panas','Saat jalan'];q.a=0;render()}")
    iss = p.evaluate("()=>lkeIssues(LK.editor).map(i=>i.msg)")
    cek('isian lengkap tanpa peringatan', iss == [], iss)
    idm = S(p, 'id')
    p.locator('[data-lke-a=save]').first.click(); p.wait_for_timeout(900)
    m = p.evaluate("(i)=>(S.lkpdModules||[]).find(x=>x.id===i)||null", idm)
    cek('tersimpan dengan ID otomatis', bool(m))
    cek('tersimpan kode dan modul', bool(m) and m.get('kode') == k and m.get('modulAjar') == k)
    cek('Peta LKPD menandai ada', p.evaluate("(k)=>akLkpdPadan(k).length>0", k))
    p.evaluate("(i)=>{S.tab='lkpd';var b=document.createElement('button');b.dataset.act='lkc-edit';b.dataset.v=i;document.getElementById('app').appendChild(b);b.click()}", idm); p.wait_for_timeout(1500)
    cek('edit ulang: kode dan modul terbaca', p.evaluate("()=>!!LK.editor") and p.input_value('[data-sin=kode]') == k and p.input_value('[data-sin=modul]') == '1')
    cek('edit ulang: isi tetap', S(p, 'safety') == ['Mesin dingin', 'Pakai wearpack'])

    # kode berisi LKPD contoh: teori, alat, K3 ikut terisi; dua LKPD boleh berkode sama
    baru(p)
    pilih(p, '[data-sin=kode]', 'LKPD-DDO-ALT-02')
    c0 = p.evaluate("()=>LKPD_DEFAULT_MODULES.find(m=>m.id==='LKPD-DDO-ALT-02')")
    cek('contoh: teori dan alat dan K3', len(S(p, 'theory')) == len(c0['theory']) and S(p, 'tools') == c0['tools'] and S(p, 'safety') == c0['safety'])
    cek('contoh: unit', S(p, 'unit') == c0['unit'])
    cek('contoh: pemeriksaan', S(p, 'checks') == [r[:2] for r in c0['checks']])

    # soal otomatis: bank tiruan berisi soal cocok, tidak cocok, dan kelas lain
    x = p.evaluate("()=>AKD_LKPD_MATRIKS.find(x=>x.k==='LKPD-TSM-ENG-03')")
    p.evaluate("""(x)=>{var T=window.__bank=[];function b(id,tipe,topik,kelas){var o={id:id,tipe:tipe,mapel:'Uji',topik:topik,kelas:kelas,q:'Pertanyaan '+id,aktif:true};
      if(tipe==='kategori')o.rows=[['a',true],['b',false]];else{o.opts=['A','B','C'];o.kunci=tipe==='kompleks'?[0,1]:0}T.push(o)}
      for(var i=0;i<9;i++)b('pg'+i,'pg',x.j,x.kl);for(var i=0;i<3;i++){b('km'+i,'kompleks',x.j,'');b('kt'+i,'kategori',x.j,x.kl)}
      b('lain','pg','Sejarah Indonesia',x.kl);b('salahkelas','pg',x.j,'X');window.bsSoalAll=function(){return __bank}}""", x)
    baru(p); pilih(p, '[data-sin=kode]', x['k'])
    q = S(p, 'quiz'); teks = [y['q'] for y in q]
    cek('soal otomatis 6+2+2', [len([y for y in q if y.get('t', 'pg') == t]) for t in ('pg', 'kompleks', 'kategori')] == [6, 2, 2], teks)
    cek('soal tak cocok dan kelas lain ditolak', not any('lain' in t or 'salahkelas' in t for t in teks), teks)
    p.evaluate("()=>{LK.editor.tab='soal';render()}"); p.wait_for_timeout(500)
    cek('tombol isi otomatis ada', p.locator('[data-sin-soal]').count() == 1)
    cek('360 px tab Soal', lebar(p) <= 360, lebar(p))
    potret(p, '4-soal', '#app')
    p.click('[data-sin-soal]'); p.wait_for_timeout(600)
    cek('klik ulang tidak menggandakan', S(p, 'quiz.length') == 10)
    p.evaluate("()=>{LK.editor.S.quiz=[{q:'Soal buatan guru',o:['a','b','c'],a:0,e:''}];render()}"); p.wait_for_timeout(300)
    p.click('[data-sin-soal]'); p.wait_for_timeout(600)
    cek('soal guru dipertahankan, lainnya ditambah', S(p, 'quiz.length') == 11 and S(p, 'quiz')[0]['q'] == 'Soal buatan guru', S(p, 'quiz.length'))
    p.evaluate("()=>{window.__bank=[]}")
    baru(p); pilih(p, '[data-sin=kode]', x['k'])
    cek('tanpa soal cocok, soal tetap kosong', S(p, 'quiz.length') == 1 and S(p, 'quiz')[0]['q'] == '')
    baru(p)
    pilih(p, '[data-lke-x=salin]', 'LKPD-DDO-ALT-02', 1200)
    cek('salin membawa kode', S(p, 'kode') == 'LKPD-DDO-ALT-02' and p.input_value('[data-sin=kode]') == 'LKPD-DDO-ALT-02')
    n = S(p, 'safety.length'); pilih(p, '[data-sin=kode]', 'LKPD-DDO-ALT-01')
    cek('struktur v2 terkunci: K3 dan menit tetap', S(p, 'safety.length') == n and S(p, 'duration') == c0['duration'])
    cek('tidak ada galat halaman', not errs, errs[:3])
    b.close()
srv.shutdown()
print('uji-lkpd-sinkron-peramban: %d lulus, %d gagal' % (ok, gagal)); sys.exit(1 if gagal else 0)

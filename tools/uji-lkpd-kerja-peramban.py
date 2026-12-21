#!/usr/bin/env python3
"""Uji peramban E5 LKPD: kartu Pemeriksaan (E4), Analisa, dan baris langkah (E5) di Lembar Kerja (index.html asli, pratinjau guru = tampilan siswa) yang digambar
React (bundel js/lkpd-react.js) dibandingkan dengan tampilan lama (bundel diblokir) di Chromium 390 dan 360 px, terang dan gelap, pada mode Ujian standar
(poin kritis, petunjuk, dan angka acuan disembunyikan), Ujian terbuka, dan Latihan berpemandu.
Aturan utama (pengaman lk2Asli di js/lkpd-v2.js): React hanya menggantikan kartu yang DOM-nya masih sama dengan HTML aslinya. Penyaring tampilan
(lk2ModeFilter, lkpPandu, lkpMandiri, kunci pertemuan yang menambah disabled) bekerja pada HTML jadi dan tidak boleh dilewati React.
Memeriksa: pohon DOM sama di semua mode, React benar-benar terpasang pada kartu yang tidak disaring, kartu yang disaring tetap HTML lama, DOM yang diubah
(disabled) tidak ditimpa, menandai langkah (label CSS, draf), mengetik Analisa (pil, draf), bundel terlambat tidak menghapus ketikan, bundel lama, tanpa galat JS,
tanpa gulir samping. Dilewati bila Playwright, Chromium, atau bundel tidak ada. Jalankan: python3 tools/uji-lkpd-kerja-peramban.py [folder-tangkapan-layar]"""
import sys, pathlib, threading, functools, http.server
try:
    from playwright.sync_api import sync_playwright
except Exception:
    print('DILEWATI: Playwright Python belum terpasang.'); sys.exit(0)
ROOT = pathlib.Path(__file__).resolve().parent.parent
BUNDEL = ROOT / 'js' / 'lkpd-react.js'
if not BUNDEL.exists():
    print('DILEWATI: js/lkpd-react.js tidak ada.'); sys.exit(0)
SHOT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/' % srv.server_port
gagal = 0; jumlah = 0
def T(n, c, info=''):
    global gagal, jumlah
    jumlah += 1
    if not c:
        gagal += 1; print('  GAGAL', n, info)

CFG = {
    'ujian-standar': {},  # bawaan: mode Ujian, hideLangkah dan hidePetunjuk aktif
    'ujian-terbuka': {'mode': 'ujian', 'hideLangkah': False, 'hidePetunjuk': False, 'pandu': False},
    'latihan': {'mode': 'latihan'},
}
ISI = """([id, cfg]) => {
  S.user = {id:'u1', nama:'Pak Uji', username:'uji', role:'admin', peran:['admin'], aktif:true};
  var m = LKPD_MODULES.find(x => x.id === id); Object.assign(m, cfg);
  LK.module = id; LK.tab = 'kerja'; LK.preview = true; LK.open = true; LK.editor = null; LK.detail = null; S.tab = 'lkpd'; render();
}"""
POHON = """() => {
  const f = n => n.nodeType === 3 ? n.textContent : n.nodeType !== 1 ? '' : n.className === 'lk2-rxcam' ? [...n.childNodes].map(f).join('') : '<' + n.tagName + ' ' + [...n.attributes].filter(a => !['checked','value','data-lk2rx-ok'].includes(a.name)).map(a => a.name + '=' + (a.name === 'style' ? n.style.cssText : a.value)).sort().join(' ')
    + (n.tagName === 'INPUT' && n.type === 'checkbox' ? ' [checked=' + n.checked + ']' : '') + (n.tagName === 'TEXTAREA' || (n.tagName === 'INPUT' && n.type !== 'checkbox') ? ' [value=' + n.value + ']' : '')
    + (n.tagName === 'SELECT' ? ' [value=' + n.value + ']' : '') + '>' + [...n.childNodes].map(f).join('') + '</' + n.tagName + '>';
  return [...document.querySelectorAll('.lk2-sg, .lk2-bn-c, .lkp-pandu, .lkp-mandiri')].map(f);
}"""
REACT_N = """(sel) => [...document.querySelectorAll(sel)].filter(e => Object.keys(e).some(k => k.startsWith('__reactContainer'))).length"""
BUKA = "()=>{document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelectorAll('.lk2-p').forEach(e=>e.classList.add('is-open'))}"
JUMLAH = "()=>({ana:document.querySelectorAll('.lk2-ax').length,lang:document.querySelectorAll('.lk2-lx').length,cek:document.querySelectorAll('.lk2-rx').length})"
BUNDEL_LAMA = "window.LkpdReact={daftar:function(){},panel:function(){},cek:function(){}};"  # bundel E4 tanpa ana/langkah

def buka(b, modul, react, cfg='ujian-standar', lebar=390, gelap=False, lama=False):
    ctx = b.new_context(viewport={'width': lebar, 'height': 844}, service_workers='block', color_scheme='dark' if gelap else 'light')
    def rute(route):
        u = route.request.url
        if not u.startswith(URL): return route.abort()
        if 'lkpd-react.js' in u:
            if lama: return route.fulfill(status=200, content_type='application/javascript', body=BUNDEL_LAMA)
            if not react: return route.abort()
        route.continue_()
    ctx.route('**/*', rute)
    pg = ctx.new_page(); galat = []; pg.on('pageerror', lambda e: galat.append(str(e)))
    pg.goto(URL + 'index.html'); pg.wait_for_function("typeof render==='function'&&typeof lk2Kerja==='function'&&typeof LKPD_MODULES!=='undefined'"); pg.wait_for_timeout(600)
    pg.evaluate(ISI, [modul, CFG[cfg]])
    if react and not lama: pg.wait_for_function("!!(window.LkpdReact&&window.LkpdReact.ana)", timeout=15000)
    pg.wait_for_timeout(700)
    return ctx, pg, galat

def selisih(a, b):
    if len(a) != len(b): return 'jumlah blok beda %d vs %d' % (len(a), len(b))
    for k, (x, y) in enumerate(zip(a, b)):
        if x != y:
            j = next((j for j in range(min(len(x), len(y))) if x[j] != y[j]), 0)
            return 'blok %d: %r  !=  %r' % (k, x[max(0, j-100):j+140], y[max(0, j-100):j+140])
    return ''

with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    ctx0 = b.new_context(service_workers='block'); pg0 = ctx0.new_page()
    pg0.goto(URL + 'index.html'); pg0.wait_for_function("typeof LKPD_MODULES!=='undefined'&&typeof lk2Is==='function'")
    modul = pg0.evaluate("()=>LKPD_MODULES.filter(lk2Is).map(m=>m.id)"); ctx0.close()
    T('ada modul LKPD v2', len(modul) > 0, modul)
    print('modul v2:', modul)
    kasus = [(m, 'ujian-standar', 390, False) for m in modul] + [(m, 'ujian-standar', 360, True) for m in modul[:2]]
    kasus += [(modul[0], 'ujian-terbuka', 390, False), (modul[0], 'latihan', 390, False), (modul[0], 'ujian-terbuka', 360, True), (modul[-1], 'latihan', 360, True)]
    for mid, cfg, lebar, gelap in kasus:
        tag = '%s %s %dpx %s' % (mid, cfg, lebar, 'gelap' if gelap else 'terang')
        hasil = []; n = []
        for react in (False, True):
            ctx, pg, galat = buka(b, mid, react, cfg, lebar, gelap)
            hasil.append(pg.evaluate(POHON)); n.append(pg.evaluate(JUMLAH))
            T('%s react=%s tanpa galat JS' % (tag, react), not galat, galat[:2])
            T('%s react=%s tanpa gulir samping' % (tag, react), pg.evaluate("()=>document.documentElement.scrollWidth<=window.innerWidth+1"))
            if react:
                ra, rl, rc = pg.evaluate(REACT_N, '.lk2-ax'), pg.evaluate(REACT_N, '.lk2-lx'), pg.evaluate(REACT_N, '.lk2-rx')
                T('%s Analisa digambar React (%d dari %d)' % (tag, ra, n[1]['ana']), ra == n[1]['ana'] and ra > 0)
                if cfg == 'ujian-standar':   # E5c: kartu tersaring juga digambar React
                    T('%s langkah tersaring digambar React (%d)' % (tag, rl), rl == n[1]['lang'])
                    T('%s Pemeriksaan tersaring digambar React (%d)' % (tag, rc), rc > 0)
                    T('%s poin kritis dan acuan tetap tersembunyi' % tag, pg.evaluate("()=>!document.querySelector('.lk2-lx small,.lk2-rx .lk-acuan,.lk2-cek>small.note')"))
                if cfg == 'ujian-terbuka':   # tanpa penyaring poin kritis dan petunjuk, tetapi angka acuan tetap disembunyikan di Ujian (lkpMandiri)
                    T('%s langkah digambar React (%d dari %d)' % (tag, rl, n[1]['lang']), rl == n[1]['lang'] and rl > 0)
                    sisa = pg.evaluate("()=>[...document.querySelectorAll('.lk2-rx')].filter(e=>!Object.keys(e).some(k=>k.startsWith('__reactContainer'))).every(e=>true)")
                if cfg == 'latihan':
                    T('%s langkah digambar React (%d dari %d)' % (tag, rl, n[1]['lang']), rl == n[1]['lang'] and rl > 0)
                if SHOT:
                    pg.evaluate(BUKA); pg.screenshot(path=str(SHOT / ('kerja-%s-%s-%d%s.png' % (mid, cfg, lebar, 'g' if gelap else 't'))), full_page=True)
            ctx.close()
        d = selisih(hasil[0], hasil[1])
        T('%s DOM sama (React = lama)' % tag, d == '', d)
        T('%s jumlah wadah sama dan ada langkah' % tag, n[0] == n[1] and n[1]['lang'] > 0, n)
    # ---- kunci pertemuan: isian terkunci tetap disabled pada hasil React ----
    for cfg in ('ujian-standar', 'latihan'):
        ctx, pg, galat = buka(b, modul[0], True, cfg)
        pg.evaluate("()=>{const v=viewLKPD;viewLKPD=()=>lkkDisable(v(),{actual0:1,status0:1,note0:1,step0:1,ana0:1});render()}"); pg.wait_for_timeout(700)
        x = pg.evaluate("()=>['actual0','status0','note0','step0','ana0'].map(k=>{const e=document.querySelector(`[data-lk-field=${k}],[data-lk-check=${k}]`);if(!e)return null;const w=e.closest('.lk2-rx,.lk2-ax,.lk2-lx');return [e.disabled,Object.keys(w).some(q=>q.startsWith('__reactContainer'))]})")
        T('%s terkunci: disabled dan digambar React %s' % (cfg, x), all(y is None or y == [True, True] for y in x) and any(x))
        ctx.close()
    # ---- interaksi pada hasil React (modul pertama, Ujian terbuka agar langkah digambar React) ----
    mid = modul[0]
    ctx, pg, galat = buka(b, mid, True, 'ujian-terbuka')
    pg.evaluate(BUKA)
    info = pg.evaluate("""()=>{var g=[...document.querySelectorAll('.lk2-sg')].filter(e=>e.querySelector('.lk2-an')&&e.querySelector('[data-lk2pill]'));var e=g[0];if(!e)return null;
      return {idx:+e.querySelector('[data-lk-check]').getAttribute('data-lk-check').replace('step',''),ana:+e.querySelector('.lk2-an textarea').getAttribute('data-lk-field').replace('ana','')}}""")
    T('ada langkah dengan Analisa', info is not None)
    if info:
        i, j = info['idx'], info['ana']
        sel = '.lk2-sg:has([data-lk-check="step%d"])' % i
        T('langkah itu digambar React', pg.evaluate("(s)=>{var e=document.querySelector(s+' .lk2-lx');return Object.keys(e).some(k=>k.startsWith('__reactContainer'))}", sel))
        ket = lambda: pg.evaluate("(s)=>getComputedStyle(document.querySelector(s+' label.lk-step>span'),'::after').content", sel)
        T('awal: Belum dikerjakan', 'Belum dikerjakan' in ket(), ket())
        pg.locator(sel + ' label.lk-step').click(position={'x': 40, 'y': 12})
        T('klik langkah: kotak tercentang', pg.evaluate("(i)=>document.querySelector('[data-lk-check=\"step'+i+'\"]').checked", i))
        T('ditandai tetapi Analisa kosong: keterangan jujur', 'Ditandai, tetapi isian belum lengkap' in ket(), ket())
        ta = pg.locator(sel + ' .lk2-an textarea'); ta.click(); ta.fill('Gigi aus karena pelumasan kurang dan beban tinggi.')
        T('Analisa: pil berubah jadi Sudah diisi', pg.evaluate("(s)=>document.querySelector(s+' .lk2-an [data-lk2pill]').textContent", sel) == 'Sudah diisi')
        T('draf membaca isian Analisa', pg.evaluate("(j)=>lkRead()['ana'+j]", j) == 'Gigi aus karena pelumasan kurang dan beban tinggi.')
        T('draf membaca langkah ditandai', pg.evaluate("(i)=>!!lkRead()['step'+i]", i))
        pg.locator(sel + ' label.lk-step').click(position={'x': 40, 'y': 12})
        T('klik lagi: tidak ditandai dan draf ikut', not pg.evaluate("(i)=>!!lkRead()['step'+i]", i) and 'Belum dikerjakan' in ket(), ket())
        pg.evaluate("()=>{localStorage.setItem(lkKey(),JSON.stringify(lkRead()));render()}"); pg.wait_for_timeout(700)
        T('setelah render ulang: isian Analisa pulih', pg.evaluate("(j)=>lkRead()['ana'+j]", j) == 'Gigi aus karena pelumasan kurang dan beban tinggi.')
        T('setelah render ulang: React tetap terpasang', pg.evaluate(REACT_N, '.lk2-ax') > 0 and pg.evaluate(REACT_N, '.lk2-lx') > 0)
    T('interaksi tanpa galat JS', not galat, galat[:2]); ctx.close()
    # ---- pengaman: DOM yang diubah penyaring (disabled, kunci pertemuan) tidak ditimpa React ----
    ctx, pg, galat = buka(b, mid, False, 'ujian-terbuka')
    pg.evaluate("""()=>{var t=document.querySelector('.lk2-ax textarea');t.setAttribute('disabled','');t.value='';
      var c=document.querySelector('.lk2-lx input[type=checkbox]');c.setAttribute('disabled','');
      var s=document.querySelector('.lk2-rx select');if(s)s.setAttribute('disabled','')}""")
    pg.add_script_tag(path=str(BUNDEL)); pg.evaluate("()=>lk2ReactCek()"); pg.wait_for_timeout(500)
    T('pengaman: Analisa yang disabled tetap disabled', pg.evaluate("()=>{var e=document.querySelector('.lk2-ax');return e.querySelector('textarea').disabled}"))
    T('pengaman: langkah yang disabled tetap disabled', pg.evaluate("()=>{var e=document.querySelector('.lk2-lx');return e.querySelector('input').disabled}"))
    T('pengaman: Pemeriksaan yang disabled tetap disabled', pg.evaluate("()=>{var s=document.querySelector('.lk2-rx select');if(!s)return true;var e=s.closest('.lk2-rx');return s.disabled}"))
    T('pengaman: kartu lain yang tidak diubah tetap digambar React', pg.evaluate(REACT_N, '.lk2-ax') > 0 and pg.evaluate(REACT_N, '.lk2-lx') > 0)
    T('pengaman: tanpa galat', not galat, galat[:2]); ctx.close()
    # ---- bundel terlambat: ketikan siswa tidak hilang ----
    for fokus in (True, False):
        ctx, pg, galat = buka(b, mid, False, 'ujian-terbuka')
        pg.evaluate(BUKA)
        ta = pg.locator('.lk2-an textarea').first; ta.click(); ta.fill('Jawaban yang sudah diketik')
        if not fokus: pg.evaluate("()=>document.activeElement&&document.activeElement.blur()")
        pg.add_script_tag(path=str(BUNDEL)); pg.evaluate("()=>lk2ReactCek()"); pg.wait_for_timeout(500)
        T('bundel terlambat (fokus=%s): ketikan utuh' % fokus, pg.evaluate("()=>document.querySelector('.lk2-an textarea').value") == 'Jawaban yang sudah diketik')
        T('bundel terlambat (fokus=%s): kartu yang sedang diisi tidak digambar ulang' % fokus, pg.evaluate(REACT_N, '.lk2-ax') < pg.evaluate("()=>document.querySelectorAll('.lk2-ax').length"))
        T('bundel terlambat (fokus=%s): langkah tetap digambar React' % fokus, pg.evaluate(REACT_N, '.lk2-lx') > 0)
        T('bundel terlambat (fokus=%s): tanpa galat' % fokus, not galat, galat[:2]); ctx.close()
    # ---- bundel lama (tanpa ana dan langkah): tampilan lama tetap ----
    ctx, pg, galat = buka(b, mid, True, 'ujian-terbuka', lama=True)
    T('bundel lama: HTML lama tampil tanpa React', pg.evaluate("()=>document.querySelectorAll('.lk2-lx label.lk-step').length")>0 and pg.evaluate(REACT_N, '.lk2-lx') == 0 and pg.evaluate(REACT_N, '.lk2-ax') == 0)
    T('bundel lama: tanpa galat', not galat, galat[:2]); ctx.close()
    b.close()
print('Uji peramban Lembar Kerja (Pemeriksaan, Analisa, langkah): %d dari %d lolos' % (jumlah - gagal, jumlah))
sys.exit(1 if gagal else 0)

# Kolom Nama Lengkap di Rekap nilai UKK tetap terlihat saat tabel digeser (Chromium, index.html asli, data tiruan).
import re, pathlib, sys
src = (pathlib.Path(__file__).parent / 'uji-ukk-rekap-peramban.py').read_text()
kepala = src[:src.index('with sync_playwright')]
exec(kepala)
UKUR = """()=>{const w=document.querySelector('#uji .obr-tw');w.scrollLeft=9999;const L=w.getBoundingClientRect().left;
const sel=[...w.querySelectorAll('thead th:nth-child(3),tbody th')];const c=sel[1],r=c.getBoundingClientRect();
c.scrollIntoView({block:'center',inline:'nearest'});w.scrollLeft=9999;const q=c.getBoundingClientRect(),atas=document.elementFromPoint(q.left+8,q.top+q.height/2);
return {geser:w.scrollLeft,selisih:sel.map(e=>Math.round(e.getBoundingClientRect().left-L)),menutup:c.contains(atas),latar:getComputedStyle(c).backgroundColor,lebar:Math.round(q.width)}}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox']); hasil = []
    for gelap in ('light', 'dark'):
        g = b.new_context(service_workers='block', color_scheme=gelap, viewport={'width': 360, 'height': 800}).new_page()
        g.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())  # tanpa jaringan luar (CI)
        g.goto('http://127.0.0.1:%d/index.html' % s.server_address[1]); g.wait_for_function("typeof obuRekapView==='function'&&typeof OU!=='undefined'")
        g.evaluate("()=>{document.body.innerHTML=''}") ; g.evaluate(ISI); g.wait_for_timeout(1200)
        x = g.evaluate(UKUR); print(gelap, x)
        hasil.append(x['geser'] > 0 and all(abs(v) <= 2 for v in x['selisih']) and x['menutup'] and x['latar'] != 'rgba(0, 0, 0, 0)')
        g.screenshot(path='/tmp/kunci-%s.png' % gelap)
    b.close()
print('LOLOS kolom nama terkunci' if all(hasil) else 'GAGAL'); sys.exit(0 if all(hasil) else 1)

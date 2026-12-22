# Daftar aspek detail Observasi UKK: React harus sama persis dengan HTML lama (data tiruan).
import threading, functools, http.server, pathlib, sys
from playwright.sync_api import sync_playwright
akar = pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(akar)))
threading.Thread(target=s.serve_forever, daemon=True).start()
ISI = """(v2)=>{window.obsPay=()=>({nis:'1',nilai:{x:v2?90:1,y:v2?'':0,z:''},lvl:{x:4},cat:{x:'Rapi <b>&',z:'ulang\\nlagi'}});window.obuKey=()=>'k';
window.obuLb=()=>({grup:[{g:'A <Persiapan>',items:[{id:'x',no:1,t:'Alat & APD',d:'Cek'},{id:'y',no:2,t:'Langkah'}]},{g:'B',items:[{id:'z',no:3,t:'Hasil',d:''}]}]});
window.obuHitung=()=>({v2,sum:4,n:3,kom:1});window.obuKat=()=>OBU_LVL[4].k;window.uoMeta=()=>({judul:'J',kode:'K'});window.uoSek=()=>'';window.uoPaketCard=()=>'';window.obsBoleh=()=>true;
OU.view={id:'1',guru:'Ani',kelas:'XII',skor:90,tanggal:'2026-12-22'};const o=document.getElementById('uji');if(o)o.remove();const d=document.createElement('div');d.id='uji';document.body.appendChild(d);d.innerHTML=obuDetailView();return d.querySelector('#obd-aspek').innerHTML}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox']); ok = True
    for v2 in (True, False):
        g = b.new_context(service_workers='block').new_page(); galat = []; g.on('pageerror', lambda e: galat.append(str(e)))
        g.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())  # tanpa jaringan luar (CI)
        g.goto('http://127.0.0.1:%d/index.html' % s.server_address[1]); g.wait_for_function("typeof obuDetailView==='function'&&typeof OU!=='undefined'")
        lama = g.evaluate(ISI, v2)
        g.wait_for_function("(()=>{const t=document.querySelector('#obd-aspek');return t&&Object.keys(t).some(k=>k.startsWith('__reactContainer'))})()", timeout=15000)
        g.wait_for_timeout(300); baru = g.inner_html('#obd-aspek')
        rapi = lambda h: h.replace(': ', ':').replace(';"', '"')   # React menulis style dengan spasi dan titik koma
        if rapi(lama) != rapi(baru) or galat or lama.count('class="card"') != 3: ok = False; print(v2, lama, baru, galat, sep='\n')
    b.close()
print('LOLOS detail UKK: React = lama' if ok else 'GAGAL'); sys.exit(0 if ok else 1)

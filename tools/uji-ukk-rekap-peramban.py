# Baris Rekap nilai UKK: hasil React harus sama persis dengan HTML lama (Chromium, index.html asli).
import threading, functools, http.server, pathlib, sys
from playwright.sync_api import sync_playwright
akar = pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(akar)))
threading.Thread(target=s.serve_forever, daemon=True).start()
ISI = """()=>{const lb=obuLembarDipakai([]);window.obuLembarDipakai=()=>[{k:'a',nama:'Vario KZR'},{k:'b',nama:'CVT'}];window.obuBagHtml=()=>'';
window.obuRekapData=()=>[{key:'1',nis:'001',nama:'Ani <b>&',kelas:'XI',n:2,avg:88,kat:OBU_LVL[4].k,per:{a:{nilai:90,kat:OBU_LVL[4].k},b:{nilai:86,kat:OBU_LVL[3].k}}},
{key:'2',nis:'',nama:'Budi',kelas:'XI',n:0,avg:0,kat:OBU_BELUM,per:{}},{key:'3',nis:'003',nama:'Cici',kelas:'XI',c:1,n:1,avg:60,kat:OBU_LVL[2].k,per:{b:{nilai:60,kat:OBU_LVL[2].k}}}];
OU.kel='';OU.rk='';OU.rs='';const d=document.createElement('div');d.id='uji';document.body.appendChild(d);d.innerHTML=obuRekapView();return d.querySelector('#obr-baris').innerHTML}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox']); g = b.new_context(service_workers='block', viewport={'width': 390, 'height': 800}).new_page()
    g.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())  # tanpa jaringan luar (CI)
    galat = []; g.on('pageerror', lambda e: galat.append(str(e)))
    g.goto('http://127.0.0.1:%d/index.html' % s.server_address[1]); g.wait_for_function("typeof obuRekapView==='function'&&typeof OU!=='undefined'")
    lama = g.evaluate(ISI)
    g.wait_for_function("(()=>{const t=document.querySelector('#obr-baris');return t&&Object.keys(t).some(k=>k.startsWith('__reactContainer'))})()", timeout=15000)
    g.wait_for_timeout(300); baru = g.inner_html('#obr-baris'); b.close()
ok = lama == baru and not galat and lama.count('<tr') == 3
print('LOLOS rekap UKK: React = lama' if ok else 'GAGAL\n%s\n%s\n%s' % (lama, baru, galat)); sys.exit(0 if ok else 1)

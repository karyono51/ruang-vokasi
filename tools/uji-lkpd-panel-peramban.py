#!/usr/bin/env python3
"""Uji peramban E3b LKPD: panel Pengaturan yang digambar React (bundel js/lkpd-react.js, LkpdReact.panel) di Chromium sungguhan.
Keadaan acak (HTML lama dan data mentahnya) ditulis oleh `node tools/uji-lkpd-panel.mjs --fixture` (butuh react/node_modules). Untuk tiap keadaan:
 1. HTML lama dipasang di satu wadah, React menggambar ke wadah lain dengan data yang sama.
 2. Pohon DOM keduanya dibandingkan: tag, atribut, teks, dan keadaan kontrol (checked, value, selected) yang dibaca peramban, bukan teks mentah.
 3. Kotak centang, pilihan, dan isian jadwal pada hasil React memicu pendengar dokumen dengan target yang benar (penangan lama membaca dataset dan nilai),
    dan klik tombol sampai ke pendengar dokumen dengan data-act dan data-v yang benar.
Dilewati bila Playwright, Chromium, atau bundel tidak ada. Jalankan: python3 tools/uji-lkpd-panel-peramban.py (dari akar repo)."""
import json, os, subprocess, sys, tempfile

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
try:
    from playwright.sync_api import sync_playwright
except Exception:
    print('DILEWATI: Playwright Python belum terpasang.'); sys.exit(0)
bundel = os.path.join(AKAR, 'js', 'lkpd-react.js')
if not os.path.exists(bundel) or not os.path.isdir(os.path.join(AKAR, 'react', 'node_modules', 'esbuild')):
    print('DILEWATI: js/lkpd-react.js atau react/node_modules tidak ada.'); sys.exit(0)

fix = os.path.join(tempfile.mkdtemp(), 'panel.json')
r = subprocess.run(['node', os.path.join(AKAR, 'tools', 'uji-lkpd-panel.mjs'), '--fixture', fix], cwd=os.path.join(AKAR, 'react'), capture_output=True, text=True)
if r.returncode != 0 or not os.path.exists(fix):
    print(r.stdout[-800:], r.stderr[-800:]); print('GAGAL membuat fixture'); sys.exit(1)
keadaan = json.load(open(fix))

SERIAL = """(el) => {
  const ser = (n) => {
    if (n.nodeType === 3) return n.textContent;
    if (n.nodeType !== 1) return '';
    const at = [...n.attributes].filter(a => !['checked','selected','value'].includes(a.name) || n.tagName === 'OPTION' && a.name === 'value').map(a => a.name + '=' + (a.name === 'style' ? n.style.cssText : a.value)).sort().join(' ');
    let st = '';
    if (n.tagName === 'INPUT' && n.type === 'checkbox') st = ' [checked=' + n.checked + ']';
    if (n.tagName === 'INPUT' && n.type === 'datetime-local') st = ' [value=' + n.value + ']';
    if (n.tagName === 'SELECT') st = ' [value=' + n.value + ' idx=' + n.selectedIndex + ']';
    return '<' + n.tagName + (at ? ' ' + at : '') + st + '>' + [...n.childNodes].map(ser).join('') + '</' + n.tagName + '>';
  };
  return ser(el);
}"""

lulus = gagal = 0
def cek(nama, ok, info=''):
    global lulus, gagal
    if ok: lulus += 1
    else:
        gagal += 1
        if gagal <= 10: print('  GAGAL', nama, info)

with sync_playwright() as p:
    peramban = None
    for kw in ({}, {'executable_path': '/usr/bin/google-chrome'}):
        try:
            peramban = p.chromium.launch(args=['--no-sandbox'], **kw); break
        except Exception:
            peramban = None
    if peramban is None:
        print('DILEWATI: Chromium tidak tersedia.'); sys.exit(0)
    hal = peramban.new_page()
    galat = []
    hal.on('pageerror', lambda e: galat.append(str(e)))
    hal.set_content('<!doctype html><html><body><div id="lama"></div><div id="baru"></div></body></html>')
    hal.add_script_tag(path=bundel)
    cek('bundel memasang LkpdReact.panel', hal.evaluate('typeof window.LkpdReact === "object" && typeof window.LkpdReact.panel === "function"'))
    hal.evaluate("""() => { window.__acara = []; for (const t of ['click', 'change']) document.addEventListener(t, (e) => {
      const b = e.target.closest && e.target.closest('[data-act]');
      window.__acara.push({ t, lkm: e.target.dataset && e.target.dataset.lkm, foto: e.target.dataset && e.target.dataset.lkmFoto, act: b ? b.dataset.act : null, v: b ? b.dataset.v : null, checked: e.target.checked, value: e.target.value });
    }, t === 'click'); }""")
    for i, k in enumerate(keadaan):
        hasil = hal.evaluate("""async ([lama, data, ser]) => {
          const a = document.getElementById('lama'), b = document.getElementById('baru');
          const f = eval(ser);
          a.innerHTML = '<section class="card" id="lkm-panel">' + lama + '</section>';
          b.innerHTML = '<section class="card" id="lkm-panel">' + lama + '</section>';
          const sb = b.firstChild;
          window.LkpdReact.panel(sb, data);
          await new Promise(r => setTimeout(r, 30));
          return [f(a.firstChild), f(sb)];
        }""", [k['lama'], k['data'], SERIAL])
        cek('DOM sama #%d' % i, hasil[0] == hasil[1], '' if hasil[0] == hasil[1] else next(((hasil[0][max(0, j-120):j+160], hasil[1][max(0, j-120):j+160]) for j in range(min(len(hasil[0]), len(hasil[1]))) if hasil[0][j] != hasil[1][j]), 'panjang beda'))
    # Peristiwa: pada keadaan terakhir (panel React masih terpasang di #baru)
    hal.evaluate("window.__acara = []")
    n = hal.evaluate("""() => { const b = document.getElementById('baru'); let n = 0;
      b.querySelectorAll('input[type=checkbox]').forEach(c => { c.click(); n++; });
      return n; }""")
    acara = hal.evaluate("window.__acara")
    cek('klik kotak centang memicu change dengan target ber-data-lkm atau data-lkm-foto', n > 0 and sum(1 for a in acara if a['t'] == 'change' and (a['lkm'] is not None or a['foto'] is not None)) == n, '%d kotak, %d change' % (n, sum(1 for a in acara if a['t'] == 'change')))
    hal.evaluate("window.__acara = []")
    hal.evaluate("""() => { const b = document.getElementById('baru'); const s = b.querySelector('select[data-lkm]'); if (s) { s.value = s.options[s.options.length - 1].value; s.dispatchEvent(new Event('change', { bubbles: true })); }
      const t = b.querySelector('input[data-lkm=buka]'); t.value = '2027-01-02T03:04'; t.dispatchEvent(new Event('change', { bubbles: true })); }""")
    acara = hal.evaluate("window.__acara")
    cek('isian jadwal memicu change dengan nilai baru terbaca', any(a['t'] == 'change' and a['lkm'] == 'buka' and a['value'] == '2027-01-02T03:04' for a in acara), str(acara))
    hal.evaluate("window.__acara = []")
    tombol = hal.evaluate("""() => [...document.getElementById('baru').querySelectorAll('button[data-act]')].map(b => [b.dataset.act, b.dataset.v || null])""")
    hal.evaluate("() => document.getElementById('baru').querySelectorAll('button[data-act]').forEach(b => b.click())")
    acara = hal.evaluate("window.__acara")
    cek('tiap tombol sampai ke pendengar dokumen dengan data-act dan data-v', len(tombol) > 5 and [[a['act'], a['v']] for a in acara if a['t'] == 'click'] == [list(t) for t in tombol], str(len(acara)))
    cek('tidak ada galat halaman', not galat, galat[:2])
    peramban.close()

print('\nGAGAL: %d dari %d' % (gagal, lulus + gagal) if gagal else '\nSemua lolos: %d dari %d (%d keadaan di Chromium)' % (lulus, lulus, len(keadaan)))
sys.exit(1 if gagal else 0)

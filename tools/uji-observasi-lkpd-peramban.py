#!/usr/bin/env python3
"""Uji Observasi LKPD bersusunan Observasi UKK XII di Chromium 360 px (index.html asli, data simulasi, server tidak ikut).
Jalankan: python3 tools/uji-observasi-lkpd-peramban.py [folder-gambar]. Dilewati bila Playwright tidak ada."""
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
def buka(p):
    p.evaluate("()=>document.querySelector('[data-act=menu][data-v=observasi-siswa]').click()"); p.wait_for_timeout(700)
    klik(p, '[data-act=ob-new]', 800)
def siswa(p, n='Siswa Uji'):
    p.fill('#obman', n); klik(p, '[data-act=ob-addman]', 800)
def ids(p): return p.evaluate("()=>[...new Set([...document.querySelectorAll('[data-act=ob2-rate]')].map(b=>b.dataset.id))]")
def nilai(p, i, skala, angka):
    klik(p, '[data-act=ob2-rate][data-id="%s"][data-v="%s"]' % (i, skala), 60)
    p.fill('.ob2-nil[data-id="%s"]' % i, str(angka))

with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []
    c = b.new_context(viewport={'width': 360, 'height': 780}, service_workers='block', accept_downloads=True)
    c.route('**/*', lambda r: r.continue_() if r.request.url.startswith(URL) else r.abort())
    p = c.new_page(); p.on('pageerror', lambda e: errs.append(str(e))); p.on('dialog', lambda d: d.accept())
    p.goto(URL); p.wait_for_timeout(1500)
    p.evaluate(MODUL); p.wait_for_timeout(500); buka(p)
    cek('LKPD guru ada di pilihan dan tampil pertama', p.input_value('[data-ob2mod]') == 'LKPD-UJI1', p.input_value('[data-ob2mod]'))
    cek('LKPD biasa tanpa pilihan rubrik', p.locator('[data-ob2fmt]').count() == 0)
    siswa(p)
    a = ids(p); teks = p.inner_text('body')
    cek('13 aspek (4+3+3+3)', len(a) == 13, a)
    for g in ('A. Persiapan', 'B. Proses kerja', 'C. K3 dan lingkungan', 'D. Hasil dan waktu'):
        cek('grup ' + g, g.lower() in teks.lower())
    cek('langkah LKPD jadi aspek proses', 'Ukur tebal kampas' in teks)
    cek('waktu dari LKPD', 'dalam 90 menit' in teks)
    cek('alat, K3, standar tampil', all(x in teks for x in ('Jangka sorong', 'Pakai sarung tangan', 'Min 1,5 mm')))
    cek('tanpa bobot dan indikator', '%' not in p.inner_text('.ob2-item') and 'Indikator kompeten' not in teks)
    for i, x in enumerate(a): nilai(p, x, 3, 80 if i < 12 else 90)
    cek('skala dan nilai sebaris seperti UKK', p.evaluate("()=>{var c=document.querySelector('.ob2-item .obu-baris');var a=c.querySelector('.seg').getBoundingClientRect(),b=c.querySelector('.ob2-nil').getBoundingClientRect();return Math.abs((a.top+a.bottom)-(b.top+b.bottom))<4}"))
    p.locator('.obu-catd summary').first.click(); p.fill('.obs-cat[data-id="a1"]', 'Rapi')
    cek('catatan dilipat dan tercatat', p.evaluate("()=>OB.d.cat.a1") == 'Rapi')
    p.wait_for_timeout(300); potret(p, '1-formulir')
    cek('360 px tanpa geser samping', p.evaluate("()=>document.documentElement.scrollWidth") <= 360)
    klik(p, '[data-act=ob-save]', 1200)
    r = p.evaluate("()=>(S.observasi||[]).map(o=>({id:o.id,skor:o.skor,kat:o.kategori,p:o.payload}))")
    cek('tersimpan satu', len(r) == 1, len(r))
    pl = json.loads(r[0]['p'])
    cek('nilai = rata-rata 13 aspek', r[0]['skor'] == round((80*12+90)/13), r[0]['skor'])
    cek('kategori UKK', r[0]['kat'] == 'Kompeten', r[0]['kat'])
    cek('salinan lembar ikut tersimpan', len(pl['lembar']['aspek']) == 13 and len(r[0]['p']) < 20000)
    # LKPD diubah sesudah dinilai: catatan lama tidak bergeser
    p.evaluate("()=>{S.lkpdModules[0].steps=[['Langkah baru',90,'x']];lkRefreshModules()}")
    p.evaluate("(id)=>{var x=S.observasi.find(o=>o.id===id);OB.view=x;OB.mode='view';render()}", r[0]['id']); p.wait_for_timeout(600)
    t = p.inner_text('body')
    cek('detail memakai lembar saat dinilai', 'Ukur tebal kampas' in t and 'Langkah baru' not in t, t[:200])
    potret(p, '2-detail')
    p.evaluate("(id)=>{var x=S.observasi.find(o=>o.id===id);OB.d=obsDraftDari(x);OB.mode='form';render()}", r[0]['id']); p.wait_for_timeout(800)
    cek('ubah: lembar dan nilai utuh', len(ids(p)) == 13 and p.input_value('.ob2-nil[data-id="b1"]') == '80')
    # K3 skala 1 menghentikan
    nilai(p, 'c1', 1, 50); klik(p, '[data-act=ob-save]', 1200)
    cek('K3 skala 1 = Belum Kompeten', p.evaluate("()=>S.observasi[0].kategori") == 'Belum Kompeten')
    # beberapa job dan siswa sekaligus
    p.evaluate("()=>{lkRefreshModules();var a=S.lkpdModules[0];S.lkpdModules.push(Object.assign({},a,{id:'LKPD-UJI2',title:'Ganti Oli',steps:[['Kuras oli',20,'x']]}));lkRefreshModules();OB.mode='list';OB.d=null;OB.ds=null;render()}"); p.wait_for_timeout(500)
    klik(p, '[data-act=ob-new]', 800); siswa(p, 'Andi')
    awal = p.evaluate("()=>S.observasi.length"); job1 = p.evaluate("()=>OB.d.v2")
    klik(p, '[data-act=obl-slot][data-v=job]', 900)
    cek('dua tab job', p.locator('.obu-slot button').count() == 2)
    cek('job baru beda LKPD, siswa terbawa', p.evaluate("()=>OB.d.v2") != job1 and p.evaluate("()=>OB.d.pilih.length") == 1)
    siswa(p, 'Budi'); cek('job 2 punya dua siswa', p.evaluate("()=>OB.d.pilih.length") == 2)
    klik(p, '[data-act=obl-slot][data-v="0"]', 900)
    cek('siswa job 1 tidak ikut berubah', p.evaluate("()=>OB.d.pilih.length") == 1)
    nilai(p, 'a1', 3, 80)
    klik(p, '[data-act=obl-slot][data-v="1"]', 900); klik(p, '[data-act=obl-slot][data-v="0"]', 900)
    cek('nilai bertahan antar tab', p.input_value('.ob2-nil[data-id="a1"]') == '80')
    potret(p, '3-job'); cek('tab muat 360 px', p.evaluate("()=>document.documentElement.scrollWidth") <= 360)
    for x in ids(p): nilai(p, x, 3, 80)
    klik(p, '[data-act=ob-save]', 1200)
    cek('job 1 tersimpan, lanjut job 2', p.evaluate("()=>S.observasi.length") == awal + 1 and p.evaluate("()=>OB.mode==='form'&&OB.d.pilih.length===2"))
    klik(p, '[data-act=ob-cancel]', 900)
    cek('batal job terakhir kembali ke daftar', p.evaluate("()=>OB.mode==='list'&&!OB.d"))

    # tampilan siswa dan cetakan mengikuti lembar yang sama
    r = p.evaluate("""()=>{var u=lksObsUmum(''),m={id:'LKPD-UJI9',title:'T',duration:45,steps:[['Bongkar',10,'x']],v2:{umum:true,obs:u,pertemuan:[{n:1,praktik:1,jp:1,menit:45}],soal:[]}};
      var b=LKPD_MODULES.find(x=>lkBuiltin(x.id)&&x.v2&&x.v2.obs);return [oblSiswaHtml(m),oblCetakHtml(m),oblSiswaHtml(b),oblCetakHtml(b)]}""")
    cek('siswa: lembar A-D', 'A. Persiapan' in r[0] and 'Bongkar' in r[0] and 'Bobot' not in r[0])
    cek('cetak: lembar A-D', 'D. Hasil dan waktu' in r[1] and 'Bobot' not in r[1])
    cek('bawaan tetap rubrik', r[2] == '' and r[3] == '')
    r = p.evaluate("""()=>{var g={id:'G',title:'Gambar Proyeksi',duration:45,tools:['Jangka','Penggaris'],steps:[['Buat garis tepi',10,'Gunakan pensil']]};
      var a=oblSusun(g).aspek,o=oblSusun({id:'M',title:'Ganti Oli',steps:[['Kuras',10,'x']]}).aspek;return [a.map(x=>x.id),a.map(x=>x.n).join('|'),o.map(x=>x.n).join('|')]}""")
    cek('non-motor: dua butir hilang', len(r[0]) == 9 and 'sepeda motor' not in r[1] and 'oli bekas' not in r[1], r)
    cek('non-motor: id butir lain tetap', 'c3' in r[0] and 'c1' in r[0])
    cek('motor: dua butir ada', 'sepeda motor' in r[2] and 'oli bekas' in r[2])

    # draf: tutup (muat ulang) lalu pulih
    p.evaluate("()=>{OB.mode='list';OB.d=null;OB.ds=null;localStorage.removeItem('tbsm-obl-draf:g1');render()}"); p.wait_for_timeout(500)
    klik(p, '[data-act=ob-new]', 800); siswa(p, 'Citra'); klik(p, '[data-act=obl-slot][data-v=job]', 900); siswa(p, 'Dedi')
    nilai(p, 'a1', 3, 77); p.wait_for_timeout(700)
    ujian = p.evaluate("()=>[S.user,S.lkpdModules,S.tab]")
    p.reload(); p.wait_for_timeout(1500)
    p.evaluate("(x)=>{S.user=x[0];S.lkpdModules=x[1];lkRefreshModules();S.tab=x[2];render()}", ujian); p.wait_for_timeout(1200)
    cek('pulih: dua tab dan nilai', p.evaluate("()=>OB.mode==='form'&&OB.ds&&OB.ds.length") == 2 and p.input_value('.ob2-nil[data-id="a1"]') == '77')
    nilai(p, 'a1', 3, 78); p.wait_for_timeout(100)
    cek('nilai sesudah pulih tetap tersambung', p.evaluate("()=>{obsFlush(OB.d);return OB.d.per[OB.d.cur].nilai.a1}") == 78)
    for _ in range(2):
        klik(p, '[data-act=ob-cancel]', 900)
        ya = p.get_by_role('button', name='Batalkan', exact=True)
        if ya.count(): ya.first.click(); p.wait_for_timeout(900)
    p.wait_for_timeout(600)
    cek('batal semua menghapus draf', p.evaluate("()=>OB.mode==='list'&&!localStorage.getItem('tbsm-obl-draf:g1')"))

    # rekap nilai per kelas: siswa x job, nilai terbaru, siswa belum dinilai ikut tampil
    kls = p.evaluate("""()=>{OB.mode='list';OB.d=null;var k=S.observasi[0].kelas;
      S.users.push({id:'s9',nama:'Zaki Belum Dinilai',username:'zaki',role:'siswa',peran:['siswa'],kelas:k,aktif:true});
      var a=S.observasi.find(o=>o.mapel.indexOf('Servis Rem')>-1);
      S.observasi.push(Object.assign({},a,{id:'lama-uji',skor:11,tanggal:'2020-01-01',ts:1}));
      var q=JSON.parse(a.payload);q.mod='LKPD-UJI2';S.observasi.push(Object.assign({},a,{id:'job2-uji',mapel:'Ganti Oli',skor:90,payload:JSON.stringify(q)}));render();return k}""")
    p.wait_for_timeout(700)
    klik(p, '[data-act=obr-buka]', 1200)
    cek('rekap terbuka, modul dimuat malas', p.locator('.obr').count() == 1 and p.input_value('#obr-kelas') == kls)
    D = p.evaluate("(k)=>{var D=obrTabel(k);return {head:D.head,body:D.body}}", kls)
    nama = [b[1] for b in D['body']]
    cek('siswa belum dinilai ikut', 'Zaki Belum Dinilai' in nama and D['body'][nama.index('Zaki Belum Dinilai')][-1] == '', nama)
    cek('dua job jadi dua kolom', D['head'][2:4] == ['J1', 'J2'], D['head'])
    cek('nilai lama tidak menimpa yang terbaru', all(11 not in b[2:-2] for b in D['body']), D['body'])
    cek('rata-rata dari job terisi', all(b[-1] == '' or abs(b[-1] - sum(x for x in b[2:-2] if x != '') / len([x for x in b[2:-2] if x != ''])) <= .5 for b in D['body']), D['body'])
    cek('rekap muat 360 px', p.evaluate("()=>document.documentElement.scrollWidth") <= 360)
    potret(p, '4-rekap')
    hx = p.evaluate("""()=>{if(!window.XLSX)return null;var w=XLSX.writeFile,r=null;XLSX.writeFile=function(wb,n){r=[n,wb.SheetNames,XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1})]};obrXls();XLSX.writeFile=w;return r}""")
    if hx: cek('Excel rekap', hx[1] == ['Rekap Kelas ' + kls, 'Daftar job'] and len(hx[2]) == len(D['body']) + 1 and 'Servis Rem' in hx[2][0][2], hx)
    else: print('  Excel rekap: pustaka tidak dimuat, dilewati')
    kosong = [k for k in ('X', 'XI', 'XII') if k != kls][0]
    p.select_option('#obr-kelas', kosong); p.wait_for_timeout(500)
    cek('kelas tanpa observasi', 'Belum ada observasi praktik' in p.inner_text('body'))
    p.select_option('#obr-kelas', kls); p.wait_for_timeout(500)
    p.locator('button.obr-n').first.click(); p.wait_for_timeout(700)
    cek('ketuk nilai membuka lembar', p.evaluate("()=>OB.mode") == 'view')
    p.evaluate("()=>bkBack()"); p.wait_for_timeout(700)
    cek('kembali ke rekap', p.evaluate("()=>OB.mode") == 'rekap' and p.locator('.obr').count() == 1)
    p.evaluate("()=>bkBack()"); p.wait_for_timeout(700)
    cek('kembali ke daftar', p.evaluate("()=>OB.mode") == 'list' and p.locator('[data-act=obr-buka]').count() == 1)
    p.evaluate("()=>{S.observasi=S.observasi.filter(o=>o.id!=='lama-uji'&&o.id!=='job2-uji');render()}")
    # PDF dan Excel bila pustaka lokal tersedia
    hasil = p.evaluate("""()=>{var n=[];var r=S.observasi[0];try{if(window.jspdf){var P=window.jspdf.jsPDF.API,s=P.save;P.save=function(f){n.push(f);return this};obsPdf(r.id);P.save=s}}catch(e){return 'ERR '+e.message}return n}""")
    cek('PDF tanpa galat', not str(hasil).startswith('ERR'), hasil)
    print('  PDF:', hasil)
    # rubrik bawaan tetap berbobot
    p.evaluate("()=>{S.user.role='admin';S.user.peran=['admin'];render()}"); p.wait_for_timeout(300)
    p.evaluate("()=>{OB.mode='list';OB.d=null;render()}"); buka(p)
    bawaan = p.evaluate("()=>ob2Mods().filter(m=>lkBuiltin(m.id))[0].id")
    p.select_option('[data-ob2mod]', bawaan); p.wait_for_timeout(800)
    cek('bawaan: rubrik tetap bawaan', p.input_value('[data-ob2fmt]') == 'rubrik')
    siswa(p, 'Siswa Dua')
    cek('rubrik bawaan berbobot', '%' in p.inner_text('.ob2-item'))
    p.select_option('[data-ob2fmt]', 'ukk'); p.wait_for_timeout(700); siswa(p, 'Siswa Tiga') if not ids(p) else None
    cek('bisa pilih susunan UKK', 'a. persiapan' in p.inner_text('body').lower())
    cek('tanpa galat halaman', not errs, errs[:3])
    b.close()
print('Uji observasi LKPD: %d dari %d lolos' % (ok, ok + gagal))
sys.exit(1 if gagal else 0)

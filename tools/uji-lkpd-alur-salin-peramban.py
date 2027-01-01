#!/usr/bin/env python3
"""Uji alur penuh salinan LKPD v2 di Chromium 360 px (index.html asli, penyimpanan lokal, data simulasi):
guru menyalin dan menerbitkan -> siswa prasyarat, Latihan, Ujian -> guru verifikasi dan menilai -> siswa Evaluasi -> siswa membuka hasil.
Satu salinan juga diberi pertemuan, kegiatan, pertanyaan analisis/refleksi, dan bobot observasi baru, lalu diobservasi.
Server Appwrite tidak ikut diuji; foto bukti wajib diisi gambar tiruan. Dilewati bila Playwright tidak ada.
Jalankan: python3 tools/uji-lkpd-alur-salin-peramban.py"""
import sys, pathlib, threading, functools, http.server, json
try:
    from playwright.sync_api import sync_playwright
except Exception:
    print('DILEWATI: Playwright Python belum terpasang.'); sys.exit(0)
ROOT = str(pathlib.Path(__file__).resolve().parent.parent)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
URL='http://127.0.0.1:%d/'%srv.server_port
def buka(b,errs):
    c=b.new_context(viewport={'width':360,'height':780},service_workers='block')
    c.route('**/*',lambda r: r.continue_() if r.request.url.startswith(URL) else r.abort())
    p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.goto(URL);p.wait_for_timeout(1500);return p

def masuk(p,role,kelas='X'):
    u={'adm':"{id:'adm',nama:'Pak Admin',username:'adm',role:'admin',peran:['admin'],aktif:true}",
       'guru':"{id:'g1',nama:'Bu Guru',username:'guru',role:'guru',peran:['guru'],aktif:true}",
       'siswa':"{id:'s1',nama:'Siswa Uji',username:'siswa1',role:'siswa',kelas:'%s',peran:['siswa'],aktif:true}"}[role]
    p.evaluate("()=>{S.user=%s;S.tab='lkpd';S.kelas='%s';LK.editor=null;LK.detail=null;LK.preview=false;LK.open=false;LK.tab='materi';LK.module='';window.__t=window.__t||[];if(!window.__th){window.__th=1;var t=toast;toast=function(m){__t.push(m);return t.apply(this,arguments)}}render()}"%((u.replace('%s',kelas) if role=='siswa' else u),kelas))
    p.wait_for_timeout(400)
def toasts(p):
    return p.evaluate("()=>{var a=(window.__t||[]).slice();window.__t=[];return a}")
def buka_lk(p,id,tab):
    p.evaluate("([id,t])=>{LK.module=id;LK.open=true;LK.detail=null;LK.preview=false;LK.tab=t;render();document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelectorAll('.lk2-p').forEach(e=>e.classList.add('is-open'))}",[id,tab]);p.wait_for_timeout(700)
    p.evaluate("()=>{document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelectorAll('.lk2-p').forEach(e=>e.classList.add('is-open'))}")
JAWAB="""([id,pre])=>{var m=LKPD_MODULES.find(x=>x.id===id),qs=pre==='gate'?m.v2.gate.qs:m.quiz,out=[];
 qs.forEach((q,i)=>{var k=String(pre==='gate'?lk2GKey(i):'q'+i).replace(/^q/,''),ck=(s)=>{var el=document.querySelector(s);if(!el){out.push('hilang '+s);return}el.click()};
  if(q.t==='isian'){var f=document.querySelector('[data-lk-answer="'+k+'"],[data-lk-field="q'+k+'"],[data-lk-field="'+k+'"]');if(!f){out.push('hilang isian '+k);return}f.value=q.kunci;['input','change'].forEach(t=>f.dispatchEvent(new Event(t,{bubbles:true})))}
  else if(q.t==='kategori')q.rows.forEach((r,n)=>ck('[data-lkq-cat="'+k+'"][data-row="'+n+'"][value="'+(r[1]?1:0)+'"]'));
  else if(q.t==='kompleks')q.a.forEach(v=>ck('[data-lkq-multi="'+k+'"][value="'+v+'"]'));
  else if(Array.isArray(q.a))q.a.forEach((v,r)=>ck('[data-lkq-cat="'+k+'"][data-row="'+r+'"][value="'+v+'"]'));
  else if(document.querySelector('[data-lk-answer="'+k+'"][type=radio]'))ck('[data-lk-answer="'+k+'"][value="'+q.a+'"]');
  else {var el=document.querySelector('[data-lk-answer="'+k+'"],[data-lk-field="'+k+'"]');if(!el){out.push('hilang isian '+k+' '+q.t);return}el.value=q.a;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
 });return out}"""

ISI="""(bagian)=>{var ev=(el)=>['input','change'].forEach(t=>el.dispatchEvent(new Event(t,{bubbles:true})));
 document.querySelectorAll('[data-lk-check]').forEach(c=>{if(!c.checked&&!c.disabled)c.click()});
 document.querySelectorAll('[data-lk-field]').forEach(x=>{if(x.disabled||x.readOnly)return;var k=x.dataset.lkField;if(/^q\\d/.test(k))return;
  if(x.tagName==='SELECT'){x.value=[...x.options].some(o=>o.value==='Baik')?'Baik':x.options[x.options.length-1].value}
  else if(x.type==='date')x.value='2027-01-01';else if(/^mt/.test(k))x.value='30';else if(/^actual/.test(k))x.value='12,4';
  else if(x.value)return;else x.value='Isian uji siswa untuk '+k+' yang cukup panjang.';ev(x)})}"""
def foto(p):
    return p.evaluate("""()=>{var m=LKPD_MODULES.find(x=>x.id===LK.module);var c=document.createElement('canvas');c.width=c.height=8;var d=c.toDataURL('image/jpeg');
      localStorage.setItem(lkKey()+'-foto',JSON.stringify((m.fotoWajib||[]).map(i=>({item:i,label:'Foto '+i,data:d}))));render();return (m.fotoWajib||[]).length}""")
def kirim(p,act='lk-submit'):
    p.click('[data-act=%s]'%act);p.wait_for_timeout(600)
    d=p.locator('button:visible',has_text='Kirim').filter(has_not_text='Evaluasi').filter(has_not_text='LKPD')
    if d.count(): d.last.click();p.wait_for_timeout(700)
    return toasts(p)
def rekam(p):
    return p.evaluate("()=>(S.lkpd||[]).map(r=>{var x=JSON.parse(r.payload);return [r.score,r.practice,r.theory,x.mode||'',x.v2&&x.v2.evaluasi?'EVAL':'',x.v2&&x.v2.verif?x.v2.verif.praktik:null,r.koreksi===undefined?null:r.koreksi]})")

def klik(p,sel,t=450):
    p.locator(sel).first.click();p.wait_for_timeout(t)
def ubah_struktur(p):
    """v232 + v233: tambah pertemuan, kegiatan, pertanyaan analisis/refleksi, ubah bobot aspek."""
    klik(p,'[data-lke-a=tab][data-v=tujuan]');klik(p,'[data-lke-a=tab][data-v=rencana]')
    klik(p,'[data-lks-a=p-add]')
    n=p.evaluate("()=>LK.editor.S.v2s.pertemuan.length")-1
    p.fill('[data-lksp="v2s.pertemuan.%d.judul"]'%n,'Pertemuan tambahan');p.fill('[data-lksp="v2s.pertemuan.%d.menit"]'%n,'45')
    klik(p,'[data-lks-a=k-add]')
    k=p.evaluate("()=>LK.editor.S.v2s.kegiatan.length")
    p.fill('[data-lksp="v2s.kegiatan.%d"]'%(k-1),'Kegiatan tambahan uji')
    s=p.locator('[data-lks-c=p-sembunyi][data-i="%d"]'%n)
    if s.is_checked(): s.uncheck();p.wait_for_timeout(450)
    p.check('[data-lks-c=p-keg][data-i="%d"][data-k="%d"]'%(n,k));p.wait_for_timeout(450)
    last=p.evaluate("()=>LK.editor.S.v2s.langkah.length")-1
    p.select_option('[data-lksp="v2s.langkah.%d.k"]'%last,str(k));p.wait_for_timeout(600)
    klik(p,'[data-lks-a=p-samakan-semua]')
    klik(p,'[data-lke-a=tab][data-v=langkah]');klik(p,'[data-lke-a=tab][data-v=ana]')
    for key,teks in (('analisis','Pertanyaan analisis tambahan dari guru?'),('refleksi','Pertanyaan refleksi tambahan dari guru?')):
        klik(p,'[data-lks-a=a-add][data-v=%s]'%key)
        i=p.evaluate("(k)=>LK.editor.S.v2s[k].length",key)-1
        p.fill('[data-lksp="v2s.%s.%d"]'%(key,i),teks)

def ubah_bobot(p):
    b0=int(p.input_value('[data-lksp="v2s.obs.aspek.0.b"]'));b1=int(p.input_value('[data-lksp="v2s.obs.aspek.1.b"]'))
    p.fill('[data-lksp="v2s.obs.aspek.0.b"]',str(b0+5));p.fill('[data-lksp="v2s.obs.aspek.1.b"]',str(b1-5))
    p.fill('[data-lksp="v2s.obs.aspek.0.n"]','Aspek diubah guru');p.wait_for_timeout(300)
    return [b0+5,b1-5]

def isi_observasi(p,cid):
    p.evaluate("()=>document.querySelector('[data-act=menu][data-v=observasi-siswa]').click()");p.wait_for_timeout(900)
    klik(p,'[data-act=ob-new]',900)
    p.select_option('[data-ob2mod]',cid);p.wait_for_timeout(700)
    p.fill('#obman','Siswa Observasi Uji');klik(p,'[data-act=ob-addman]',900)
    ids=p.evaluate("()=>[...new Set([...document.querySelectorAll('[data-act=ob2-rate]')].map(b=>b.dataset.id))]")
    aspek=[i for i in ids if not (i[0]=='i' and i[1:].isdigit())]
    for i in ids:
        s,v=('4','95') if i==aspek[0] else ('3','80')
        klik(p,'[data-act=ob2-rate][data-id="%s"][data-v="%s"]'%(i,s),150)
        n=p.locator('input[type=number][data-id="%s"]'%i)
        if n.count(): n.first.fill(v);n.first.dispatch_event('change');p.wait_for_timeout(150)
    p.wait_for_timeout(400)
    bobot=p.evaluate("(c)=>LKPD_MODULES.find(m=>m.id===c).v2.obs.aspek.map(a=>a.b)",cid)
    harap=int((95*bobot[0]+sum(80*x for x in bobot[1:]))/100+0.5)
    klik(p,'[data-act=ob-save]',900)
    t=toasts(p)
    o=p.evaluate("()=>(S.observasi||[]).map(o=>JSON.stringify(o).slice(0,900))")
    return harap,t,o

gagal=0; jumlah=0
def T(n,c,info=''):
    global gagal,jumlah
    jumlah+=1
    if not c: gagal+=1; print('  GAGAL',n,str(info)[:300])
LEBAR="()=>document.documentElement.scrollWidth<=innerWidth"
BUKA_SEMUA="()=>document.querySelectorAll('details').forEach(d=>d.open=true)"

def alur(b,src,diubah):
    errs=[];p=buka(b,errs);nama=src+(' +struktur' if diubah else '')
    kelas=p.evaluate("(i)=>LKPD_MODULES.find(m=>m.id===i).kelas",src)
    masuk(p,'guru',kelas);klik(p,'[data-act=lkc-new]')
    p.select_option('[data-lke-x=salin]',src);p.wait_for_timeout(800)
    bobot=None
    if diubah:
        ubah_struktur(p);bobot=ubah_bobot(p);klik(p,'[data-lke-a=tab][data-v=info]')
    klik(p,'[data-lke-a=set][data-v=published]');p.check('[data-lke=active]');p.wait_for_timeout(300)
    klik(p,'[data-lke-a=save]',900);t=toasts(p)
    T(nama+' salinan tersimpan','LKPD tersimpan' in t,t)
    mod=p.evaluate("()=>(S.lkpdModules||[]).filter(m=>m.status==='published'&&m.active).map(m=>m.id)")
    T(nama+' salinan terbit dan aktif',len(mod)==1,mod)
    if not mod: return
    cid=mod[0]
    masuk(p,'siswa',kelas)
    for putaran in range(3):
        buka_lk(p,cid,'materi');p.evaluate(JAWAB,[cid,'gate']);p.evaluate(ISI,'materi')
        buka_lk(p,cid,'kerja');foto(p);buka_lk(p,cid,'kerja');p.evaluate(ISI,'kerja');p.evaluate(JAWAB,[cid,'quiz'])
        T(nama+' Lembar Kerja tanpa gulir samping',p.evaluate(LEBAR))
        t=kirim(p);T(nama+' siswa mengirim',any('LKPD terkirim' in x for x in t),t)
        if p.evaluate("()=>(S.lkpd||[]).some(r=>JSON.parse(r.payload).mode==='ujian')"): break
    T(nama+' kiriman Ujian ada',p.evaluate("()=>(S.lkpd||[]).some(r=>JSON.parse(r.payload).mode==='ujian')"))
    T(nama+' belum diverifikasi: Evaluasi terkunci',not p.evaluate("(i)=>lk2Status(LKPD_MODULES.find(m=>m.id===i)).lulus",cid))
    uji=p.evaluate("()=>(S.lkpd||[]).filter(r=>JSON.parse(r.payload).mode==='ujian').pop().id")

    masuk(p,'guru',kelas);klik(p,'[data-act=lkc-rekap]',900)
    klik(p,'[data-act=lk-detail][data-v="%s"]'%uji,900);p.evaluate(BUKA_SEMUA)
    teks=p.evaluate("()=>document.body.textContent")
    judul=p.locator('.lk2-ttl>b').all_text_contents()
    T(nama+' guru: kiriman Ujian tanpa Prasyarat masuk',not any('Prasyarat' in x for x in judul),judul)
    T(nama+' guru: penomoran bagian mulai dari 1',bool(judul) and any(x.startswith('1. Daftar APD') for x in judul),judul)
    if diubah:
        for x in ('Kegiatan tambahan uji','Pertanyaan analisis tambahan dari guru?','Pertanyaan refleksi tambahan dari guru?'):
            T(nama+' guru melihat: '+x,x in teks)
    for c in p.locator('#lk2-verif [data-lk2v]').all(): c.check(force=True)
    p.fill('#lk2-ana-n','90');klik(p,'[data-act=lk2-verif]',700);t=toasts(p)
    T(nama+' verifikasi tersimpan',any('Verifikasi guru tersimpan' in x for x in t),t)
    p.fill('#lk-koreksi','88');p.fill('#lk-umpan','Rapi.');klik(p,'[data-act=lk-koreksi]',700);t=toasts(p)
    T(nama+' nilai guru tersimpan','Penilaian guru tersimpan' in t,t)
    T(nama+' rekap nilai memakai nilai guru',p.evaluate("()=>(S.results||[]).some(h=>h.score===88&&h.penilai==='Bu Guru')"))
    T(nama+' detail guru tanpa gulir samping',p.evaluate(LEBAR))

    lat=p.evaluate("()=>(S.lkpd||[]).filter(r=>JSON.parse(r.payload).mode==='latihan').map(r=>r.id)[0]||null")
    if lat:
        p.evaluate("()=>{LK.tab='riwayat';LK.detail=null;render()}");klik(p,'[data-act=lkc-rekap]',900) if p.locator('[data-act=lkc-rekap]').count() else None
        p.evaluate("(i)=>{LK.detail=S.lkpd.find(r=>r.id===i);LK.tab='riwayat';render()}",lat);p.wait_for_timeout(500)
        judul=p.locator('.lk2-ttl>b').all_text_contents()
        T(nama+' guru: kiriman Latihan tetap memuat Prasyarat masuk',any(x.startswith('1. Prasyarat masuk') for x in judul),judul)
    masuk(p,'siswa',kelas);buka_lk(p,cid,'evaluasi');p.evaluate(JAWAB,[cid,'quiz'])
    T(nama+' Evaluasi terbuka sesudah verifikasi',p.locator('[data-act=lk2-eval-kirim]').count()==1)
    t=kirim(p,'lk2-eval-kirim');T(nama+' Evaluasi terkirim',any('Evaluasi terkirim' in x for x in t),t)
    ev=p.evaluate("()=>(S.lkpd||[]).filter(r=>JSON.parse(r.payload).v2.evaluasi).map(r=>[r.id,r.theory])")
    T(nama+' nilai teori Evaluasi 100',len(ev)==1 and ev[0][1]==100,ev)
    umum=p.evaluate("(i)=>!!LKPD_MODULES.find(m=>m.id===i).v2.umum",cid)
    for rid,judul in ((ev[0][0] if ev else None,'Soal evaluasi' if umum else 'latihan membaca skala'),(uji,'Nilai guru')):
        if not rid: continue
        p.evaluate("()=>{LK.tab='riwayat';LK.detail=null;render()}");p.wait_for_timeout(400)
        klik(p,'[data-act=lk-detail][data-v="%s"]'%rid,700);p.evaluate(BUKA_SEMUA)
        teks=p.evaluate("()=>document.body.textContent")
        T(nama+' siswa membuka hasil: '+judul,judul in teks)
        T(nama+' siswa tidak melihat kunci',p.locator('.lk2-key:visible').count()==0)
        T(nama+' hasil siswa tanpa gulir samping',p.evaluate(LEBAR))
    # judul Evaluasi untuk LKPD berstruktur umum (dibuat dari kosong)
    j=p.evaluate("(i)=>{var m=JSON.parse(JSON.stringify(LKPD_MODULES.find(x=>x.id===i)));m.v2.umum=true;return lk2DetailEval({v2:{praktik:80}},m).slice(0,40)}",cid)
    T(nama+' judul Evaluasi umum tanpa kata skala',j.startswith('<h3>Soal evaluasi</h3>'),j)
    uk=p.evaluate("()=>Math.max(...(S.lkpd||[]).map(r=>r.payload.length))")
    um=p.evaluate("(i)=>JSON.stringify((S.lkpdModules||[]).find(m=>m.id===i)).length",cid)
    T(nama+' ukuran payload di bawah 500.000',uk<500000 and um<500000,(uk,um))

    if diubah:
        masuk(p,'guru',kelas);harap,t,o=isi_observasi(p,cid)
        T(nama+' observasi tersimpan','Observasi tersimpan' in t,t)
        r=p.evaluate("()=>(S.observasi||[]).map(o=>[o.skor,o.payload.length])")
        T(nama+' nilai observasi memakai bobot baru %d'%harap,len(r)==1 and r[0][0]==harap,(bobot,r))
        T(nama+' payload observasi di bawah 20.000',bool(r) and r[0][1]<20000,r)
    T(nama+' tanpa galat JS',not errs,errs)
    print('  %s: kiriman %d B, modul %d B'%(nama,uk,um))
    p.context.close()

with sync_playwright() as pw:
    b=pw.chromium.launch();e=[];p=buka(b,e)
    sumber=p.evaluate("()=>LKPD_MODULES.filter(m=>m.v2&&m.v2.ver===2).map(m=>m.id)");p.context.close()
    for src,diubah in [(s,False) for s in sumber]+[('LKPD-DDO-ELK-01',True)]:
        try: alur(b,src,diubah)
        except Exception as x: T(src+(' +struktur' if diubah else '')+' alur terhenti',False,x)
    b.close()
print('Uji alur salinan LKPD: %d dari %d lolos'%(jumlah-gagal,jumlah))
sys.exit(1 if gagal else 0)

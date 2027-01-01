#!/usr/bin/env python3
"""Dua guru dan admin di Chromium 360 px (penyimpanan lokal): draf hanya untuk pemilik, terbit hanya bisa dilihat dan disalin.
Jalankan: python3 tools/uji-lkpd-pemilik-peramban.py"""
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
def guru2(p,k):
    p.evaluate("(k)=>{S.user={id:'g2',nama:'Guru Lain',username:'guru2',role:'guru',peran:['guru'],aktif:true};S.tab='lkpd';S.kelas=k;LKS.id=null;LK.editor=null;LK.detail=null;LK.preview=false;LK.open=false;LK.tab='materi';LK.module='';render()}",k);p.wait_for_timeout(900)
def ke(p,role,k):
    masuk(p,role,k);p.evaluate("()=>{LKS.id=null;render()}");p.wait_for_timeout(900)
def n(p,act,i): return p.locator('[data-act="%s"][data-v="%s"]'%(act,i)).count()
def acts(p): return p.evaluate("()=>[...document.querySelectorAll('[data-act^=lk]')].map(x=>x.dataset.act+(x.dataset.act==='lks-tab'?':'+x.dataset.v:''))")
with sync_playwright() as pw:
    b=pw.chromium.launch();e=[];p=buka(b,e)
    sid=p.evaluate("()=>LKPD_MODULES.find(m=>m.v2&&m.v2.ver===2).id");k=p.evaluate("(i)=>LKPD_MODULES.find(m=>m.id===i).kelas",sid)
    masuk(p,'guru',k);klik(p,'[data-act=lkc-new]');p.select_option('[data-lke-x=salin]',sid);p.wait_for_timeout(800);klik(p,'[data-lke-a=save]',900)
    i,own=p.evaluate("()=>[S.lkpdModules[0].id,S.lkpdModules[0].pemilik]");T('pemilik tersimpan',own=='g1',own)
    ke(p,'guru',k);T('pemilik melihat drafnya',n(p,'lks-open',i)==1)
    guru2(p,k);T('guru lain tidak melihat draf',n(p,'lks-open',i)==0)
    ke(p,'guru',k);klik(p,'[data-act=lk-toggle][data-v="%s"]'%i,900)
    guru2(p,k);T('guru lain melihat yang terbit',n(p,'lks-open',i)==1);T('tanpa tombol Sembunyikan',n(p,'lk-toggle',i)==0)
    klik(p,'[data-act=lks-open][data-v="%s"]'%i,900);a=acts(p)
    T('tanpa Edit, Hapus, Pengaturan',not any(x in a for x in ('lks-edit','lks-hapus','lk-toggle','lks-tab:atur')),a)
    T('bisa Pratinjau dan Duplikat','lks-preview' in a and 'lks-dup' in a,a)
    T('nama pemilik tampil','Pemilik:' in p.evaluate("()=>document.body.textContent"))
    p.screenshot(path='/tmp/p-guru-lain.png')
    r=p.evaluate("(i)=>{var m=lkSerialize(LKPD_MODULES.find(x=>x.id===i));m.title='Dibajak';return [lkModuleStore(m),S.lkpdModules[0].title]}",i)
    T('simpan paksa ditolak',r[0] is False and r[1]!='Dibajak',r)
    p.evaluate("(i)=>{var x=document.createElement('button');x.dataset.act='lk-toggle';x.dataset.v=i;document.body.appendChild(x);x.click();x.remove()}",i);p.wait_for_timeout(500)
    T('sembunyikan paksa ditolak',p.evaluate("()=>S.lkpdModules[0].status")=='published')
    p.evaluate("()=>document.querySelectorAll('details').forEach(d=>d.open=true)");klik(p,'[data-act=lks-dup]',900);klik(p,'[data-lke-a=save]',900)
    own=p.evaluate("(i)=>S.lkpdModules.filter(m=>m.id!==i).map(m=>m.pemilik)",i);T('salinan milik penyalin',own==['g2'],(own,toasts(p)))
    ke(p,'adm',k);klik(p,'[data-act=lks-open][data-v="%s"]'%i,900);a=acts(p)
    T('admin tetap penuh','lks-edit' in a and 'lks-hapus' in a and 'lks-tab:atur' in a,a)
    p.evaluate("()=>{S.users.push({id:'g2',nama:'Guru Lain',username:'guru2',role:'guru',peran:['guru'],aktif:true});render()}");p.wait_for_timeout(900)
    p.select_option('[data-lkp=pemilik]','g2');p.wait_for_timeout(700)
    own=p.evaluate("(i)=>S.lkpdModules.find(m=>m.id===i).pemilik",i);T('admin memindahkan pemilik',own=='g2',own)
    p.screenshot(path='/tmp/p-admin.png')
    T('tanpa galat JS',not e,e)
    print('Uji pemilik LKPD di peramban: %d dari %d lolos'%(jumlah-gagal,jumlah));b.close()
sys.exit(1 if gagal else 0)

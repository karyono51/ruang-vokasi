#!/usr/bin/env python3
"""Uji peramban menu Absensi (bagian React-TS): tombol, isian, hitungan, posisi gulir, dan modul yang gagal dimuat.
Data contoh di memori (sama dengan uji-layar-peramban.py); semua jaringan luar diblokir."""
import pathlib,sys
exec(pathlib.Path(__file__).with_name('uji-layar-peramban.py').read_text().split('with sync_playwright() as p:')[0])
def buka(ctx,g):
    pg=ctx.new_page();pg.on('pageerror',lambda e:g.append(str(e)))
    pg.goto(URL+'index.html?s=medina');pg.wait_for_function("typeof render==='function'&&typeof akCek==='function'");pg.wait_for_timeout(600)
    pg.evaluate(DATA,['admin','X']);pg.wait_for_timeout(900)
    pg.evaluate("""()=>{for(let i=3;i<25;i++)S.users.push({id:'s'+i,nama:'Murid '+i,username:'26'+i,role:'siswa',peran:['siswa'],kelas:'X',sekolah:'MEDINA',aktif:true});
      AKD.D.kelas=[{id:'k1',nama:'X TSM 1',tingkat:'X',anggota:S.users.filter(u=>/^s/.test(u.id)&&u.id!=='s2').map(u=>u.id),waliId:'g1',sekolah:'MEDINA'},{id:'k2',nama:'X TSM 2',tingkat:'X',anggota:['s2'],sekolah:'MEDINA'}]}""")
    return pg
def ke_absensi(pg):
    pg.evaluate("S.tab='absensi';V.mode='list';render()");pg.wait_for_timeout(1500)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    ctx=konteks(b,False);g=[];pg=buka(ctx,g);ke_absensi(pg);w=lambda:pg.wait_for_timeout(500)
    ev=pg.evaluate;n=lambda s:len(pg.query_selector_all(s))
    T('daftar 23 siswa, saringan, bilah, dan atas tergambar',n('#ab-isi .abrow')==23 and n('#ab-saring button')==6 and n('#ab-massal button')==2 and n('#ab-bilah button')==1 and n('#ab-atas select')==1,[n('#ab-isi .abrow'),n('#ab-saring button')])
    pg.locator('#ab-isi .abrow').nth(15).scroll_into_view_if_needed();w();y=ev('scrollY')
    pg.locator('#ab-isi .abrow').nth(15).locator('[data-v$="|H"]').click();w()
    T('status tersimpan dan posisi gulir tetap',y>300 and abs(ev('scrollY')-y)<5 and pg.inner_text('#ab-bilah .abbar-t').startswith('1 / 23'),[y,ev('scrollY')])
    pg.click('#ab-saring [data-v=H]');w();T('saring Hadir',n('#ab-isi .abrow')==1)
    pg.click('#ab-saring [data-v=all]');w();T('saring Semua',n('#ab-isi .abrow')==23)
    pg.select_option('[data-ab=rombel]','k2');w();T('pilih rombel',ev('AB.rb')=='k2' and n('#ab-isi .abrow')==1)
    t=ev('AB.tgl');pg.click('[data-act=abhari][data-v="-1"]');w();T('hari sebelumnya',ev('AB.tgl')<t and pg.input_value('[data-ab=tgl]')==ev('AB.tgl'))
    pg.click('[data-act=abhari][data-v="1"]');w();T('hari berikutnya',ev('AB.tgl')==t)
    pg.fill('[data-ab=tgl]','2026-12-01');w();T('pilih tanggal',ev('AB.tgl')=='2026-12-01')
    pg.click('[data-act=abjenis][data-v=p]');w();pg.fill('[data-ab=ket]','Praktik mikrometer');pg.press('[data-ab=ket]','Tab');w()
    T('kegiatan praktik tersimpan',ev('AB.ket')=='Praktik mikrometer')
    pg.click('[data-act=abjenis][data-v=h]');w();T('kembali ke Kehadiran',ev('AB.j')=='h' and n('[data-ab=ket]')==0)
    ev("abCam.on&&abTutupKamera();window.__n=0;abGaleri=async f=>{window.__n=f.length};0")
    with pg.expect_file_chooser() as fc: pg.click('#ab-bilah label.filebtn')
    fc.value.set_files({'name':'qr.png','mimeType':'image/png','buffer':b'x'});w();T('Scan dari galeri terbaca',ev('window.__n')==1)
    ev("window.__k=0;abKamera=()=>{window.__k=1};0");pg.click('#ab-bilah [data-act=abscan]');w();T('Scan kamera terpanggil',ev('window.__k')==1)
    pg.click('[data-act=abrekap]');w();pg.select_option('[data-ab=rrombel]','k1');w()
    T('rekap: pilih rombel',ev('AB.rk.rb')=='k1' and n('#ab-rk .abrk')==23)
    pg.click('[data-act=abrj][data-v=p]');w();T('rekap: jenis Praktik',ev('AB.rk.j')=='p' and pg.get_attribute('[data-act=abrj][data-v=p]','aria-pressed')=='true')
    pg.fill('[data-ab=rbulan]','2026-11');w();T('rekap: pilih bulan',ev('AB.rk.bulan')=='2026-11' and pg.input_value('[data-ab=rbulan]')=='2026-11')
    T('rekap: tanpa sesi, Ekspor mati',pg.is_disabled('[data-act=abxls]'))
    T('tanpa galat',not g,g[:3]);ctx.close()
    ctx=konteks(b,False);ctx.route('**/js/absensi-react.js*',lambda r:r.abort());g=[];pg=buka(ctx,g);ke_absensi(pg)
    T('modul gagal: muncul tombol Coba lagi',pg.locator('#ab-isi [data-act=abulang]').count()==1)
    ctx.unroute('**/js/absensi-react.js*');pg.locator('#ab-isi [data-act=abulang]').click();pg.wait_for_timeout(1500)
    T('Coba lagi memuat daftar',pg.locator('#ab-isi .abrow').count()==23)
    ctx.close();b.close()
print('absensi peramban: %d pemeriksaan, %d gagal'%(jumlah,gagal));sys.exit(1 if gagal else 0)

#!/usr/bin/env node
/* Uji Beranda publik (js/publik.js, css/publik.css).   node tools/uji-publik.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const asal = (f) => (fs.existsSync(path.join(root, f)) ? f : 'public/' + f);
const r = (f) => fs.readFileSync(path.join(root, asal(f)), 'utf8');
let lulus = 0, gagal = 0;
const ok = (c, n) => { if (c) lulus++; else { gagal++; console.log('  GAGAL ' + n); } };
const idx = r('index.html'), js = r('js/publik.js'), css = r('css/publik.css'), sw = r('service-worker.js');
ok(idx.indexOf('js/ux.js') < idx.indexOf('js/publik.js') && idx.indexOf('js/publik.js') < idx.indexOf('js/rute-react.js'), 'publik.js sesudah ux.js, sebelum rute.js');
ok(/css\/publik\.css\?v=[0-9a-f]+/.test(idx) && sw.includes('js/publik.js') && sw.includes('css/publik.css'), 'index dan service worker memuat publik');
ok((css.match(/{/g) || []).length === (css.match(/}/g) || []).length, 'kurung kurawal css seimbang');
ok(css.includes('prefers-reduced-motion'), 'css menghormati reduced-motion');
ok(!/localStorage|fetch\(|Appwrite|Cloud\./.test(js.replace(/Cloud\.\w+/g, '').replace("'Appwrite',", '')), 'publik.js tidak memanggil server');
const els = {};
const el = (id) => els[id] || (els[id] = { id, innerHTML: '', value: '', insertAdjacentHTML() {}, remove() {} });
const inputs = {};
const doc = { body: { style: {} }, addEventListener() {}, getElementById: el, querySelector: (s) => { const m = /data-k="(\w+)"/.exec(s); return m ? (inputs[m[1]] || null) : null; } };
const ctx = {
  document: doc, S: { user: null }, A: { err: '', reg: false }, location: { hash: '', pathname: '/', search: '', origin: 'http://x' },
  history: { state: null, pushState() {}, replaceState() {}, back() {} }, navigator: {},
  window: { addEventListener() {}, scrollTo() {} }, esc: (s) => String(s), svg: () => '<svg></svg>', toast() {},
  schParam: () => ctx._sp || '', schSimpan() {}, schTerap() {}, render() {},
  LOGO_DF: 'df.png', LOGO_MEDINA: 'md.png',
  SCH_URUT: ['DF', 'MEDINA'], SCH_LIST: { DF: { nama: 'SMKS Darul Fatwa', alamat: 'Jatinangor', npsn: '1', program: 'TSM', logo: 'a' }, MEDINA: { nama: 'SMKS Medina Bandung', alamat: 'Bandung', npsn: '2', program: 'TSM', logo: 'b' } },
  viewLogin: () => '<div class="auth">login</div>'
};
ctx.window.document = doc; vm.createContext(ctx);
vm.runInContext(js, ctx);
let h = ctx.viewLogin();
/* halaman Business Center Otomotif (#business-center): alat bantu, teknologi, gejala, tips, panduan, FAQ otomotif */
ctx.location.hash = '#business-center'; const hb = ctx.viewLogin(); ctx.location.hash = '';
ok(hb.includes('Business Center Otomotif') && hb.includes('data-pb="beranda"') && hb.includes('rv-bc') && !/gratis/i.test(hb) && !h.includes('id="alat"') && !h.includes('id="teknologi"') && !h.includes('class="pb-tips"'), 'Business Center Otomotif: halaman sendiri berisi semua konten otomotif; beranda tidak lagi memuatnya');
ok(hb.includes('class="pb-jump"') && ['alat', 'gejala', 'tips', 'teknologi', 'panduan', 'tanya-oto'].every((x) => hb.includes('data-v="' + x + '"') && hb.includes('id="' + x + '"')) && hb.includes('class="pb-tkl ring"') && hb.includes('data-pb="tkall"'), 'Business Center: navigasi lompat ke tiap bagian, daftar teknologi diringkas dengan tombol tampilkan semua');
ctx.location.hash = '#gejala'; { const hg = ctx.viewLogin(); ok(hg.includes('rv-bc') && hg.includes('id="gejala"') && /Business Center Otomotif \| Ruang Vokasi/.test(ctx.window.pubJudul()), 'tautan dalam #gejala membuka halaman Business Center dan judul tab ikut'); } ctx.location.hash = '';
/* halaman Ruang TeFa (#tefa): halaman sendiri; beranda hanya memuat ringkasan dan tautan */
ctx.location.hash = '#tefa'; const ht = ctx.viewLogin(); const jtf = ctx.window.pubJudul(); ctx.location.hash = '';
ok(ht.includes('class="pb pb-pribadi rv rv-tf"') && ht.includes('<span class="rv-nm">Ruang TeFa</span>') && ht.includes('id="rv-nav"') && ht.includes('pb-hero rv-hero') && ht.includes('data-pb="beranda"') && /Ruang TeFa: Teaching Factory SMK \| Ruang Vokasi/.test(jtf) && (ht.match(/<h1/g) || []).length === 1 && !ht.includes('pb-bch') && !ht.includes('class="pb-steps"'), 'Ruang TeFa: halaman sendiri berdesain beranda (navbar, hero, rv-sec) dengan satu h1 dan judul tab ikut');
ok(['tf-apa', 'tf-isi', 'tf-alur', 'tf-peran', 'unit', 'tf-tanya'].every((x) => ht.includes('id="' + x + '"')) && ['tf-alur', 'unit'].every((x) => ht.includes('data-v="' + x + '"')) && (ht.match(/<details class="pb-fq" name="pb-faq">/g) || []).length === 4 && ht.includes('class="rv-sec rv-eko" id="tf-alur"') && (ht.match(/<em /g) || []).length === 6 && ht.includes('class="rv-sec rv-cta"') && ht.includes('class="pb-ft rv-ft"') && (ht.match(/class="rv-tr rv-tr4"/g) || []).length === 2, 'Ruang TeFa: alur kerja enam langkah (blok ekosistem), bagian, peran, FAQ, penutup, dan kaki seperti beranda');
ok(ht.includes('class="pb-sub pb-bcc"') && ht.includes('class="pb-bcs"') && ht.includes('href="business-center.html" data-pb="bc"') && !ht.includes('id="alat"') && !ht.includes('class="pb-tips"') && !/gratis/i.test(ht), 'Ruang TeFa memuat kartu Business Center (tautan sungguhan) tanpa isi otomotifnya');
ok(!h.includes('pb-tf"') && !h.includes('id="tf-alur"') && !h.includes('class="pb-sub pb-bcc"') && !h.includes('id="tefa-ringkas"') && !h.includes('Buka halaman Ruang TeFa') && h.includes('data-pb="tefa">Ruang TeFa</a>'), 'beranda: ringkasan dan tombol TeFa dihapus, menu TeFa tetap ada');
ok(hb.includes('href="tefa.html" data-pb="tefa"') && hb.includes('data-pb="tefabalik"') && !hb.includes('<button type="button" class="pb-back" data-pb="beranda">'), 'Business Center: remah roti dan tombol kembali menuju Ruang TeFa');
ok(js.includes("else if(a==='tefa'") && js.includes("a==='tefabalik'") && js.includes("history.state.pg") && js.includes('e.preventDefault()') && /metaKey\|\|e\.ctrlKey/.test(js), 'rute #tefa: tombol, kembali, guard riwayat, dan klik dengan Ctrl/Cmd tetap ke halaman statis');
ok(h.includes('<main>') && hb.includes('kamus-otomotif.html') && h.includes('<details '), 'beranda semantik: main, tautan panduan, FAQ');
ok(/class="pb( pb-pribadi( rv)?)?"/.test(h) && (h.match(/<form/g) || []).length <= 1 && !h.includes('name="nama"'), 'awal: beranda publik hanya memuat form masuk (tanpa formulir daftar)');
ok(['kalk', 'siap', 'gejala', 'kamus'].every((t) => hb.includes('data-v="' + t + '"')), 'empat alat bantu tampil');
ok(h.includes('data-pb="masuk"') && !h.includes('google.com/maps') && !h.includes('Anak sekolah') && !h.includes('class="pb-sk"'), 'beranda pribadi: tombol Masuk ada; bagian "Anak sekolah?" dan kartu sekolah dihapus');
ok(h.includes('Ekosistem digital pendidikan vokasi.') && h.includes('© 2026 Ruang Vokasi. Hak cipta dilindungi.') && h.includes('Supported by @pakar1501'), 'kaki halaman: identitas satu baris, hak cipta, dan kredit tampil');
ok(!h.includes('Mengajar di') && !h.includes('<dl class="pb-fk">'), 'beranda: tanpa identitas sekolah dan tanpa daftar fakta ganda');
ok((h.match(/<details class="pb-fq" name="pb-faq">/g) || []).length === 6 && (hb.match(/<details class="pb-fq" name="pb-faq">/g) || []).length === 8 && h.includes('class="pb-pl"'), 'lipatan FAQ: 6 platform di beranda + 8 otomotif di Business Center, satu terbuka sekaligus, tanda plus berputar');
ok(hb.includes('Tips rawat'), 'tanpa link sekolah: dua sekolah tampil, ada tips');
ok(!h.includes('Untuk warga sekolah') && !h.includes('Lampu indikator'), 'bagian lama sudah diganti');
ok(!/<section class="pb-hero"[^>]*>(?:(?!<\/section>)[^])*<img/.test(h), 'kartu utama (dua sekolah): tidak ada <img> logo');
ok(!h.includes('class="pb-pts"') && hb.includes('Tanpa login') && h.includes('data-pb="pasang"'), 'tanpa chip ganda di kartu utama; tombol Pasang tampil');
ok(fs.readdirSync(path.join(root, 'public')).filter((f) => /^(kalkulator|cek-gejala|siap|kamus|tips).*\.html$/.test(f)).every((f) => /<header>[^]*?<img src="assets\/logo-ruang-vokasi\.svg"/.test(r(f).split('</header>')[0] + '</header>')), 'header halaman panduan statis memakai logo Ruang Vokasi seperti navbar beranda');
/* tombol login dikurangi: satu tombol besar di kartu utama + satu tombol kecil di bilah atas (hanya tampak setelah kartu utama tergulir) */
{ const n = (h.match(/class="btn small primary" data-pb="masuk"/g) || []).length;
  ok(n === 1, 'beranda pribadi (tanpa ?s=): satu tombol Masuk di bilah atas yang selalu tampak (ada ' + n + ')');
  ok(!h.includes('Masuk warga sekolah') && !h.includes('masuksek'), 'tombol Masuk di kartu sekolah dihapus');
  ok(h.includes('Jelajahi Tiga Pilar') && h.includes('Masuk ke Platform') && h.includes('Mulai Jelajahi Ruang Vokasi'), 'CTA hero (Jelajahi Tiga Pilar, Masuk ke Platform) dan penutup ada');
  ok(/class="pb-top"[^>]*id="pb-top"|id="pb-top"/.test(h) && css.includes('.pb-top.on') && js.includes("getBoundingClientRect().bottom<0"), 'bilah atas muncul setelah kartu utama tergulir');
  ok(!h.includes('pb-fab') && !css.includes('pb-fab'), 'tombol melayang lama sudah dibuang');
  ok(h.includes('data-pb="tefa"') && hb.includes('class="pb-tips"') && hb.includes('class="pb-nav"'), 'tautan ke alat, tips geser, dan daftar panduan ada');
  ok(h.includes('pb-pribadi rv') && h.includes('Belajar. Berkarya. Berkompetensi.') && !h.includes('Digital Learning') && !h.includes('Satu platform, semua kebutuhan vokasi') && !h.includes('Sepuluh modul') && !h.includes('pb-gh') && !h.includes('class="pb-mod"') && !/gratis/i.test(h), 'beranda utama: tanpa katalog modul, tagline tampil, tanpa kata gratis');
  ok(['Memahami sebelum melakukan.', 'Belajar melalui pengalaman nyata.', 'Membuktikan kemampuan secara profesional.', 'Masa Depan Vokasi Dimulai dari Kompetensi.', 'Pengetahuan', 'Produksi dan Proyek', 'Portofolio Kompetensi', 'Kesiapan Kerja'].every((t) => h.includes(t)), 'beranda utama: tiga pilar, ekosistem, dan penutup sesuai acuan');
  ok(!/Kartu|Manajemen Pengguna|Pengaturan Sistem|Manajemen Sekolah/.test(h) && h.includes('id="pilar"') && h.includes('id="ekosistem"') && h.includes('id="industri"'), 'beranda utama: tidak ada kartu modul; bagian pilar, ekosistem, industri ada');
  ok(['Beranda', 'Tiga Pilar', 'Ruang TeFa', 'Tentang'].every((t) => h.includes('>' + t + '<')) && h.includes('href="business-center.html"') && h.includes('href="tefa.html"') && h.includes('href="tentang.html"'), 'navbar dan tautan TeFa, Business Center, Tentang tersedia');
  ok(['belajar', 'berkarya', 'berkompetensi'].every((k) => fs.existsSync(root + '/public/assets/pilar-' + k + '.jpg') && h.includes('assets/pilar-' + k + '.jpg')), 'foto tiga pilar ada dan dipakai');
  ok((hb.match(/class="pb-tk"/g) || []).length === 16 && hb.indexOf('id="alat"') < hb.indexOf('id="teknologi"') && ['injeksi', 'listrik', 'keselamatan', 'pintar'].every((c) => hb.includes('data-v="' + c + '"')), 'bagian teknologi: 16 topik, filter kategori, tampil sesudah alat bantu');
  ok(h.indexOf('data-pb="pasang"') > h.indexOf('</main>'), 'tombol Pasang di HP pindah ke kaki halaman'); }
/* tautan sekolah (?s=): tema, nama, dan kartu utama sekolah tetap; profil pribadi tidak tampil */
{ ctx._sp = 'MEDINA'; const hs = ctx.viewLogin(); ctx._sp = '';
  ok(hs.includes('pb-sekolah') && hs.includes('Layanan aplikasi') && hs.includes('Profil sekolah') && hs.includes('id="profil"') && !hs.includes('id="pilar"') && !hs.includes('rv-cta') && !hs.includes('Beranda Ruang Vokasi') && !hs.includes('pb-pts') && !hs.includes('pb-eyebrow') && !hs.includes('Program Keahlian') && !hs.includes('Coba alat bantu') && !/gratis/i.test(hs), '?s=: beranda sekolah (V7) memakai susunan Ruang Vokasi dengan identitas sekolah, tanpa chip, eyebrow, dan tombol alat bantu');
  ok(!hs.includes('Kang Nono, pengembang Ruang Vokasi') && (hs.match(/data-pb="masuk"/g) || []).length >= 2, '?s=: tanpa profil pribadi, tombol Masuk ada di atas dan di hero');
  ok(!hs.includes('id="teknologi"') && !hs.includes('id="alat"') && !hs.includes('id="pustaka"'), '?s=: pustaka otomotif Ruang Vokasi tidak ikut tampil'); }
ctx._sp = 'MEDINA'; h = ctx.viewLogin();
ok(!/<section class="pb-hero"[^>]*>(?:(?!<\/section>)[^])*<img/.test(h), 'kartu utama (satu sekolah): tidak ada <img> logo');
ok(h.includes('<b>SMKS Medina Bandung</b>') && !h.includes('<b>SMKS Darul Fatwa</b>'), 'link ?s=medina: hanya kartu Medina tampil');
ok(h.includes('google.com/maps'), 'link ?s=: kartu sekolah dengan tautan peta tetap ada');
ctx._sp = 'DF'; h = ctx.viewLogin();
ok(h.includes('<b>SMKS Darul Fatwa</b>') && !h.includes('<b>SMKS Medina Bandung</b>'), 'link ?s=df: hanya kartu Darul Fatwa tampil');
ctx._sp = '';
ctx.location.hash = '#masuk';
h = ctx.viewLogin();
ok(h.includes('login') && h.includes('data-pb="beranda"'), '#masuk: layar login dengan tombol kembali ke Beranda');
ctx.location.hash = ''; ctx.A.err = 'salah';
ok(ctx.viewLogin().includes('login'), 'galat login tetap di layar login');
/* kalkulator: jalankan hitung() lewat pembungkus kecil di konteks yang sama */
const jalan = (tab, v) => { Object.keys(inputs).forEach((k) => delete inputs[k]); for (const k in v) inputs[k] = { value: v[k] }; vm.runInContext(`P.tab='${tab}'`, ctx); };
vm.runInContext(js.replace('(function(){', 'var __pb=(function(){').replace(/\}\)\(\);\s*$/, 'return {P:P,hitung:hitung,bodyKalk:bodyKalk,bodySiap:bodySiap,bodyGejala:bodyGejala,listKamus:listKamus,konvAll:konvAll,isi:isi,tabAwal:tabAwal,KV:KV,TOOLS:TOOLS,PAGES:PAGES,FAQ:FAQ,TFU:TFU,TFALUR:TFALUR,TFPERAN:TFPERAN,TFFAQ:TFFAQ}})();'), ctx);
const T = ctx.__pb;
ok(T.TFU.length === 4 && T.TFALUR.length === 6 && T.TFPERAN.length === 4 && T.TFFAQ.length === 4, 'data TeFa: 4 bagian, 6 langkah, 4 peran, 4 pertanyaan');
ok(T.TFALUR.concat(T.TFPERAN, T.TFU).every((x) => ht.includes('<b>' + x[0] + '</b>')) && T.TFALUR.every((x) => ht.includes(x[1])), 'Ruang TeFa: judul dan keterangan alur kerja, peran, dan bagian memakai data yang sama dengan halaman statis');
/* popup masuk (beranda pribadi): tanpa subjudul peran, form ringkas, animasi, galat tampil di dalam popup */
{ ctx.A.err = ''; ctx.location.hash = ''; T.P.lg = 0; T.P.id = '';
  let b = ctx.viewLogin();
  ok(!b.includes('Untuk guru, siswa') && !b.includes('id="pb-login"') && !b.includes('class="pb-mdl'), 'beranda pribadi: tidak ada form login di halaman dan subjudul peran dihapus; popup tertutup di awal');
  T.P.lg = 1; b = ctx.viewLogin();
  ok(b.includes('class="pb-mdl') && b.includes('id="pb-login"') && b.includes('data-form="login"') && b.includes('role="dialog"') && b.includes('aria-modal="true"') && !b.includes('Untuk guru, siswa') && !b.includes('penguji eksternal'), 'popup masuk terbuka: dialog dengan form login, tanpa subjudul peran');
  ok((b.slice(b.indexOf('class="pb-mdl')).match(/<input /g) || []).length === 2 && b.includes('name="id"') && b.includes('name="pw"') && b.includes('type="password"'), 'popup masuk ringkas: hanya kolom email dan kata sandi');
  ok(T.P.lg === 2 && !ctx.viewLogin().includes('class="pb-lgw pb-pribadi"'), 'render ulang popup: tidak beranimasi masuk lagi (class still)');
  ctx.A.err = 'Email atau kata sandi salah'; T.P.bf = 1; /* bf: penanda form beranda dikirim, seperti saat submit sungguhan */
  b = ctx.viewLogin(); ok(b.includes('pb-mdl shake') && b.includes('role="alert"') && b.includes('Email atau kata sandi salah'), 'galat login tampil di dalam popup dengan animasi getar');
  ctx.A.err = ''; T.P.lg = 0; T.P.bf = 0;
  ok(css.includes('.pb-lgw') && css.includes('@keyframes pbpop') && css.includes('@keyframes pbshake') && css.includes('.pb-lgw.out') && !css.includes('.pb-pribadi .pb-lg'), 'css popup: animasi buka, tutup, getar; gaya form lama dibuang');
  ok(js.includes("data-pb=\"lgx\"") && js.includes('function bukaLg') && js.includes('function tutupLg') && /Escape'&&P\.lg/.test(js), 'popup ditutup lewat tombol X dan Esc (ketuk latar tidak menutup); posisi mengikuti area di atas keyboard'); }
const hit = (tab, v) => { Object.keys(inputs).forEach((k) => delete inputs[k]); for (const k in v) inputs[k] = { value: v[k] }; T.P.tab = tab; T.hitung(); return els['pb-out'].innerHTML; };
ok(/124,9 cc/.test(hit('cc', { b: '52,4', s: '57,9', n: '1' })), 'cc: bore 52,4 x stroke 57,9 = 124,9 cc');
ok(/10,38 : 1/.test(hit('kr', { vs: '124,8', vc: '13,3' })), 'rasio kompresi (124,8+13,3)/13,3 = 10,38 : 1');
ok(/45 km\/liter/.test(hit('bbm', { km: '180', l: '4', hg: '13000' })) && /Rp 289/.test(els['pb-out'].innerHTML), 'BBM: 45 km/liter, biaya per km');
const sv = hit('sv', { now: '15200', last: '12000' });
ok(/Lewat 200 km/.test(sv) && /Sisa 8\.800 km/.test(sv), 'servis: oli mesin lewat 200 km, busi sisa 8.800 km');
ok(hit('cc', { b: '', s: '' }).includes('Isi data'), 'input kosong: pesan awal, tanpa NaN');
ok(T.listKamus('cvt').includes('CVT') && T.listKamus('zzzz').includes('tidak ditemukan'), 'kamus: cari dan tidak ditemukan');
ok(T.bodySiap().includes('checkbox') && T.bodyGejala().includes('checkbox'), 'daftar periksa dan gejala dirender');
/* SEO: halaman statis hasil tools/bangun-seo.mjs */
const idxJ = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(idx)[1]);
ok(idxJ['@graph'].some((x) => x['@type'] === 'WebSite') && idxJ['@graph'].some((x) => x['@type'] === 'CollectionPage'), 'JSON-LD beranda: WebSite dan CollectionPage');
const smap = r('sitemap.xml'), judulSemua = [];
for (const f of ['teknologi-motor.html', 'kalkulator-motor.html', 'cek-gejala-motor.html', 'siap-berkendara.html', 'kamus-otomotif.html', 'cek-aki-motor.html', 'rasio-gir-motor.html', 'torsi-tenaga-motor.html', 'konversi-satuan-motor.html', 'tips-rawat-motor.html', 'motor-listrik-baterai.html', 'diagnosis-injeksi-ecu.html', 'cvt-motor-matik.html', 'sistem-abs-motor.html', 'diagnosis-multimeter-motor.html', 'sistem-pengisian-pengapian-motor.html', 'sistem-pendingin-motor.html']) {
  const p = r(f), t = /<title>(.*?)<\/title>/.exec(p)[1], d = /name="description" content="(.*?)"/.exec(p)[1];
  ok(p.includes('<link rel="canonical" href="https://karyono51.github.io/ruang-vokasi/' + f + '">'), f + ': canonical');
  ok((p.match(/<h1>/g) || []).length === 1, f + ': satu h1');
  const tt = t.replace(/&amp;/g, '&');
  ok(tt.length <= 60 && d.length >= 110 && d.length <= 160, f + ': judul <= 60 dan deskripsi 110 sampai 160 huruf (' + tt.length + '/' + d.length + ')');
  ok(/<meta property="og:image" content="https:\/\/karyono51\.github\.io\/ruang-vokasi\/assets\/og-ruang-vokasi\.jpg">/.test(p) && p.includes('og:image:width" content="1200"') && p.includes('og:image:height" content="630"') && p.includes('og:image:alt'), f + ': og:image 1200x630 dengan teks alternatif');
  ok(p.includes('twitter:card" content="summary_large_image"') && p.includes('twitter:image"') && p.includes('twitter:title') && p.includes('twitter:description'), f + ': kartu Twitter besar lengkap');
  ok(p.includes('hreflang="id"') && p.includes('hreflang="x-default"') && /max-snippet:-1/.test(p), f + ': hreflang dan robots max-snippet');
  { const ids = [...p.matchAll(/<h2 id="([^"]+)"/g)].map((x) => x[1]), tocs = [...p.matchAll(/<nav class="toc"[\s\S]*?<\/nav>/g)];
    ok(new Set(ids).size === ids.length && (!tocs.length || [...tocs[0][0].matchAll(/href="#([^"]+)"/g)].every((x) => ids.includes(x[1]))), f + ': id h2 unik dan tiap tautan daftar isi punya tujuan'); }
  ok(/<time datetime="2026-12-06">6 Desember 2026<\/time>/.test(p) && /Kang Nono/.test(p), f + ': penulis dan tanggal pembaruan tampil');
  { const j = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(p)[1])['@graph'], fq = j.find((x) => x['@type'] === 'FAQPage');
    ok(j.some((x) => x['@type'] === 'Person') && j.some((x) => x['@type'] === 'BreadcrumbList') && j[0].image && j[0].author, f + ': JSON-LD memuat penulis, breadcrumb, dan gambar');
    ok(!fq || fq.mainEntity.every((q) => p.includes('<h3>' + q.name.replace(/&/g, '&amp;') + '</h3>')), f + ': tiap pertanyaan FAQPage tampil di halaman'); }
  try { JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(p)[1]); ok(true, ''); } catch (x) { ok(false, f + ': JSON-LD tidak valid'); }
  ok(smap.includes('/ruang-vokasi/' + f) && sw.includes("'" + f + "'") && idx.includes(f), f + ': ada di sitemap, service worker, dan index');
  judulSemua.push(t);
}
ok(new Set(judulSemua).size === judulSemua.length, 'judul halaman unik');
ok(r('kalkulator-motor.html').includes('124,9 cc') && r('kalkulator-motor.html').includes('10,38 : 1'), 'contoh hitung di halaman kalkulator sama dengan alat');
{ const a = r('cek-aki-motor.html'), g = r('rasio-gir-motor.html'), q = r('torsi-tenaga-motor.html'), k = r('konversi-satuan-motor.html');
  ok(a.includes('13,5 sampai 15 V') && a.includes('kamus-otomotif.html#kiprok') && a.includes('#alat-aki'), 'halaman aki: batas tegangan, tautan ke kamus, tombol ke alat');
  ok(g.includes('57,9 km/jam') && g.includes('8.292 rpm') && g.includes('1,809 m') && g.includes('#alat-gear'), 'halaman gir: contoh hitung sama dengan alat');
  ok(q.includes('8,5 PS') && q.includes('6,28 kW') && q.includes('#alat-daya'), 'halaman tenaga: contoh hitung sama dengan alat');
  ok(k.includes('1,0197 kgf·m') && k.includes('206,8427') && k.includes('#alat-konv'), 'halaman konversi: angka dari tabel KV yang sama dengan alat');
  const idj = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(idx)[1])['@graph'].find((x) => x['@type'] === 'CollectionPage').mainEntity.itemListElement;
  ok(idj.length === T.PAGES.length && idj.length === 17 && idj.every((x, i) => x.position === i + 1 && x.url.endsWith(T.PAGES[i][0])), 'ItemList beranda: 17 panduan sama dengan PAGES, posisi berurutan');
  ok(!/Lewat 200|NaN|undefined/.test(a + g + q + k), 'halaman baru tanpa NaN atau undefined');
  ok((smap.match(/<loc>/g) || []).length === 22 && (smap.match(/<lastmod>2026-12-08<\/lastmod>/g) || []).length === 3 && (smap.match(/<lastmod>2026-12-06<\/lastmod>/g) || []).length === 19 && !smap.includes('404.html'), 'sitemap: 22 alamat (beranda pindah ke akar situs; Ruang TeFa, Business Center, tentang, 17 panduan, 2 sekolah); 3 halaman yang berubah bertanggal 2026-12-08, sisanya tetap; tanpa 404'); }
{ /* beranda, tentang, 404 */
  const hd = (x) => x.split('</head>')[0];
  const tI = /<title>(.*?)<\/title>/.exec(idx)[1].replace(/&amp;/g, '&'), dI = /name="description" content="(.*?)"/.exec(idx)[1];
  ok(tI.length <= 60 && dI.length >= 110 && dI.length <= 160, 'beranda: judul <= 60 dan deskripsi 110 sampai 160 huruf (' + tI.length + '/' + dI.length + ')');
  ok(hd(idx).includes('og:image" content="https://karyono51.github.io/ruang-vokasi/assets/og-ruang-vokasi.jpg"') && hd(idx).includes('summary_large_image') && hd(idx).includes('twitter:image"') && hd(idx).includes('og:image:alt') && hd(idx).includes('hreflang="x-default"'), 'beranda: gambar pratinjau besar, Twitter, hreflang');
  const gi = idxJ['@graph'], fqI = gi.find((x) => x['@type'] === 'FAQPage');
  ok(gi.some((x) => x['@type'] === 'Person') && gi.some((x) => x['@type'] === 'WebPage') && fqI && fqI.mainEntity.length === 6, 'beranda: JSON-LD memuat Person, WebPage, dan FAQPage dari FAQ');
  ok(!fs.readFileSync(root + '/public/assets/og-ruang-vokasi.jpg').slice(0, 2).equals(Buffer.from([0x89, 0x50])) && fs.statSync(root + '/public/assets/og-ruang-vokasi.jpg').size < 300000, 'gambar pratinjau JPEG, di bawah 300 KB');
  const ns = /<noscript><main[\s\S]*?<\/noscript>/.exec(idx)[0];
  ok(T.PAGES.every((x) => ns.includes('href="' + x[0] + '"')) && ns.includes('tentang.html'), 'noscript beranda menaut ke semua panduan dan tentang');
  const tg = r('tentang.html'), e404 = r('404.html');
  ok(T.PAGES.every((x) => tg.includes('href="' + x[0] + '"')) && !/Darul Fatwa|Medina|NPSN/.test(tg) && hd(tg).includes('canonical') && /"AboutPage"/.test(tg) && tg.includes('summary_large_image'), 'tentang: semua panduan tertaut, tanpa identitas sekolah, AboutPage, kartu pratinjau');
  ok(e404.includes('noindex,follow') && !e404.includes('canonical') && !/href="(?!https?:|#)[^"]*"/.test(e404.replace(/<style>[\s\S]*?<\/style>/, '')) && T.PAGES.every((x) => e404.includes('https://karyono51.github.io/ruang-vokasi/' + x[0])), '404: noindex, semua tautan absolut, memuat daftar panduan'); }
/* merek Ruang Vokasi, pintu masuk sekolah, struktur nama */
{
  const PINTU = { 'smk-medina': ['medina', 'SMKS Medina Bandung', 'icon-medina-512.png'], 'smk-darul-fatwa': ['df', 'SMKS Darul Fatwa', 'icon-df-512.png'] };
  for (const [d, [par, nama, ik]] of Object.entries(PINTU)) {
    const p = r(d + '/index.html');
    ok(/<meta name="robots" content="index,follow/.test(p) && p.includes('rel="canonical" href="https://karyono51.github.io/ruang-vokasi/' + d + '/"') && smap.includes('/' + d + '/'), d + ': bisa diindeks, ada canonical, masuk sitemap');
    ok(p.includes('og:image" content="https://karyono51.github.io/ruang-vokasi/assets/og-' + par + '.jpg"') && p.includes('og:site_name" content="' + nama + '"') && p.includes('og:image:width" content="1200"') && fs.existsSync(root + '/public/assets/og-' + par + '.jpg'), d + ': pratinjau 1200x630 hanya satu sekolah');
    ok(p.includes('"@type":"HighSchool"') && p.includes('"NPSN"') && p.includes('href="../?s=' + par + '#masuk"') && p.includes('supported by @pakar1501'), d + ': JSON-LD HighSchool, tombol masuk, kredit @pakar1501');
    const lain = par === 'medina' ? 'Darul Fatwa' : 'Medina';
    ok(!p.includes(lain) && !p.includes('Ruang Vokasi') && fs.existsSync(root + '/public/assets/' + ik), d + ': hanya satu identitas (tanpa sekolah lain dan tanpa Ruang Vokasi)');
  }
  const semuaHtml = fs.readdirSync(root).filter((f) => f.endsWith('.html') && !f.startsWith('google')).concat(Object.keys(PINTU).map((d) => d + '/index.html'));
  ok(semuaHtml.every((f) => !/Pakar1501|praktik-tbsm|KBM Praktik TBSM/.test(r(f))), 'tidak ada nama Pakar1501, KBM Praktik TBSM, atau alamat praktik-tbsm di halaman publik (handle @pakar1501 tetap boleh)');
  ok(semuaHtml.every((f) => !r(f).includes('assets/logo.jpg')) && fs.existsSync(root + '/public/assets/favicon.png') && !fs.existsSync(root + '/public/assets/logo.jpg') && !fs.existsSync(root + '/public/assets/og-pakar1501.jpg'), 'favicon baru dipakai, berkas lama (logo.jpg, og-pakar1501.jpg) sudah dibuang');
  const tg2 = r('tentang.html');
  ok(['RUANG VOKASI', 'INDONESIAN VOCATIONAL LEARNING PLATFORM', 'Belajar. Berkarya. Berkompetensi.', 'Digital Learning', 'Practical Learning', 'Assessment', 'Portfolio', 'PLATFORM PEMBELAJARAN VOKASI INDONESIA'].every((x) => tg2.includes(x)), 'tentang: kartu merek Ruang Vokasi lengkap (tagline, deskripsi, empat tag)');
  ok(tg2.includes('<dt>Nama produk</dt><dd>RUANG VOKASI</dd>') && tg2.includes('<dt>Nama sistem</dt><dd>Sistem Pembelajaran dan Asesmen Vokasi</dd>') && tg2.includes('<dt>Singkatan</dt><dd>SIPAV</dd>') && tg2.includes('<dt>Sasaran</dt><dd>SMK/MAK</dd>') && tg2.includes('<dt>Identitas sekolah</dt><dd>dapat dikonfigurasi masing-masing sekolah.</dd>'), 'tentang: struktur nama (produk, sistem, SIPAV, sasaran, identitas sekolah)');
  const mf = JSON.parse(r('manifest.json'));
  ok(mf.name === 'Ruang Vokasi' && ['manifest-df.json', 'manifest-medina.json'].every((f) => !/Ruang Vokasi/.test(r(f))), 'manifest: Ruang Vokasi polos; manifest sekolah hanya memuat nama sekolah');
}
/* alat baru: aki, gir, tenaga, konversi, pencarian */
ctx.A.err = ''; ctx.location.hash = '';
ok(T.TOOLS.length === 12 && T.TOOLS.every((x) => x.length === 4), 'dua belas alat, tiap alat punya kata kunci pencarian');
ok(['aki', 'gear', 'daya', 'konv', 'listrik', 'mil', 'rem', 'panas'].every((x) => hb.includes('data-v="' + x + '"') || ctx.viewLogin().includes('data-v="' + x + '"')), 'beranda menampilkan alat aki, gir, tenaga, konversi, kelistrikan, kode MIL, rem, pendingin');
{ const b = hb; ok(b.includes('id="pb-cari"') && b.includes('data-cari="') && b.includes('data-pb="gj"') && b.includes('id="pb-top"') && b.includes('id="rv-nav"') && b.includes('id="alat"') && b.includes('data-pb="saran"'), 'pencarian cepat, saran kata, pintasan gejala, bilah atas, dan jangkar alat tampil'); }
/* alat baru: kelistrikan, kode MIL, jarak pengereman, panas pendingin */
{ const oh = hit('ohm', { ov: '12', or: '2,4' });
  ok(/5 A/.test(oh) && /60 W/.test(oh) && /2,4 ohm/.test(oh), 'Ohm: 12 V dan 2,4 ohm = 5 A, 60 W');
  ok(/2,4 ohm/.test(hit('ohm', { ov: '12', oi: '5' })) && /12 V/.test(hit('ohm', { oi: '5', or: '2,4' })), 'Ohm: hambatan dari V dan I, tegangan dari I dan R');
  const bb = hit('beban', { w1: '35', w2: '21', w3: '5', vb: '14', ak: '3' });
  ok(/4,4 A/.test(bb) && /61 W/.test(bb) && /Kurang 1,4 A/.test(bb), 'beban lampu: 61 W pada 14 V = 4,4 A, pengisian 3 A kurang 1,4 A');
  ok(/Cukup, sisa 3,6 A/.test(hit('beban', { w1: '35', w2: '21', w3: '5', ak: '8' })), 'beban lampu: tegangan kosong dianggap 14 V, pengisian 8 A cukup');
  const pk = hit('pack', { sk: '13', pl: '8', vc: '3,6', ac: '2,6', pw: '2000' });
  ok(/973 Wh/.test(pk) && /46,8 V/.test(pk) && /20,8 Ah/.test(pk) && /42,7 A/.test(pk) && /23 menit/.test(pk) && /104 sel/.test(pk), 'pack 13S8P: 973 Wh, 46,8 V, 20,8 Ah, 42,7 A, 23 menit');
  ok(/Sensor oksigen/.test(hit('mil', { pj: '2', pd: '1' })) && /Sensor CKP/.test(hit('mil', { pj: '5', pd: '2' })) && /Sensor MAP/.test(hit('mil', { pj: '', pd: '1' })), 'MIL: 2 panjang 1 pendek = O2, 52 = CKP, 1 pendek = MAP');
  ok(/tidak ada di daftar/.test(hit('mil', { pj: '9', pd: '9' })) && /Isi kedipan/.test(hit('mil', { pj: '12', pd: '1' })) && /Isi data/.test(hit('mil', { pj: '', pd: '' })), 'MIL: kode tak dikenal, kedipan di luar 0 sampai 9, dan input kosong');
  T.P.sf = 0; const rk = hit('rem', { sp: '60', tr: '1,2' });
  ok(/39 m/.test(rk) && /20 m/.test(rk) && /18,9 m/.test(rk), 'rem: 60 km/jam aspal kering = 39 m (reaksi 20 m, rem 18,9 m)');
  T.P.sf = 1; ok(/31,5 m/.test(hit('rem', { sp: '60', tr: '1,2' })), 'rem: aspal basah jarak rem 31,5 m'); T.P.sf = 0;
  const pn = hit('panas', { fl: '8', dt: '8' });
  ok(/3,9 kW/.test(pn) && /0,14 kg/.test(pn), 'panas pendingin: 8 liter/menit, naik 8 derajat = 3,9 kW');
  ok(!/NaN|undefined/.test(oh + bb + pk + rk + pn + hit('mil', { pj: '2', pd: '1' })), 'alat baru tanpa NaN atau undefined');
  for (const [t, k] of [['listrik', 'data-k="ov"'], ['mil', 'data-k="pj"'], ['rem', 'data-pb="sf"'], ['panas', 'data-k="fl"']]) { T.P.tool = t; T.P.tab = T.tabAwal(t); ok(T.isi().includes(k), 'lembar ' + t + ' tampil'); }
  T.P.tool = '';
  const stat = (f, a) => r(f).includes('#alat-' + a);
  ok(stat('motor-listrik-baterai.html', 'listrik') && stat('diagnosis-multimeter-motor.html', 'listrik') && stat('sistem-pengisian-pengapian-motor.html', 'listrik') && stat('diagnosis-injeksi-ecu.html', 'mil') && stat('sistem-abs-motor.html', 'rem') && stat('sistem-pendingin-motor.html', 'panas'), 'halaman panduan punya tombol ke alat yang sesuai');
  ok(/#alat-\(kalk\|siap\|gejala\|kamus\|aki\|gear\|daya\|konv\|listrik\|mil\|rem\|panas\)/.test(r('js/publik.js')), 'alamat #alat- mengenali empat alat baru');
  ok(r('diagnosis-injeksi-ecu.html').includes('<td>52</td><td>Sensor CKP</td>') && r('diagnosis-injeksi-ecu.html').includes('<td>54</td>'), 'tabel kode MIL di halaman panduan dibangun dari data yang sama dengan alat'); }
const aki = hit('aki', { vo: '12,3', vn: '14,2', vst: '8,7' });
ok(/Lemah, isi ulang/.test(aki) && /Pengisian normal/.test(aki) && /Jatuh, aki lemah/.test(aki), 'aki: 12,3 V lemah, 14,2 V normal, 8,7 V saat starter jatuh');
ok(/Terlalu tinggi/.test(hit('aki', { vn: '15,6' })) && /Tidak mengisi/.test(hit('aki', { vn: '12,2' })) && /Penuh/.test(hit('aki', { vo: '12,7' })), 'aki: batas kiprok dan aki penuh');
ok(hit('aki', {}).includes('Isi data'), 'aki: kosong tidak menampilkan NaN');
const gr = hit('gear', { gd: '14', gb: '42', lb: '80', pr: '90', vg: '17', rt: '5', rpm: '8000' });
ok(/3 : 1/.test(gr) && /1,809 m/.test(gr) && /Kecepatan pada 8\.000 rpm/.test(gr) && /57,9 km\/jam/.test(gr), 'gir 14/42, ban 80/90-17, rasio transmisi 5, 8000 rpm: 3 : 1, 1,809 m, 57,9 km/jam');
ok(/8\.292 rpm/.test(gr), 'gir: putaran mesin pada 60 km/jam');
ok(/3 : 1/.test(hit('gear', { gd: '14', gb: '42' })) && !/NaN/.test(els['pb-out'].innerHTML), 'gir: tanpa data ban hanya menampilkan rasio akhir');
ok(/8,5 PS/.test(hit('tq', { tq: '10', rpm: '6000' })) && /6,28 kW/.test(els['pb-out'].innerHTML) && /8,4 HP/.test(els['pb-out'].innerHTML), 'torsi 10 Nm di 6000 rpm: 8,5 PS, 6,28 kW, 8,4 HP');
ok(/10,0 Nm/.test(hit('pw', { ps: '8,5', rpm: '6000' })) || /9,9 Nm/.test(els['pb-out'].innerHTML), 'tenaga 8,5 PS di 6000 rpm: sekitar 10 Nm');
ok(T.konvAll(0, 0, '10')[1] === '1,0197' && T.konvAll(1, 1, '30')[0] === '206,8427' && T.konvAll(2, 2, '17')[0] === '431,8', 'konversi: 10 Nm = 1,0197 kgf·m, 30 psi = 206,8427 kPa, 17 inci = 431,8 mm');
ok(T.konvAll(0, 0, 'abc').every((x) => x === ''), 'konversi: input bukan angka dikosongkan');
ok(T.tabAwal('daya') === 'tq' && T.tabAwal('aki') === 'aki' && T.tabAwal('kalk') === 'cc', 'tab awal tiap alat benar');
ok(['aki', 'gear', 'daya', 'konv'].every((x) => { T.P.tool = x; T.P.tab = T.tabAwal(x); return T.isi().length > 200; }), 'isi lembar tiap alat baru terbentuk');
ok(/kaki|pointerdown/.test(js) && js.includes('scroll') && !/localStorage/.test(js), 'geser tutup lembar dan tombol melayang ada, tanpa penyimpanan');
/* halaman statis Business Center dan robots.txt */
{ const bcs = r('business-center.html'), rb = r('robots.txt');
  ok(bcs.includes('<link rel="canonical" href="https://karyono51.github.io/ruang-vokasi/business-center.html">') && bcs.includes('BreadcrumbList') && bcs.includes('CollectionPage') && bcs.includes('href="./#business-center"') && (bcs.match(/<h1>/g) || []).length === 1 && T.PAGES.every((x) => bcs.includes('href="' + x[0] + '"')) && !/gratis|appwrite/i.test(bcs), 'business-center.html: canonical, JSON-LD, satu h1, tautan ke semua panduan dan ke versi interaktif');
  { const tf = r('tefa.html'), sm = r('sitemap.xml'), tt = /<title>([^<]*)<\/title>/.exec(tf)[1], dd = /name="description" content="([^"]*)"/.exec(tf)[1];
    ok(tf.includes('<link rel="canonical" href="https://karyono51.github.io/ruang-vokasi/tefa.html">') && tt.length <= 60 && dd.length >= 110 && dd.length <= 160 && (tf.match(/<h1>/g) || []).length === 1 && tf.includes('"@type":"FAQPage"') && tf.includes('"@type":"BreadcrumbList"') && tf.includes('href="./#tefa"') && tf.includes('href="business-center.html"') && T.TFFAQ.every((x) => tf.includes('<h3>' + x[0] + '</h3>')) && T.TFALUR.every((x) => tf.includes(x[0])), 'tefa.html: canonical, judul dan deskripsi dalam batas, satu h1, FAQPage, breadcrumb, tautan ke versi interaktif dan Business Center');
    ok(sm.includes('<loc>https://karyono51.github.io/ruang-vokasi/tefa.html</loc>') && r('index.html').includes('href="tefa.html"') && r('404.html').includes('https://karyono51.github.io/ruang-vokasi/tefa.html') && r('tentang.html').includes('href="tefa.html"') && r('kalkulator-motor.html').includes('href="tefa.html"'), 'tefa.html masuk sitemap dan ditautkan dari noscript beranda, 404, tentang, dan footer semua halaman');
    ok(bcs.includes('"position":3') && bcs.includes('href="tefa.html"') && bcs.includes('tefa.html#halaman'), 'business-center.html: breadcrumb tiga tingkat (Beranda, Ruang TeFa, Business Center) dan terhubung ke tefa.html');
    const js2 = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(tf)[1]); ok(Array.isArray(js2['@graph']) && js2['@graph'].length === 5, 'tefa.html: JSON-LD valid (CollectionPage, BreadcrumbList, FAQPage, Person, Organization)'); }
  ok(rb.includes('Sitemap: https://karyono51.github.io/ruang-vokasi/sitemap.xml') && rb.includes('Allow: /') && !/Disallow: \/\s*$/m.test(rb), 'robots.txt: mengizinkan semua dan menunjuk sitemap'); }
console.log(`publik dan SEO: ${lulus} lulus, ${gagal} gagal`); process.exit(gagal ? 1 : 0);
// tiga pilar (Belajar, Berkarya, Berkompetensi)
{ const fs = await import('node:fs'); const js = fs.readFileSync(new URL('../js/publik.js', import.meta.url), 'utf8');
  if (!/id="pilar"/.test(js) || !/data-v="pilar"/.test(js) || !/function ekosistemHtml/.test(js)) { console.log('  GAGAL tiga pilar'); process.exitCode = 1 } else console.log('  lulus tiga pilar: bagian pilar, ekosistem, tombol hero') }

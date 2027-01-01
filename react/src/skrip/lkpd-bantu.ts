/* Sumber js/lkpd-bantu.js. Skrip biasa tanpa import/export. Dibangun dengan: node skrip.mjs */
/* eslint-disable no-var, @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any */
(function(){
 var w = window as any, KUNCI = 'tbsm-daftar-guru', minta = false;

 /* 1. Hitungan prasyarat diperbarui setiap jawaban berubah. */
 function hitung(): void {
  var kartu = document.getElementById('lk2-gate');
  if (!kartu) return;
  var m = w.LKPD_MODULES.find(function(x: any){ return x.id === w.LK.module; });
  if (!m || !m.v2) return;
  var g = w.lk2Gate(m, w.lkRead());
  var ringkas = 'Terjawab ' + g.n + ' dari ' + g.total + (g.auto ? ' · nilai ' + g.nilai + ' (KKM ' + g.kkm + ')' : '');
  var kecil = kartu.querySelector('summary small');
  if (kecil) kecil.textContent = ringkas;
  kartu.querySelectorAll('p.note').forEach(function(p){
   if (/^Terjawab /.test(p.textContent || '')) p.textContent = ringkas + (g.lulus ? '. Lembar Kerja terbuka.' : '. Lembar Kerja masih terkunci.');
  });
 }
 function jadwal(e: Event): void {
  var t = e.target as Element;
  if (t && t.closest && t.closest('#lk2-gate')) setTimeout(hitung, 0);
 }
 document.addEventListener('change', jadwal);
 document.addEventListener('input', jadwal);

 /* 2. Guru/instruktur dipilih dari akun guru. Bila daftar belum ada, isian lama tetap dipakai. */
 function tersimpan(): string[] {
  try { return JSON.parse(localStorage.getItem(KUNCI + ':' + w.S.user.sekolah) || '[]'); } catch (e) { return []; }
 }
 async function ambil(): Promise<void> {
  if (minta || !w.Cloud || !w.Cloud.on || !w.Cloud.acc) return;
  minta = true;
  try {
   var ex = await new w.Appwrite.Functions(w.Cloud.acc.client).createExecution(w.CFG.FN_AKUN || 'akun-admin', JSON.stringify({ action: 'daftarGuru' }), false, '/', 'POST', { 'content-type': 'application/json' });
   var j = JSON.parse(ex.responseBody || '{}');
   if (j.ok && j.guru.length) { localStorage.setItem(KUNCI + ':' + w.S.user.sekolah, JSON.stringify(j.guru)); pasang(); }
  } catch (e) { minta = false; }
 }
 function pasang(): void {
  var isian = document.querySelector<HTMLInputElement>('input[data-lk-field="teacher"]');
  if (!isian || !w.S || !w.S.user) return;
  ambil();
  var guru = tersimpan();
  if (!guru.length) return;
  var pilih = document.createElement('select');
  pilih.setAttribute('data-lk-field', 'teacher');
  pilih.add(new Option('Pilih guru pengampu', ''));
  guru.forEach(function(n){ pilih.add(new Option(n, n)); });
  pilih.value = guru.indexOf(isian.value) > -1 ? isian.value : '';
  isian.replaceWith(pilih);
 }
 new MutationObserver(pasang).observe(document.body, { childList: true, subtree: true });

 /* Kelola LKPD: HTML lama menjadi cadangan, lalu diganti komponen React (features/lkpd/Kelola.tsx). */
 function dataDaftar(el: Element): any {
  var k = w.lkcKelasInfo(w.S.kelas);
  return { panel: el.querySelector(':scope > .lks-more'), judul: k.judul, sub: k.sub, tata: !!(w.LKS.tata || (w.LKIO && w.LKIO.imp)), item: w.lkcModules(w.S.kelas, true).map(function(m: any){
   var uj = w.lkcRecs(m, true).filter(function(x: any){ return !w.lksIsLat(x); });
   var id = w.lkElOf && w.lkElOf(m), e = id && w.lkElById(id);
   return { id: m.id, judul: m.title, unit: m.unit, waktu: w.lkmWaktuLabel ? w.lkmWaktuLabel(m) : m.duration + ' menit', isi: m.steps.length + ' langkah, ' + m.quiz.length + ' soal',
    mode: w.lkmCfg(m).mode === 'latihan' ? 'Latihan' : 'Ujian', tampil: !!w.lkmPub(m), kumpul: uj.length, koreksi: uj.filter(function(x: any){ return !w.lkHasK(x); }).length,
    ubah: !w.lkBolehUbah || w.lkBolehUbah(m), elemen: e ? w.lkElLabel(id) : '', urut: e ? e.urut : 999 };
  }) };
 }
 function dataKepala(): any {
  var m = w.lksMod(), bawaan = !!w.lkBuiltin(m.id);
    const ubah = !w.lkBolehUbah || w.lkBolehUbah(m);
    const pemilik = !bawaan && w.lkNamaPemilik ? w.lkNamaPemilik(m) : '';
  return { id: m.id, judul: m.title, tampil: !!w.lkmPub(m), ekspor: !!(w.lkioOk && w.lkioOk()), reset: ubah && bawaan && w.lkzHasCopy(m.id), hapus: !bawaan && ubah,
      ubah,
   info: [m.unit, w.lkmWaktuLabel ? w.lkmWaktuLabel(m) : m.duration + ' menit', w.lkmCfg(m).mode === 'latihan' ? 'Latihan' : 'Ujian'].join(', ') + (pemilik ? ". Pemilik: " + pemilik : "") };
 }
 function kelola(): void {
  document.querySelectorAll<HTMLElement>('[data-lks]:not([data-siap])').forEach(function(el){
   var gambar = function(){
    if (!el.isConnected || !w.LkpdReact || !w.LkpdReact.kelola) return;
    el.setAttribute('data-siap', '1');
    if (el.dataset.lks === 'daftar') w.LkpdReact.kelola(el, dataDaftar(el)); else w.LkpdReact.kepala(el, dataKepala());
   };
   if (w.LkpdReact) gambar();
   else if (w.muatMalas && w.MALAS_PETA && w.MALAS_PETA['js/lkpd-react.js']) w.muatMalas('js/lkpd-react.js').then(gambar, function(){});
  });
 }
 new MutationObserver(kelola).observe(document.body, { childList: true, subtree: true });

 /* 3. Ketuk gambar skala untuk memperbesar; gambar bisa digeser. */
 document.addEventListener('click', function(e){
  var t = e.target as Element, kotak = t && t.closest ? t.closest('.skg') : null;
  if (!kotak || kotak.closest('.skg-zoom, label, .lke, #lk-editor-form')) return;
  var svg = kotak.querySelector('svg');
  if (!svg) return;
  var lapis = document.createElement('div');
  lapis.className = 'skg-zoom';
  lapis.setAttribute('role', 'dialog');
  lapis.setAttribute('aria-label', 'Gambar skala diperbesar');
  lapis.innerHTML = '<div class="skg"></div><button type="button" class="btn">Tutup</button>';
  (lapis.firstChild as Element).appendChild(svg.cloneNode(true));
  (lapis.lastChild as HTMLElement).onclick = function(){ lapis.remove(); };
  document.body.appendChild(lapis);
  (lapis.lastChild as HTMLElement).focus();
 });
 var gaya = document.createElement('style');
 gaya.textContent = '.skg{cursor:zoom-in}.skg-zoom{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.92);display:flex;flex-direction:column;justify-content:center;gap:16px;padding:16px}'
  + '.skg-zoom .skg{overflow:auto;background:#fff;border-radius:8px;cursor:grab}.skg-zoom .skg svg{width:max(100%,900px);max-width:none;height:auto;display:block}';
 document.head.appendChild(gaya);
})();

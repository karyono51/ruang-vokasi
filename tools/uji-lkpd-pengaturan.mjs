#!/usr/bin/env node
/* Uji perbandingan E3a LKPD: react/src/features/lkpd/pengaturan.ts (logika panel Pengaturan LKPD) harus sama dengan JavaScript lama
   (js/lkpd-mode.js: penangan klik dan ubah, lkmApply, lkmSave; js/lkpd-pandu.js: lkpTerapkanPaket, lkpRingkas). Penangan lama dijalankan sungguhan
   lewat pendengar dokumen yang direkam, dengan kejadian tiruan, lalu hasilnya (LKM.d, modul yang disimpan, pesan) dibandingkan dengan fungsi TypeScript
   pada ribuan keadaan acak (benih tetap). Node 22 membaca .ts langsung.   node tools/uji-lkpd-pengaturan.mjs */
import { buatDunia, src } from './_dunia-lkpd.mjs';

const P = await import('../react/src/features/lkpd/pengaturan.ts');
const Dm = await import('../react/src/features/lkpd/daftar.ts');
let lulus = 0, gagal = 0;
const cek = (nama, kondisi, info) => { if (kondisi) lulus++; else { gagal++; if (gagal <= 12) console.log('  GAGAL ' + nama + (info !== undefined ? '  -> ' + info : '')); } };
const j = (x) => JSON.stringify(x, (k, v) => (typeof v === 'number' && !Number.isFinite(v) ? '#' + String(v) : v === undefined ? '#undef' : v));
const sama = (nama, lama, baru) => cek(nama, j(lama) === j(baru), 'lama ' + j(lama) + ' baru ' + j(baru));

const { ctx, run, G, acak, pilih, bulat, setG, listeners } = buatDunia();
run(src('lkpd.js').split('\n').filter((l) => /^function lkSerialize/.test(l)).join('\n'), 'lkSerialize-asli');
const tersimpan = [], pesan = [];
ctx.lkModuleStore = (cp) => { tersimpan.push(JSON.parse(JSON.stringify(cp))); };
ctx.toast = (m) => { pesan.push(m); };
const kirim = (tipe, target) => { for (const l of listeners.filter((x) => x.t === tipe)) { try { l.f({ target, stopPropagation() {}, preventDefault() {} }); } catch { /* pendengar lain yang tidak terkait */ } } };
const klik = (act, v) => { const b = { dataset: { act, v }, closest: () => null }; const t = { closest: (sel) => (sel === '[data-act]' ? b : sel === '[data-act^="lkp-"]' ? (act.startsWith('lkp-') ? b : null) : null) }; kirim('click', t); };
const ubah = (dataset, props = {}) => kirim('change', Object.assign({ dataset, type: 'text', value: '', checked: false }, props));
cek('pendengar klik dan ubah terekam', listeners.filter((x) => x.t === 'click').length >= 3 && listeners.filter((x) => x.t === 'change').length >= 2, listeners.length);

/* ---------- Pembangkit ---------- */
const BOOL = [true, false, undefined, 'x', 0, 1];
const acakDraf = (m) => {
  const d = {};
  const isi = (k, v) => { if (acak() < 0.9) d[k] = v; };
  isi('tampil', pilih(BOOL)); isi('mode', pilih(['latihan', 'ujian', 'ujian', 'latihan', 'x', undefined]));
  isi('maxTry', pilih([0, 1, 2, 3, '2', '3', 'x', undefined, -1, '']));
  for (const k of ['showKey', 'hideTeori', 'hideLangkah', 'hidePetunjuk', 'tahap', 'fotoUjian', 'semua']) isi(k, pilih(BOOL));
  isi('pandu', pilih([true, false, undefined, 0, 'x'])); isi('gKali', pilih([1, 2, '2', '1', undefined, 3, 0]));
  isi('buka', pilih(['', undefined, '2026-12-20T10:00', '2026-12-21T08:00', 'bukan tanggal', null])); isi('tutup', pilih(['', undefined, '2026-12-20T09:00', '2026-12-22T08:00', 'bukan tanggal', null]));
  isi('fotoWajib', pilih([[], [0], [2, 0, 1], [1, 1, 5], [9], undefined, [0, 1, 2, 3]]));
  isi('kunci', pilih([true, false, undefined, 'x', 0])); isi('pertBuka', pilih([0, 1, '2', 3, 'x', undefined, -1, '']));
  return d;
};
const acakModul = (id, kelas) => {
  const n = pilih([0, 3, 5]);
  const o = { id, title: 'LKPD ' + id, kelas, unit: 'U', status: pilih(['published', 'draft']), active: pilih([true, false, undefined]), duration: 60, steps: [1], quiz: [1], checks: [...Array(n).keys()].map((i) => ['Komponen ' + i, 'Ket ' + i]), r: { x: 1 }, d: { y: 1 }, gerbang: pilih([undefined, { a: 1 }]) };
  if (acak() < 0.6) o.mode = pilih(['latihan', 'ujian']);
  if (acak() < 0.5) o.maxTry = pilih([1, 2, '3', 0]);
  if (acak() < 0.4) { o.tahap = true; o.gKali = pilih([1, 2, '2']); }
  if (acak() < 0.4) o.fotoWajib = pilih([[0, 1], [2], [], [7]]);
  if (acak() < 0.4) o.kunci = pilih([false, true]);
  if (acak() < 0.4) o.pertBuka = pilih([0, 2, '3']);
  if (acak() < 0.3) o.buka = '2026-12-20T07:00'; if (acak() < 0.3) o.tutup = '2027-01-01T17:00';
  for (const k of ['showKey', 'hideTeori', 'hideLangkah', 'hidePetunjuk', 'fotoUjian']) if (acak() < 0.3) o[k] = pilih([true, false]);
  if (acak() < 0.3) o.pandu = false;
  return o;
};
const pasangModul = (daftar) => { ctx.__mods = JSON.parse(JSON.stringify(daftar)); run('LKPD_MODULES=__mods', 'pasang'); };
/* Salinan lewat JSON: sisi lama dicatat setelah JSON (kunci bernilai undefined hilang), jadi sisi baru diperlakukan sama. */
const klon = (x) => JSON.parse(JSON.stringify(x));

/* ---------- 1. Membuka panel: draf awal ---------- */
console.log('1. Draf awal saat panel dibuka (penangan lkm-open)');
for (let u = 0; u < 500; u++) {
  const m = acakModul('LKPD-DDO-ALT-0' + (u % 9), 'X');
  pasangModul([m]); setG('STAFF', true); setG('LKM.edit', null); setG('LKM.d', null);
  klik('lkm-open', m.id);
  const lama = G('LKM.d');
  const baru = P.pengaturanAwal(m, Dm.konfigBerlaku(m, true, null));
  sama('pengaturanAwal #' + u, lama, baru);
  cek('LKM.edit diisi #' + u, G('LKM.edit') === m.id);
}
setG('STAFF', false); setG('LKM.edit', null); setG('LKM.d', 'tetap'); klik('lkm-open', 'LKPD-DDO-ALT-00');
cek('siswa tidak bisa membuka panel (penangan lama diam)', G('LKM.edit') === null && G('LKM.d') === 'tetap');

/* ---------- 2. Paket cepat, mode, foto, jadwal, isian ---------- */
console.log('2. Paket, mode, foto wajib, kosongkan jadwal, isian formulir');
let n2 = 0;
for (let u = 0; u < 1200; u++) {
  const m = acakModul('LKPD-DDO-ALT-01', 'X'); pasangModul([m]); setG('STAFF', true); setG('LKM.edit', m.id);
  const d = acakDraf(m), jenis = pilih(['latihan', 'ujian']);
  setG('LKM.d', klon(d)); klik('lkp-paket', jenis); sama('paket ' + jenis + ' #' + u, G('LKM.d'), P.terapkanPaket(klon(d), jenis));
  const dm = pilih(['latihan', 'ujian']); setG('LKM.d', klon(d)); klik('lkm-mode', dm); sama('mode #' + u, G('LKM.d'), P.pilihMode(klon(d), dm));
  setG('LKM.d', klon(d)); klik('lkm-foto-all'); sama('foto semua #' + u, G('LKM.d'), P.fotoWajibSemua(klon(d), m.checks));
  setG('LKM.d', klon(d)); klik('lkm-foto-none'); sama('foto kosong #' + u, G('LKM.d'), P.fotoWajibKosong(klon(d)));
  setG('LKM.d', klon(d)); klik('lkm-clear'); sama('kosongkan jadwal #' + u, G('LKM.d'), P.kosongkanJadwal(klon(d)));
  const i = bulat(6), cen = acak() < 0.5;
  setG('LKM.d', klon(d)); ubah({ lkmFoto: String(i) }, { checked: cen, type: 'checkbox' }); sama('foto wajib ' + i + ' ' + cen + ' #' + u, G('LKM.d'), P.ubahFotoWajib(klon(d), i, cen));
  const nama = pilih(['maxTry', 'showKey', 'gKali', 'buka', 'tutup', 'kunci', 'pertBuka', 'semua', 'tahap', 'hideTeori']);
  const cb = pilih([true, false]), isi = pilih(['2', '1', '', '2026-12-20T10:00', 'abc']);
  setG('LKM.d', klon(d)); ubah({ lkm: nama }, { type: 'checkbox', checked: cb, value: 'on' }); sama('isian kotak centang ' + nama + ' #' + u, G('LKM.d'), P.ubahIsian(klon(d), nama, cb));
  setG('LKM.d', klon(d)); ubah({ lkm: nama }, { type: 'text', value: isi, checked: false }); sama('isian teks ' + nama + ' #' + u, G('LKM.d'), P.ubahIsian(klon(d), nama, isi));
  n2 += 8;
}
setG('LKM.d', null); klik('lkm-mode', 'ujian'); ubah({ lkm: 'maxTry' }, { value: '2' });
cek('tanpa draf: penangan lama tidak melakukan apa-apa', G('LKM.d') === null);

/* ---------- 3. Ringkasan untuk siswa ---------- */
console.log('3. Ringkasan efek untuk siswa (lkpRingkas)');
for (let u = 0; u < 1500; u++) {
  const m = acakModul('LKPD-DDO-ALT-02', 'X'); pasangModul([m]); const d = acakDraf(m);
  ctx.__m = G('LKPD_MODULES[0]'); ctx.__d = d;
  const lama = G('lkpRingkas(__m,__d)'), baru = '<ul>' + P.ringkasanSiswa(m, d).map((x) => '<li>' + x + '</li>').join('') + '</ul>';
  cek('ringkasan sama #' + u, lama === baru, lama.slice(0, 200) + ' | ' + baru.slice(0, 200));
}

/* ---------- 4. Menyimpan: lkmApply dan lkmSave ---------- */
console.log('4. Menyimpan (lkmApply dan lkmSave)');
for (let u = 0; u < 1500; u++) {
  const m = acakModul('LKPD-DDO-ALT-03', 'X'); pasangModul([m]); const d = acakDraf(m), penuh = acak() < 0.5;
  ctx.__m = G('LKPD_MODULES[0]'); ctx.__d = klon(d); tersimpan.length = 0;
  run('lkmApply(__m,__d,' + penuh + ')', 'lkmApply');
  sama('terapkanPengaturan penuh=' + penuh + ' #' + u, tersimpan[0], klon(P.terapkanPengaturan(klon(m), klon(d), penuh)));
}
let simpanOk = 0, simpanTolak = 0, banyak = 0;
for (let u = 0; u < 800; u++) {
  const kelas = 'X', jml = 1 + bulat(4);
  const daftar = [...Array(jml).keys()].map((i) => acakModul('LKPD-DDO-ALT-0' + (i + 1), i === 3 ? 'XI' : kelas));
  const idDiedit = pilih(daftar.filter((x) => x.kelas === kelas).map((x) => x.id).concat(daftar[0].id));
  pasangModul(daftar); setG('STAFF', true); setG('S.kelas', kelas); setG('S.user', { id: 'g1', username: 'guru' });
  const d = acakDraf(); if (acak() < 0.3) { d.buka = '2026-12-20T08:00'; d.tutup = pilih(['2026-12-20T08:00', '2026-12-20T07:00', '2026-12-21T08:00']); }
  setG('LKM.edit', idDiedit); setG('LKM.d', klon(d)); tersimpan.length = 0; pesan.length = 0;
  const asli = klon(G('LKPD_MODULES'));
  run('lkmSave()', 'lkmSave');
  const salah = P.kesalahanJadwal(d);
  if (salah) {
    simpanTolak++;
    cek('jadwal salah: pesan sama, tidak ada yang disimpan #' + u, pesan.length === 1 && pesan[0] === salah && tersimpan.length === 0 && G('LKM.d') !== null, j({ pesan, n: tersimpan.length }));
    continue;
  }
  simpanOk++;
  const kelasIni = asli.filter((x) => x.kelas === kelas);
  const rencana = P.rencanaSimpan(idDiedit, kelasIni, d.semua);
  const baru = rencana.map((r) => klon(P.terapkanPengaturan(asli.find((x) => x.id === r.id), klon(d), r.penuh)));
  sama('lkmSave: modul yang disimpan #' + u, tersimpan, baru);
  sama('lkmSave: pesan #' + u, pesan, [P.pesanSimpan(rencana.length)]);
  cek('lkmSave menutup panel #' + u, G('LKM.edit') === null && G('LKM.d') === null);
  if (rencana.length > 1) banyak++;
}
console.log('   simpan: ' + simpanOk + ' berhasil (' + banyak + ' diterapkan ke banyak LKPD), ' + simpanTolak + ' ditolak karena jadwal');
cek('liputan: simpan berhasil, simpan ke banyak, jadwal ditolak', simpanOk > 100 && banyak > 20 && simpanTolak > 20);
for (const [b, t] of [['', ''], ['2026-12-20T10:00', ''], ['', '2026-12-20T10:00'], ['2026-12-20T10:00', '2026-12-20T10:00'], ['2026-12-20T10:00', '2026-12-20T10:01'], ['2026-12-21T10:00', '2026-12-20T10:00'], ['bad', '2026-12-20T10:00'], ['2026-12-20T10:00', 'bad']]) {
  const m = acakModul('LKPD-DDO-ALT-01', 'X'); pasangModul([m]); setG('STAFF', true); setG('S.kelas', 'X'); setG('LKM.edit', m.id); setG('LKM.d', Object.assign(acakDraf(), { buka: b, tutup: t })); pesan.length = 0; tersimpan.length = 0;
  run('lkmSave()', 'lkmSave');
  const salah = P.kesalahanJadwal({ buka: b, tutup: t });
  cek('batas jadwal [' + b + ' .. ' + t + ']', (salah !== '') === (tersimpan.length === 0) && (salah === '' || pesan[0] === salah), j({ salah, pesan }));
}
console.log(gagal ? '\nGAGAL: ' + gagal + ' dari ' + (lulus + gagal) : '\nSemua lolos: ' + lulus + ' dari ' + lulus);
process.exit(gagal ? 1 : 0);

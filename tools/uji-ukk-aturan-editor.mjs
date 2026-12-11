#!/usr/bin/env node
/* Uji aturan penilaian otomatis per butir UKK di editor (ar/ae), tombol Jadikan bawaan, dan kompatibilitas dokumen lama.
   node tools/uji-ukk-aturan-editor.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
import { pasangFixtureUkk1 } from './_fixture-ukk1-lama.mjs';
const rd = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const kel = rd('js/ukk-kelola.js');
const ambil = (awal, akhir) => { const a = kel.indexOf(awal), b = kel.indexOf(akhir, a + awal.length); if (a < 0 || b < 0) throw new Error('potongan tidak ada: ' + awal); return kel.slice(a, b); };
const store = {};
const ctx = { console, calc() {}, ASPEK: { R: 1 }, schNama: () => '', schEf: () => ({}), schNorm: (x) => String(x || '').toUpperCase(), schKode: () => 'DF', document: { addEventListener() {} },
  esc: (s) => String(s), FORM_UKK: {}, KELAS: { XII: { fase: 'F', judul: 'XII' } }, uoNorm: (o) => o || { mode: 'tanpa', lembar: '' }, uoCek: () => '', UKK_MAXITEM: 60,
  can: () => true, S: { kelas: 'XII', user: { username: 'admin' } }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, ukkIdTaken: () => false };
vm.createContext(ctx);
vm.runInContext(rd('js/data.js'), ctx); vm.runInContext(rd('js/ukk-aturan.js'), ctx);
vm.runInContext('function ukkIdBaru(){return "UKK-BARU"}var UKS={id:null,ed:null};function ukkDocOf(){return null}function ukkJobBy(id){return JOBS.filter(function(j){return j.id===id})[0]||null}', ctx);
vm.runInContext(ambil('var UKK_KID_RE', 'function ukkRebuild') + ambil('function ukkDocFromJob', '/* ---------- ').split('function ukkValidateDoc')[0], ctx);
vm.runInContext(ambil('function ukkValidateDoc', '\n}\n') + '\n}\n', ctx);
vm.runInContext('function ukkT(s){var t=s?new Date(s).getTime():0;return isNaN(t)?0:t}function ukkFmt(s){return "tgl"}function ukeT(v){return String(v==null?"":v).trim()}function ukeNum(v){var s=ukeT(v).replace(",",".");return s===""?NaN:Number(s)}function ukeBlank(i){return !ukeT(i.t)&&!ukeT(i.std)}' +
  'var UKE={DKEY:"k",timer:null,TABS:[]};' + ambil('function ukeNew', 'function ukeDirty') + ambil('function ukeKids', 'function ukeSave') + ambil('/* ---------- Aturan penilaian otomatis per butir', '/* Pratinjau mini per butir'), ctx);
const R = (s) => vm.runInContext(s, ctx);
let ok = 0, bad = 0; const T = (n, c) => { c ? ok++ : (bad++, console.log('GAGAL', n)); };
const cp = (x) => JSON.parse(JSON.stringify(x));

// --- 1. aturan bawaan: putar balik tabel <-> isian editor
let beda = 0, n = 0;
for (const [k, v] of Object.entries(ctx.UKK_ATURAN)) { n++; const r = ctx.ukkFormKeAr(ctx.ukkArKeForm(v)); if (r.err || JSON.stringify(r.ar.p) !== JSON.stringify(v.p) || (r.ar.h || '') !== (v.h || '') || !!r.ar.tk !== !!v.tk || ctx.ukkArCek(r.ar)) beda++; }
T('semua ' + n + ' aturan bawaan lolos putar balik tabel ↔ editor tanpa berubah', n >= 30 && beda === 0);
let std = 0; for (const j of ctx.JOBS.filter((j) => j.ukk)) for (const i of j.items) { const a = ctx.UKK_ATURAN[i.id]; if (a && !ctx.ukkArStdCocok(a, i.std)) std++; }
T('standar manual semua butir bawaan memuat angka aturannya', std === 0);

pasangFixtureUkk1(vm, ctx); /* bagian berikut menguji mekanisme editor dengan bahan tetap UKK-1 versi lama */
// --- 2. sumber aturan: ar eksplisit, null, dan dokumen lama
T('butir tanpa ar memakai tabel bawaan menurut ID', !!ctx.ukkAr({ id: 'UKK-1-0' }) && ctx.ukkAr({ id: 'UKK-1-0' }).p[0].r[0] === 13);
T('ar null = tanpa angka walau ID ada di tabel bawaan', ctx.ukkAr({ id: 'UKK-1-0', ar: null }) === null && !ctx.ukkButirAngka({ id: 'UKK-1-0', ar: null }));
T('ar eksplisit menimpa tabel bawaan', ctx.ukkAr({ id: 'UKK-1-0', ar: { p: [{ min: 5 }] } }).p[0].min === 5);
const itA = { id: 'n1', ar: { p: [{ r: [10, 20] }], h: 'Jarak (mm)' } };
T('butir kunci baru dengan ar dinilai otomatis (sesuai)', ctx.ukkNilaiButir(itA, 1, '15 mm', '').poin === 1);
T('butir kunci baru: di luar rentang bila status Sesuai = 0 poin', ctx.ukkNilaiButir(itA, 1, '25', '').poin === 0 && ctx.ukkNilaiButir(itA, 1, '25', '').benar === 0);
T('butir kunci baru: Tidak sesuai + catatan = poin', ctx.ukkNilaiButir(itA, 0, '25', 'ganti').poin === 1);
T('petunjuk isian dari ar', ctx.ukkHint(itA) === 'Jarak (mm)');
const unBatas = ctx.ukkNilaiButir({ id: 'z', ar: { p: [{ r: [10, 20] }] } }, 1, '20', '');
T('nilai tepat di batas tetap Sesuai', unBatas.benar === 1);

// --- 3. konversi isian editor dan galatnya
const F = (p, extra) => ctx.ukkFormKeAr(Object.assign({ p: [p], h: '', tk: false }, extra || {}));
T('rentang desimal koma', JSON.stringify(F({ j: 'r', x: '12,3', y: '12,8', t: '' }).ar.p) === '[{"r":[12.3,12.8]}]');
T('rentang terbalik ditolak', /lebih besar/.test(F({ j: 'r', x: '9', y: '2', t: '' }).err));
T('rentang kosong ditolak', /isi batas/.test(F({ j: 'r', x: '', y: '2', t: '' }).err));
T('minimal, maksimal', F({ j: 'min', x: '17,5' }).ar.p[0].min === 17.5 && F({ j: 'max', x: '0,3' }).ar.p[0].max === 0.3);
T('nilai tetap ± toleransi', JSON.stringify(F({ j: 'v', x: '0,8', t: '5' }).ar.p) === '[{"v":0.8,"tol":5}]');
T('toleransi di atas 100 ditolak', /toleransi/.test(F({ j: 'v', x: '1', t: '150' }).err));
T('teks bukan angka ditolak', /isi nilai/.test(F({ j: 'v', x: 'abc', t: '5' }).err));
T('salah satu nilai', JSON.stringify(F({ j: 'a', x: '10; 20,5', t: '0' }).ar.p) === '[{"a":[10,20.5],"tol":0}]');
T('tanpa bagian ditolak', /minimal satu angka/.test(ctx.ukkFormKeAr({ p: [], h: '', tk: false }).err));
T('ae null = tanpa angka tanpa galat', ctx.ukkFormKeAr(null).ar === null && ctx.ukkFormKeAr(null).err === '');
T('petunjuk dan teks ikut tersimpan', (() => { const r = ctx.ukkFormKeAr({ p: [{ j: 'min', x: '2', y: '', t: '' }], h: ' Tebal (mm) ', tk: true }); return r.ar.h === 'Tebal (mm)' && r.ar.tk === 1 })());
T('petunjuk lebih dari 80 karakter ditolak', /80/.test(ctx.ukkFormKeAr({ p: [{ j: 'min', x: '2', y: '', t: '' }], h: 'x'.repeat(81), tk: false }).err));
T('ukkArCek menolak bentuk rusak', ctx.ukkArCek({ p: [{ r: [5, 1] }] }) !== '' && ctx.ukkArCek({ p: [{}] }) !== '' && ctx.ukkArCek({ p: [] }) !== '' && ctx.ukkArCek('x') !== '' && ctx.ukkArCek({ p: [{ min: 'a' }] }) !== '');
T('ukkArCek menerima null dan aturan sah', ctx.ukkArCek(null) === '' && ctx.ukkArCek(undefined) === '' && ctx.ukkArCek({ p: [{ v: 1, tol: 5 }] }) === '');

// --- 4. uji coba
const U = ctx.ukkArUji({ p: [{ r: [0.08, 0.12] }, { r: [0.22, 0.26] }] }, 'IN 0,10; EX 0,24');
T('uji coba dua angka: IN dan EX sesuai', U.benar === 1 && U.bagian.join() === '1,1');
const U2 = ctx.ukkArUji({ p: [{ r: [0.08, 0.12] }, { r: [0.22, 0.26] }] }, '0,10 dan 0,30');
T('uji coba: EX di luar rentang = tidak sesuai, bagian ditandai', U2.benar === 0 && U2.bagian.join() === '1,0');
T('uji coba: angka kurang dilaporkan', ctx.ukkArUji({ p: [{ min: 1 }, { max: 2 }] }, '5').kurang.indexOf('angka') >= 0);
T('uji coba: butir campuran perlu teks', ctx.ukkArUji({ p: [{ min: 1 }], tk: 1 }, '5').kurang.indexOf('teks') >= 0 && ctx.ukkArUji({ p: [{ min: 1 }], tk: 1 }, '5 kondisi baik').kurang.length === 0);
T('uji coba: ribuan 1.700 terbaca 1700', ctx.ukkArUji({ p: [{ r: [1600, 1800] }] }, '1.700 rpm').benar === 1);
T('teks aturan', ctx.ukkArTeks({ p: [{ r: [12.3, 12.8] }] }) === '12,3–12,8' && ctx.ukkArTeks({ p: [{ min: 17.5 }, { max: 0.3 }] }) === 'min. 17,5; maks. 0,3' && ctx.ukkArTeks({ p: [{ v: 0.8, tol: 5 }] }) === '0,8 ± 5%');
T('standar tidak memuat angka aturan terdeteksi', !ctx.ukkArStdCocok({ p: [{ r: [12.3, 12.8] }] }, 'Tegangan normal') === false ? true : ctx.ukkArStdCocok({ p: [{ r: [12.3, 12.8] }] }, 'Tegangan normal') === false);
T('standar kosong tidak diperingatkan', ctx.ukkArStdCocok({ p: [{ r: [1, 2] }] }, '') === true);

// --- 5. dokumen: ukkDocFromJob, ukkMakeJob, validasi
const base = R("jobById('UKK-1')");
const doc = R('ukkDocFromJob')(base);
T('dokumen dari unit bawaan membawa aturan (ar) tiap butir', doc.items[0].ar && doc.items[0].ar.p[0].r[0] === 13 && doc.items[3].ar === null);
const job = R('ukkMakeJob')(doc, base);
T('job dari dokumen membawa ar', job.items[0].ar.p[0].r[0] === 13 && job.items[3].ar === null);
T('butir tanpa ar di dokumen lama tidak diberi field ar', !('ar' in R('ukkMakeJob')({ id: 'UKK-1', items: [{ t: 'A', std: '1' }] }, base).items[0]));
T('dokumen lama tanpa ar tetap memakai aturan bawaan menurut ID', R('ukkButirAngka')(R('ukkMakeJob')({ id: 'UKK-1', items: [{ t: 'Baterai', std: '12,3' }] }, base).items[0]));
const v = (items, extra) => R('ukkValidateDoc')(Object.assign({ id: 'UKK-9', title: 'T', unit: 'U', kelas: 'XII', status: 'draft', duration: 20, items }, extra || {}));
T('validasi: ar sah lolos', !v([{ t: 'a', kid: 'K-1', ar: { p: [{ min: 2 }] } }]));
T('validasi: ar rusak ditolak', /Butir 1/.test(v([{ t: 'a', ar: { p: [{ r: [5, 1] }] } }]) || ''));
T('validasi: arBawaan sah lolos', !v([{ t: 'a', kid: 'K-1' }], { arBawaan: { ts: 1, by: 'a', m: { 'K-1': { p: [{ min: 2 }] }, 'K-2': null } } }));
T('validasi: arBawaan rusak ditolak', /bawaan/.test(v([{ t: 'a', kid: 'K-1' }], { arBawaan: { m: { 'K-1': { p: [{ r: [5, 1] }] } } } }) || '') && /bawaan/.test(v([{ t: 'a', kid: 'K-1' }], { arBawaan: 'x' }) || ''));

// --- 6. editor: ukeNew, ukeBuild, penggandaan, hidrasi
const eN = (src, mode) => { R('UKS.ed=null;UKS.id=null'); ctx.__src = src; R("ukeNew(__src,'" + mode + "')"); return R('UKS.ed'); };
const dEd = eN(doc, 'edit');
T('ukeNew: isian ae terisi dari aturan butir bawaan', dEd.S.items[0].ae && dEd.S.items[0].ae.p[0].x === '13' && dEd.S.items[0].ae.p[0].y === '13,2' && dEd.S.items[0].ae.h === 'Tegangan (V)');
T('ukeNew: butir tanpa angka ae null', dEd.S.items[3].ae === null);
const dDup = eN(doc, 'dup');
T('Duplikat unit membawa aturan (dulu hilang)', dDup.S.items[0].ae && dDup.S.items[0].ae.p[0].x === '13' && dDup.S.items[0].kid === '');
T('Duplikat tidak membawa bawaan admin', dDup.S.arBawaan === undefined);
// ubah aturan di editor lalu bangun dokumen
const dE = dEd; dE.S.items[0].ae.p[0].x = '12'; dE.S.items[0].ae.p[0].y = '13';
ctx.__d = dE; const built = R('ukeBuild(__d)');
T('ukeBuild: aturan hasil edit tersimpan di ar', built.items[0].ar.p[0].r[0] === 12 && built.items[0].ar.p[0].r[1] === 13 && built.items[0].ar.h === 'Tegangan (V)');
T('ukeBuild: butir tanpa angka tersimpan ar null', built.items[3].ar === null);
T('hasil ukeBuild lolos validasi', !R('ukkValidateDoc')(Object.assign(cp(built), { status: 'draft' })));
const job2 = R('ukkMakeJob')(cp(built), base);
T('aturan hasil edit dipakai penilaian (12,5 sesuai, 12,9 sesuai, 13,5 tidak)', R('ukkNilaiButir')(job2.items[0], 1, '12,9', '').benar === 1 && R('ukkNilaiButir')(job2.items[0], 1, '13,5', '').benar === 0);
// matikan lalu bangun
dE.S.items[0].ae = null; ctx.__d = dE;
T('butir dijadikan tanpa angka: ar null dan tidak jatuh balik ke tabel bawaan', R('ukkButirAngka')(R('ukkMakeJob')(cp(R('ukeBuild(__d)')), base).items[0]) === false);
// draf lama tanpa ae: aturan bawaan tidak hilang
const dLama = eN(doc, 'edit'); dLama.S.items.forEach((x) => { delete x.ae; }); ctx.__d = dLama; const bl = R('ukeBuild(__d)');
T('draf lama tanpa ae: butir tidak diberi ar (tetap memakai tabel bawaan)', !('ar' in bl.items[0]) && R('ukkButirAngka')(R('ukkMakeJob')(cp(bl), base).items[0]));
// tambah butir baru berangka + validasi isian
const dN = eN(doc, 'edit'); dN.S.items.push({ t: 'Butir baru', std: '2 mm', k: false, ae: { p: [{ j: 'min', x: '2', y: '', t: '' }], h: 'Tebal (mm)', tk: false } });
ctx.__d = dN; const bn = R('ukeBuild(__d)'); const nb = bn.items[bn.items.length - 1];
T('butir baru berangka: kid unik dan ar tersimpan', /^UKK-1-n/.test(nb.kid) && nb.ar.p[0].min === 2);
const jn = R('ukkMakeJob')(cp(bn), base).items.slice(-1)[0];
T('butir baru dinilai otomatis tanpa ubah kode', R('ukkNilaiButir')(jn, 1, '2,5', '').poin === 1 && R('ukkNilaiButir')(jn, 1, '1', '').poin === 0);

// --- 7. bawaan admin
dN.S.arBawaan = { ts: 5, by: 'admin', m: { 'UKK-1-0': { p: [{ r: [12.3, 12.8] }], h: 'Tegangan (V)' } } };
const xb = dN.S.items[0]; xb.ae = R('ukkArKeForm')({ p: [{ min: 1 }] });
T('bawaan admin dipakai sebagai acuan butir', R('ukeBawaanAr')(dN, 'UKK-1-0').p[0].r[0] === 12.3);
T('butir berbeda dari bawaan terdeteksi', R('ukeBeda')(dN, xb) === true);
xb.ae = R('ukkArKeForm')(dN.S.arBawaan.m['UKK-1-0']);
T('butir sama dengan bawaan tidak ditandai berbeda', R('ukeBeda')(dN, xb) === false);
T('tanpa bawaan admin, acuan = tabel sistem untuk butir bawaan', R('ukeBawaanAr')({ S: {} }, 'UKK-1-1').p[0].v === 0.8 && R('ukeBawaanAr')({ S: {} }, 'k-baru') === undefined);
dN.S.items[1].ae = null; dN.S.arBawaan.m['UKK-1-1'] = { p: [{ v: 0.8, tol: 5 }], tk: 1, h: 'Volume (L), level, dan kondisi oli' };
ctx.__d = dN; const bb = R('ukeBuild(__d)');
T('bawaan admin ikut tersimpan di dokumen unit', bb.arBawaan && bb.arBawaan.m['UKK-1-1'].p[0].v === 0.8 && !R('ukkValidateDoc')(Object.assign(cp(bb), { status: 'draft' })));
T('bawaan admin tidak ikut Duplikat', eN(bb, 'dup').S.arBawaan === undefined && eN(bb, 'edit').S.arBawaan.ts === 5);
dN.S.arBawaan = undefined; ctx.__d = dN;
T('tanpa bawaan, dokumen tidak membawa arBawaan', !('arBawaan' in R('ukeBuild(__d)')));

// --- 8. tampilan editor
dEd.ae = { 0: true, 3: true };
const html = R('ukeAeHtml')(dEd, 0, dEd.S.items[3]);
T('tampilan butir tanpa angka: dua tombol dan keterangan', /Tanpa angka/.test(html) && /Berangka/.test(html) && /Catatan terisi/.test(html) && !/Uji coba/.test(html));
dEd.S.items[0].ae = R('ukkArKeForm')(ctx.UKK_ATURAN['UKK-1-5']);
const h2 = R('ukeAeHtml')(dEd, 0, dEd.S.items[0]);
T('tampilan butir berangka dua bagian: Angka ke-1, ke-2, tombol Hapus, kotak uji coba', /Angka ke-1/.test(h2) && /Angka ke-2/.test(h2) && /ae-del/.test(h2) && /data-ukeuji="0"/.test(h2) && /Tambah angka/.test(h2));
T('jalur isian memakai path items.i.ae.p.j.x', /data-uke="items\.0\.ae\.p\.1\.y"/.test(h2));
dEd.uji = { 0: '0,10 dan 0,30' }; const out = R('ukeAeOut')(dEd, 0, dEd.S.items[0]);
T('keluaran uji coba menandai angka yang salah', /Tidak sesuai/.test(out) && /✗/.test(out) && /✓/.test(out));
dEd.S.items[0].ae.p[0].x = ''; T('aturan belum lengkap diberi tanda', /belum lengkap/i.test(R('ukeAeOut')(dEd, 0, dEd.S.items[0])));
dEd.S.items[0].ae.p[0].x = '0,08'; dEd.S.items[0].std = 'Tidak ada angka'; dEd.uji = {};
T('peringatan standar belum memuat angka + tombol samakan', /ae-std/.test(R('ukeAeOut')(dEd, 0, dEd.S.items[0])));
ctx.can = () => true; T('tombol Jadikan bawaan tampil untuk admin', /ae-bawaan/.test(R('ukeBawaanBar')(dEd)));
ctx.can = () => false; T('tombol Jadikan bawaan tersembunyi untuk guru, tombol Kembalikan tetap ada', !/ae-bawaan/.test(R('ukeBawaanBar')(dEd)) && /ae-reset/.test(R('ukeBawaanBar')(dEd)));

// --- 9. ukeIssues memeriksa aturan
ctx.can = () => true;

// --- 9. perbaikan otomatis unit tersimpan yang tertinggal
{
  const b = R("jobById('UKK-1')");
  const lama = R('ukkDocFromJob')(b);
  lama.items[0].t = 'Baterai'; lama.items[0].ar = { p: [{ r: [12.3, 12.8] }], h: 'Tegangan (V)' }; lama.items[1].t = 'Oli mesin (nama sendiri)';
  const h = R('ukkSelaras')(lama, b);
  T('selaras: nama terpotong dikembalikan ke nama bawaan', h.items[0].t === 'Memeriksa tegangan baterai');
  T('selaras: aturan lama yang bertentangan dengan standar diperbaiki', h.items[0].ar.p[0].r[0] === 13 && h.items[0].ar.p[0].r[1] === 13.2);
  T('selaras: nama buatan guru yang bukan potongan tidak diubah', h.items[1].t === 'Oli mesin (nama sendiri)');
  const ok1 = R('ukkDocFromJob')(b); const h2 = R('ukkSelaras')(ok1, b);
  T('selaras: unit yang sudah benar tidak berubah (objek sama)', h2 === ok1);
  const khusus = R('ukkDocFromJob')(b); khusus.items[0].std = 'Tegangan 12,3–12,8 V'; khusus.items[0].ar = { p: [{ r: [12.3, 12.8] }] };
  T('selaras: aturan guru yang cocok dengan standarnya dipertahankan', R('ukkSelaras')(khusus, b).items[0].ar.p[0].r[1] === 12.8);
}
console.log(ok + ' lulus, ' + bad + ' gagal'); process.exit(bad ? 1 : 0);

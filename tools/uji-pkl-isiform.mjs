/* Pembanding tahap 6 bagian 5 (isian formulir, ketikan, pilihan, foto jurnal, draf) lawan salinan beku JS lama. */
import { pklSemua } from './_ts-pkl.mjs';
import { layar } from './_layar.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const inti = baca('../js/pkl-inti.js'), lama = baca('./_pkl-isiform-lama.js'), src = pklSemua();
const potong = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert(i >= 0 && j > i, a); return src.slice(i, j); };
const fungsi = (n) => layar().match(new RegExp('^function ' + n + '\\([\\s\\S]*?^}', 'm'))[0] + '\n';
const baru = fungsi('pkKolom') + fungsi('pkNilaiTeks')
  + potong('function pkDrafData(){', 'function pkDrafKartu(){')
  + potong('function pkDrafLanjut(){', 'function pkAbsenBuka(){') + potong("document.addEventListener('input'", "document.addEventListener('toggle'")
  + potong("document.addEventListener('change'", '/* ---- Menu, tab');
/* skrip dikompilasi sekali per versi, bukan di tiap kasus, agar tidak lewat batas waktu di CI */
const cache = new Map();
const skrip = (kode) => cache.get(kode) || cache.set(kode, new vm.Script(inti + kode)).get(kode);
let biji = 5;
const acak = (L) => L[(biji = (biji * 48271) % 2147483647) % L.length];
function jalan(kode, k) {
  const log = [], dengar = {}, na = { innerHTML: '' }, ket = { textContent: '-', hidden: false };
  const f = k.f && { ...k.f }, PK = { mode: k.mode, fk: k.fk, f, flt: {}, msg: '', fno: k.fno, ft: '' };
  const c = vm.createContext({
    PK, S: { user: k.user }, ICO: { camera: 'c' }, PK_DRAFNAMA: { tugas: 'Penempatan' },
    document: { addEventListener: (n, h) => { dengar[n] = h; }, getElementById: () => na },
    PklInti: undefined, svg: (i, n) => '<i' + i + n + '>', esc: (s) => 'e:' + s,
    pkFotoWajib: () => k.wajib, pkFotoSrc: (a) => (k.src ? 'src:' + a.id + a.foto : ''), pkNilaiAkhir: () => k.nilai, pkPredikat: (v) => 'P' + v,
    pkById: () => k.tp, pkList: () => k.tugas, pkNorm: (L) => L, pkFlat: (L) => L, pkO: (v, l) => ({ v, l }),
    pkLokTempel: (v) => (v === 'koord' ? [1, 2] : null), pkLokIsi: (...a) => log.push(['lok', ...a]), pkDrafTunda: () => log.push(['tunda']), render: () => log.push(['gambar']),
    pkDrafBaca: () => k.draf, pkFormBuka: (a, b) => { log.push(['buka', a, b]); PK.f = { lama: 1 }; },
    pkSuratUnggah: () => log.push(['surat']), pkSetSimpan: (p) => log.push(['set', p]), pkCompress: (b, cb) => cb(k.hasil), pklFotoTerima: () => log.push(['terima']),
    toast: (m) => log.push(['toast', m]), isLihat: () => false, pkCekToggle: (...a) => log.push(['cek', ...a]),
  });
  skrip(kode).runInContext(c);
  const atribut = k.atribut ? { 'data-ket': k.atribut } : {};
  const t = { dataset: { ...k.dataset }, value: k.value, tagName: k.tag, files: ['berkas'], selectedIndex: 0,
    options: [{ getAttribute: (n) => atribut[n] }], parentNode: { querySelector: () => ket } };
  let hasil = null;
  try {
    if (k.aksi === 'kolom') hasil = c.pkKolom({ t: 'foto', k: 'foto', l: 'Foto kegiatan' }, k.val, f);
    else if (k.aksi === 'nilai') hasil = c.pkNilaiTeks({});
    else if (k.aksi === 'draf') hasil = [c.pkDrafData(), c.pkDrafLanjut()];
    else dengar[k.aksi]({ target: t });
  } catch (e) { hasil = 'galat ' + e.name; }
  return JSON.stringify([hasil, log, PK, na, ket]);
}
const jalur = new Set();
for (let i = 0; i < 20000; i++) {
  const kunci = acak(['tempatId', 'lat', 'tp1', 'uraian', '']);
  const k = { aksi: acak(['input', 'input', 'change', 'change', 'change', 'kolom', 'nilai', 'draf']), mode: acak(['form', 'list', 'absen']), fk: acak(['tugas', 'kunjungan', 'tempat', 'nilai', 'jurnal']),
    f: acak([null, {}, { instruktur: 'a', guruId: 'g' }, { id: 'j1' }]), user: acak([null, { id: 'u' }]), fno: acak([undefined, 2]),
    dataset: acak([{ pkl: kunci }, { pkl: kunci }, { pkl: kunci }, { pklfotoj: '' }, { pkft: '' }, {}]), value: acak(['', 'v', 'koord']), tag: acak(['SELECT', 'INPUT']),
    atribut: acak(['', 'ket']), tp: acak([null, { instruktur: 'ins' }, {}]), tugas: acak([[], [{ tempatId: 'v', status: 'aktif', guruId: 'g9' }], [{ tempatId: 'v', status: 'selesai', guruId: 'g8' }]]),
    val: acak([null, '', 'drive:x']), wajib: acak([0, 1]), src: acak([true, false]), nilai: acak([null, 80]), hasil: acak([null, 'data:x']),
    draf: acak([null, { k: 'tugas', id: '', ts: 1798100000000, f: { a: 1 } }, { k: 'x', id: '7', ts: 'rusak', f: {} }]) };
  const x = jalan(baru, k);
  // v98: di Penempatan, guruId sengaja terisi otomatis (diuji di pembimbing.test.ts), jadi tidak dibandingkan
  const samakan = (h) => k.fk === 'tugas' ? String(h).replace(/,"guruId":"[^"]*"|"guruId":"[^"]*",?/g, '') : h;
  assert.strictEqual(samakan(x), samakan(jalan(lama, k)), 'kasus ' + i + ' ' + JSON.stringify(k));
  for (const s of ['["lok"', '["tunda"]', 'ins', 'g9', 'Nilai akhir (rata', 'pk-row', '["buka"']) if (x.includes(s)) jalur.add(s);
}
assert.strictEqual(jalur.size, 7, 'ada jalur yang tidak teruji: ' + [...jalur]);
console.log('uji-pkl-isiform: 20000 kasus sama');

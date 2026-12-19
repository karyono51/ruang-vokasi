/* Uji simbol global ganda: node tools/uji-simbol-ganda.mjs
   1) Dua berkas <script> tidak boleh sama-sama mendeklarasikan `var X` atau `function X` di lingkup global untuk nama yang sama
      (deklarasi kedua diam-diam menimpa yang pertama; kasus nyata: HN di nilai.js dan hapus-nilai.js memutus Impor nilai).
      Berkas yang dibungkus IIFE tidak dihitung. Penimpaan bergaya pembungkus (`X=function`, `window.X=`) dianggap disengaja.
   2) Impor nilai (parseNilai) tetap memetakan kolom setelah semua berkas dimuat berurutan seperti index.html. */
import fs from 'node:fs'; import vm from 'node:vm';
let pass = 0, fail = 0;
const T = (n, c, i) => { if (c) pass++; else fail++; console.log((c ? '  ok   ' : '  GAGAL ') + n + (c ? '' : ' ' + JSON.stringify(i))); };
const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

/* Diterima, dengan alasan. Tambah baris baru hanya bila benar-benar disengaja. */
const DITERIMA = {
  LKS: 'lkpd-v2-struktur.js memakai Object.assign(window.LKS||{}, ...): menggabung, bukan menimpa',
  lkListView: 'lkpd-kelas.js memuat salinan lama yang seluruhnya digantikan lkpd-mode.js; dibersihkan saat modul LKPD dipindah ke React',
};

const urut = [...baca('index.html').matchAll(/<script[^>]*\ssrc="(js\/[^"?]+)/g)].map((m) => m[1]).filter((f) => !/-react\.js$|\/vendor\//.test(f));
const polos = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').trim();
const iife = (s) => { const t = polos(s); return /^[;!]?\s*\(\s*(async\s+)?function\b|^!function/.test(t) && /\}\s*\)?\s*\(\s*\)\s*\)?\s*;?\s*$/.test(t); };
const dekl = new Map(); let diperiksa = 0;
for (const f of urut) {
  let src; try { src = baca(f); } catch { continue; }
  diperiksa++; if (iife(src)) continue;
  for (const l of src.split('\n')) {
    const m = l.match(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/) || l.match(/^(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*[=;,]/);
    if (m) { const a = dekl.get(m[1]) || new Set(); a.add(f); dekl.set(m[1], a); }
  }
}
T('berkas skrip ditemukan dari index.html', diperiksa > 100, diperiksa);
const ganda = [...dekl].filter(([, a]) => a.size > 1).map(([k, a]) => k + ' (' + [...a].map((x) => x.replace('js/', '')).join(', ') + ')');
const baru = ganda.filter((g) => !(g.split(' ')[0] in DITERIMA));
T('tidak ada simbol global baru yang dideklarasi di dua berkas', baru.length === 0, baru);
T('daftar diterima tidak berisi nama yang sudah bersih', Object.keys(DITERIMA).every((k) => dekl.has(k) && dekl.get(k).size > 1), Object.keys(DITERIMA));
T('HN dan PKB tidak lagi dideklarasi ganda', !dekl.has('HN') || dekl.get('HN').size === 1, [...(dekl.get('HN') || [])]);
T('PKB: hanya pkl.js', !dekl.has('PKB') || dekl.get('PKB').size === 1, [...(dekl.get('PKB') || [])]);

/* 2) parseNilai setelah nilai.js dan hapus-nilai.js dimuat berurutan */
const ctx = {
  uid: () => 'x1', document: { addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
  localStorage: { getItem: () => null, setItem() {} }, navigator: {}, setTimeout: () => 0, console, Date, JSON, Object, String, Math, Number, Array, Promise,
  JOBS: [{ id: 'X-1', judul: 'Pemeriksaan baterai', kelas: 'X', menit: 45 }],
  S: { results: [], users: [], kkm: 75, user: { id: 'g1', username: 'g', nama: 'Guru' } }, hasRole: () => false,
  needX: () => true, ymd: () => '20261219', normKelas: (k) => String(k).trim().toUpperCase(),
  XLSX: { read: () => ({ SheetNames: ['a'], Sheets: { a: 1 } }), utils: { sheet_to_json: () => [
    { Tanggal: '2026-12-01', Kelas: 'X', Siswa: 'Budi', 'Kode unit': 'X-1', Skor: '80', Status: 'Kompeten', Catatan: 'baik' }] } },
};
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(baca('js/nilai.js'), ctx);
try { vm.runInContext(baca('js/hapus-nilai.js'), ctx); } catch (e) { /* dependensi lain tidak disediakan; yang diuji hanya nama global */ }
let h; try { h = await vm.runInContext('parseNilai({arrayBuffer: async()=>new ArrayBuffer(1)})', ctx); } catch (e) { h = { galat: e.message }; }
T('impor nilai memetakan kolom meski hapus-nilai.js dimuat sesudahnya', h.ok && h.ok.length === 1 && h.err.length === 0, h);
T('baris impor: siswa, unit, skor, status, catatan terbaca', h.ok && h.ok[0] && h.ok[0].siswa === 'Budi' && h.ok[0].jobId === 'X-1' && h.ok[0].score === 80 && h.ok[0].kompeten === true && h.ok[0].catatan === 'baik', h.ok && h.ok[0]);
T('HN milik hapus-nilai.js (status layar) tetap utuh', vm.runInContext('typeof HN==="object"&&"sel" in HN&&"ket" in HN', ctx) === true);

console.log('\n' + pass + ' lolos, ' + fail + ' gagal'); process.exit(fail ? 1 : 0);

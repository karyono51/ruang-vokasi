/* Pembanding tahap 5: Excel lengkap, PDF nilai, keterangan saringan, dan alur impor lawan salinan beku JS lama. */
import { pklSemua } from './_ts-pkl.mjs';
import sumber from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert';
import { layar } from './_layar.mjs';
const baca = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const fungsi = (js, n) => {
  let a = js.indexOf('function ' + n + '('); assert(a >= 0, n); if (js.slice(a - 6, a) === 'async ') a -= 6;
  const baris = js.slice(a, js.indexOf('\n', a));
  return (baris.endsWith('}') && baris.split('{').length === baris.split('}').length ? baris : js.slice(a, js.indexOf('\n}\n', a) + 2)) + '\n';
};
const js = pklSemua(), io = sumber('io'), xl = layar(), inti = baca('../js/pkl-inti.js');
const baru = ['pkXls', 'pkAscii', 'pkKop', 'pkTtd', 'pkPdfFoot', 'pkPdfIdent', 'pkPdfNilaiHal'].map((n) => fungsi(js, n)).join('') + fungsi(io, 'pkoSaringTeks') + fungsi(io, 'pkoImpor') + fungsi(xl, 'pkxLihat') + fungsi(xl, 'pkxImpor');
const lama = baca('./_pkl-berkas5-lama.js');
let biji = 5;
const angka = () => (biji = (biji * 48271) % 2147483647);
const acak = (L) => L[angka() % L.length];
const data = () => ({ id: acak(['1', '2']), sid: acak(['s1', 's2']), tempatId: acak(['1', 't', '']), guruId: acak(['', 'g1', 'gx']), guruNama: acak(['', 'Pak “A”']), nama: acak(['', 'Ani – X']), kelas: acak(['', 'XII']), status: acak(['', 'aktif', 'dibatalkan']), tanggal: acak(['2026-01-02', '2026-12-01']), ts: acak([1, 2, 3]), uji: acak([0, 1]), tipe: acak(['masuk', 'x']), lokasi: acak(['ya', 'tidak', '?']), jarak: acak([null, 0, 9]), foto: acak(['', 'f']), cat: acak(['', 'c']), mode: acak(['', 'daring']), negeri: acak(['', 'luar']), kuota: acak([0, 3]), tp1: acak(['', null, 0, 80]), tp2: acak([90, '']), catGuru: acak(['', 'baik']), catInstr: acak(['', 'ok']), verif: acak(['', 'guru']) });
const daftar = () => Array.from({ length: acak([0, 1, 4]) }, data);
const N = 600;
for (let n = 0; n < N; n++) {
  const D = Object.fromEntries(['tempat', 'tugas', 'absen', 'jurnal', 'kunjungan', 'nilai', 'rekap'].map((k) => [k, daftar()]));
  const rek = D.rekap.map((g) => ({ g: { tempatId: g.tempatId, stub: g.uji }, nis: '1', nama: g.nama, kelas: g.kelas, r: { hadir: 1, izin: 2, sakit: 3, alpa: 4, luar: 5 }, jurnal: 1, cek: 2, nilai: acak([null, 0, 90]), guru: 'G' }));
  const nil = data(), y = acak([10, 260]), logo = acak(['', 'data:x']), flt = { status: acak(['', 'aktif']), tempat: acak(['', '1']), guru: acak(['', 'g1', 'gx']), lain: acak(['', 'z']) };
  const judul = acak(['Nama dunia kerja', 'Salah']), lembar = acak([[], ['Lain'], ['Lain', 'Tempat PKL', 'Nilai']]), baris = acak([0, 1, 600]), h = { ok: acak([[], [1, 2]]), err: acak([[], ['e']]), same: acak([0, 2]), contoh: acak([0, 1]) }, setuju = !!acak([0, 1]), tunda = acak([0, 1]), adaUi = !!acak([0, 1]);
  const jalan = async (kode) => {
    const log = [], cat = (...a) => log.push(JSON.stringify(a));
    let halaman = 1;
    const doc = new Proxy({ internal: { pageSize: { getWidth: () => 210, getHeight: () => 297 } }, lastAutoTable: { finalY: y }, getNumberOfPages: () => halaman, addPage: () => { halaman++; cat('page'); return doc; } }, { get: (t, k) => (k in t ? t[k] : (...a) => { cat(k, ...a); return doc; }) });
    const c = {
      XLSX: { utils: { book_new: () => 'wb', json_to_sheet: (r) => r, book_append_sheet: (_, ws, nm) => cat('sheet', nm, ws), sheet_to_json: (ws) => Array.from({ length: baris }, () => ({ [judul]: ws })) }, read: () => ({ SheetNames: lembar, Sheets: { Lain: 'a', 'Tempat PKL': 'b', Nilai: 'c' } }), writeFile: (_, nm) => cat('tulis', nm) },
      pkListSaya: (k) => D[k].slice(), pkRekapBaris: () => rek, pkList: (k) => (k === 'nilai' ? [{ ...nil, sid: 's1' }] : D[k]), pkUser: (id) => (id === 'g1' || id === 's1' ? { id, nama: 'Zed' } : null), pkNm: (o) => o.nama || '(siswa)', pkKl: (o) => o.kelas || '', pkTempatNama: (id) => 'T-' + id,
      pkKunjunganAkhir: (id) => (id === '1' ? { tanggal: 'k' } : null), pkPksStatus: () => ['ok', 'Berlaku'], pkNisSiswa: (u) => (u ? u.id : ''), PK_TIPE: { masuk: 'Masuk' }, pkSelisihMnt: (a) => (a.id === '1' ? null : 3), PK_CEK: [['a', 'A'], ['b', 'B']], pkCekOf: (s) => (s === 's1' ? { items: { a: 1 } } : null),
      pkTP: () => ['satu', 'dua – d', 'tiga', 'empat'], pkNilaiAkhir: (x) => (x && x.tp1 !== '' ? x.tp1 : null), pkPredikat: (v) => 'P' + v, pkRekap: () => ({ sakit: 1, izin: 2, alpa: 3 }), pkToday: () => '2026-12-24', schKode: () => 'DF', schNama: () => 'SMK', schEf: () => ({ nama: 'Smk “x”', alamat: 'Jl – 1', kota: 'Bandung', logo }),
      pkIdentSiswa: () => ({ rows: [['Nama', 'Ani – “B”']], guru: nil.guruNama, instr: '' }), PK_TH: { f: 1 }, PK_SARING: { x: ['status', 'tempat', 'guru', 'lain'] }, PK_TETAP: { status: { aktif: 'Aktif' } }, PK_SL: { status: ['Status'] }, PK: { flt: { x: flt }, loaded: true },
      PKX: { busy: false }, PKO: { busy: false }, PKX_MAKS: 500, isStaff: () => true, isLihat: () => false, needX: () => true, toast: (m) => cat('toast', m), render: () => cat('render'), pkBolehTempatkan: () => true,
      pkxParse: () => h, pkxRingkas: () => 'ringkas', pkxGalat: () => 'galat', pkxTerapkan: async (ok) => { cat('terapkan', ok); return { baru: 1, ubah: 1, tunda }; },
      pkxHdr: (s) => String(s).toLowerCase(), pkoKepsek: () => false, pkoSpec: () => ({ sheet: 'Nilai', parse: (r) => r }), pkoBaris: (r) => r, pkoIo: () => ({}),
    };
    if (adaUi) { c.uiInfo = async (m) => cat('info', m); c.uiConfirm = async (m, o) => { cat('tanya', m, o); return setuju; }; }
    vm.createContext(c); vm.runInContext(inti + '\n' + kode, c);
    const P = c.PklInti;
    c.PklInti = { ...P, xls: { ...P.xls, kolom: (k) => (k === 'Nama dunia kerja' ? { k: 'nama' } : null) }, berkas: { ...P.berkas, periksa: () => '' }, lanjutkan: async (r) => cat('lanjut', r) };
    c.pkXls(); c.pkKop(doc, 'J'); c.pkTtd(doc, y, ['a', nil.guruNama], ['b', '']); c.pkPdfNilaiHal(doc, 's1'); c.pkPdfFoot(doc); cat(c.pkoSaringTeks('x'), c.pkAscii(nil.nama));
    const berkas = { arrayBuffer: async () => new ArrayBuffer(0) };
    await c.pkxImpor(berkas); await c.pkoImpor('nilai', berkas);
    return log.join('\n');
  };
  assert.strictEqual(await jalan(baru), await jalan(lama), 'beda pada keadaan ' + n);
}
console.log('Excel, PDF nilai, saringan, dan impor PKL: ' + N + ' keadaan sama dengan kode lama');

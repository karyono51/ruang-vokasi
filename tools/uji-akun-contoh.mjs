#!/usr/bin/env node
/* Uji aturan akun contoh bersama (js/akun-contoh.js): pengenalan nama, penanda tegas, saklar admin, penyaring hasil,
   dan rekap Observasi UKK (hitungan "Semua", rata-rata, ekspor) untuk Siswa XdF/XIdF/XIIdF/XmD/XImD/XIImD.
   node tools/uji-akun-contoh.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const rd = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
let ok = 0, bad = 0; const T = (n, c) => { c ? ok++ : (bad++, console.log('GAGAL', n)); };
const mem = {};
const ctx = { console, JSON, Math, Date, Object, Array, String, Number, parseInt, isNaN, isFinite, RegExp,
  document: { addEventListener() {}, createElement: () => ({ style: {} }), head: { appendChild() {} }, getElementById: () => null, querySelector: () => null },
  localStorage: { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } },
  setTimeout: () => 0, clearTimeout() {}, S: { users: [], results: [], lkpd: [], observasi: [], lkpdModules: [], user: { id: 'adm', nama: 'Admin' } },
  KELAS: { X: { fase: 'E' }, XI: { fase: 'F' }, XII: { fase: 'F' } }, esc: (s) => String(s), toast() {}, can: () => true, render() {}, persist() {}, schKode: () => '',
  hasRole: (u, r) => (u.peran || []).includes(r), ICO: new Proxy({}, { get: () => '' }), $: () => null, $$: () => [], ymd: () => '2026-12-18' };
let peran = 'admin'; ctx.actRole = () => peran; ctx.window = ctx; ctx.addEventListener = function () {}; ctx.lkRefreshModules = function () {};
vm.createContext(ctx);
vm.runInContext(rd('js/akun-contoh.js'), ctx);
const R = (s) => vm.runInContext(s, ctx);

/* 1. pengenalan nama: keenam akun contoh dan akun lama */
const contoh = ['Siswa', 'Siswa X', 'Siswa XI', 'Siswa XII', 'Siswa 1', 'Siswa XdF', 'Siswa XIdF', 'Siswa XIIdF', 'Siswa XmD', 'Siswa XImD', 'Siswa XIImD', '  siswa   xiidf '];
contoh.forEach((n) => T('dikenali contoh: ' + n, R(`akunContohNama(${JSON.stringify(n)})`) === true));
['Aditya Prayoga', 'Siswa Baru', 'Siswa XII A', 'Erik Abdul Hamzah', 'Evan Maulana Jatnika'].forEach((n) => T('bukan contoh: ' + n, R(`akunContohNama(${JSON.stringify(n)})`) === false));

/* 2. penanda tegas menang atas tebakan nama */
ctx.S.users = [
  { id: 'a', nama: 'Siswa XIIdF', kelas: 'XII', peran: ['siswa'], aktif: true },
  { id: 'b', nama: 'Siswa XmD', kelas: 'X', peran: ['siswa'], aktif: true },
  { id: 'c', nama: 'Aditya Prayoga', kelas: 'XII', peran: ['siswa'], aktif: true },
  { id: 'd', nama: 'Aning Permana', kelas: 'XII', peran: ['siswa'], aktif: true }];
T('tanpa penanda: dikenali dari nama', R("akunContoh(S.users[0])") === true && R("akunContoh(S.users[2])") === false);
R("akunContohTetapkan('d',true)"); T('penanda tegas: akun biasa ditandai contoh', R("akunContoh(S.users[3])") === true);
R("akunContohTetapkan('a',false)"); T('penanda tegas: contoh dilepas tanda', R("akunContoh(S.users[0])") === false);
R("akunContohTetapkan('a',null);akunContohTetapkan('d',null)"); T('penanda dihapus kembali ke tebakan nama', R("akunContoh(S.users[0])") === true && R("akunContoh(S.users[3])") === false);

/* 3. saklar: bawaan tersembunyi untuk semua peran; hanya admin yang bisa menyalakan */
T('bawaan: akun contoh tersembunyi', R("akunTampil(S.users[0])") === false && R("akunTampil(S.users[2])") === true);
R('akunContohSet(true)'); T('admin + saklar: tampil', R("akunTampil(S.users[0])") === true);
T('akun contoh TIDAK pernah dihitung (rata-rata/ekspor)', R("akunHitung(S.users[0])") === false && R("akunHitung(S.users[2])") === true);
peran = 'guru'; T('guru tidak bisa menampilkan walau saklar tersimpan', R("akunTampil(S.users[0])") === false); peran = 'admin';
R('akunContohSet(false)');

/* 4. penyaring hasil lewat schHasilList (rekap nilai, kompetensi, UKK) */
vm.runInContext("function schHasilList(L){if(typeof akunContohHasil==='function')L=(L||[]).filter(akunContohHasil);return L}", ctx);
ctx.S.results = [{ id: 'r1', sid: 'a', siswa: 'Siswa XIIdF' }, { id: 'r2', sid: 'c', siswa: 'Aditya Prayoga' }, { id: 'r3', siswa: 'Siswa XImD' }, { id: 'r4', siswa: 'Evan' }];
T('hasil akun contoh (sid dan nama) tidak ikut rekap', R('schHasilList(S.results)').map((r) => r.id).join() === 'r2,r4');
R('akunContohSet(true)'); T('saklar admin menampilkan hasil contoh', R('schHasilList(S.results)').length === 4); R('akunContohSet(false)');
ctx.S.user = { id: 'a', nama: 'Siswa XIIdF' }; peran = 'siswa';
T('siswa contoh tetap melihat hasilnya sendiri', R("akunContohHasil(S.results[0])") === true); ctx.S.user = { id: 'adm' }; peran = 'admin';

/* 5. rekap Observasi UKK: hitungan Semua, rata-rata, ekspor */
ctx.S.users = [
  { id: 'a', nama: 'Siswa XIIdF', kelas: 'XII', peran: ['siswa'], aktif: true }, { id: 'c', nama: 'Aditya Prayoga', kelas: 'XII', peran: ['siswa'], aktif: true },
  { id: 'e', nama: 'Aning Permana', kelas: 'XII', peran: ['siswa'], aktif: true }];
Object.assign(ctx, { schObsList: (l) => l, obsPay: (r) => { try { return JSON.parse(r.payload || '{}'); } catch (e) { return {}; } }, obsTgl: (t) => t, uoSek: () => '', needP: () => true, needX: () => true,
  schNama: () => 'SMKS Uji', schEf: () => ({ kota: 'Bandung' }), Cloud: { on: false }, lkSaveModules() {}, LKPD_MODULES: [], isStaff: () => true, slug: (n) => String(n), schSatuan: () => 'SMKS Uji', viewKatalog() { return ''; } });
vm.runInContext(rd('js/data.js'), ctx);
for (const f of ['js/observasi-ukk.js', 'js/observasi-editor.js', 'js/ukk-observasi.js']) vm.runInContext(rd(f), ctx);
const isi = (nm, sid, v) => { const LB = R("obuLb('vario')"), nilai = {}, lvl = {}; LB.flat.forEach((i) => { nilai[i.id] = v; lvl[i.id] = 3; });
  ctx.S.observasi.push({ id: 'o' + ctx.S.observasi.length, tipe: 'ukk', guru: nm, guruId: sid, kelas: 'XII', tanggal: '2026-12-01', skor: v, pengamat: 'G', pengamatId: 'adm', ts: ctx.S.observasi.length,
    payload: JSON.stringify({ v: 2, nis: '26' + sid, penguji: 'G', nilai, lvl, cat: {}, catatan: '', lembar: 'vario' }) }); };
isi('Aditya Prayoga', 'c', 80); isi('Aning Permana', 'e', 60); isi('Siswa XIIdF', 'a', 100);
R("OU.kel='XII'");
let rk = R("obuRekapData('XII',true)");
T('rekap bawaan: akun contoh tidak ada, "Semua" = 2 siswa asli', rk.length === 2 && rk.every((o) => !/^Siswa\b/.test(o.nama)));
T('rata-rata kelas tidak terpengaruh nilai akun contoh (70)', R("obuAvgKelas(obuRekapData('XII',true))") === 70);
R('akunContohSet(true)');
T('saklar menyalakan: layar admin memuat 3 baris, contoh berpenanda c', R("obuRekapData('XII',true,true)").length === 3 && R("obuRekapData('XII',true,true)").filter((o) => o.c).length === 1);
T('saklar menyala: ekspor/statistik tetap 2 siswa dan rata-rata 70', R("obuRekapData('XII',true)").length === 2 && R("obuAvgKelas(obuRekapData('XII',true))") === 70);
const html = R('obuRekapView()');
T('layar admin: lencana Contoh dan hitungan Semua tetap 2', /Contoh/.test(html) && /Semua <b>2<\/b>/.test(html));
R('akunContohSet(false)');
T('saklar mati: tidak ada lencana dan Semua 2', !/Contoh/.test(R('obuRekapView()')) && /Semua <b>2<\/b>/.test(R('obuRekapView()')));
console.log(`Uji akun contoh: ${ok} lulus, ${bad} gagal`); process.exit(bad ? 1 : 0);

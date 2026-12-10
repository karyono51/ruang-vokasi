#!/usr/bin/env node
/* Uji penunjukan ujian UKK kelas XII (js/ukk-tunjuk.js) dengan Appwrite tiruan.  node tools/uji-ukk-tunjuk.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const rd = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const kel = rd('js/ukk-kelola.js');
const ambil = (awal, akhir) => { const a = kel.indexOf(awal), b = kel.indexOf(akhir, a); if (a < 0 || b < 0) throw new Error('potongan tidak ada: ' + awal); return kel.slice(a, b); };

const mem = new Map();
const ls = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); }, key: (i) => [...mem.keys()][i], get length() { return mem.size; } };
const server = new Map(); let nowMs = Date.parse('2026-12-09T03:00:00Z'); let upd = 0; const toasts = [];
const sim = (o) => Object.assign({ $updatedAt: new Date(nowMs + (++upd)).toISOString() }, o);
const db = {
  async createDocument(d, c, id, data) { if (server.has(id)) { const e = new Error('ada'); e.code = 409; throw e; } server.set(id, sim(Object.assign({ $id: id }, data))); return {}; },
  async updateDocument(d, c, id, data) { if (!server.has(id)) { const e = new Error('nf'); e.code = 404; throw e; } server.set(id, sim(Object.assign({}, server.get(id), data))); return {}; },
  async getDocument(d, c, id) { if (!server.has(id)) { const e = new Error('nf'); e.code = 404; throw e; } return server.get(id); }
};
const lsP = new Proxy({}, { get: (_, k) => (k in ls ? ls[k] : undefined), ownKeys: () => [...mem.keys()], getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) });
const ctx = { console, Date: class extends Date { static now() { return nowMs; } }, Math, JSON, Object, Array, Promise, String, Number, isFinite, isNaN, Error, parseInt, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {},
  localStorage: lsP, navigator: { onLine: true }, toast: (m) => toasts.push(m), render() {}, esc: (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
  document: { addEventListener() {}, createElement: () => ({ style: {} }), head: { appendChild() {} }, getElementById: () => null, querySelector: () => null, hidden: false },
  window: { scrollTo() {} }, QR: { svg: (t) => '<svg data-q="' + t + '"></svg>' }, Appwrite: { Query: { greaterThan: (k, v) => ({ k, v }), limit: (n) => ({ n }) } },
  CFG: { DB: 'db' }, schKode: () => 'MEDINA', schAkunOk: () => true, hasRole: (u, r) => (u.roles || []).includes(r),
  KELAS: { X: {}, XI: {}, XII: {} }, JOBS: [], BS: { D: { sesi: [] } },
  S: { user: null, users: [], results: [], tab: 'observasi-ukk' }, OU: { mode: 'list', ds: null, rb: '' }, OBU: { lb: { vario: {}, tbsm: {} } },
  can: (p) => (ctx.perm || []).includes(p), isLihat: () => false, actRole: () => ctx.peran || 'guru', isStaff: () => ctx.peran !== 'siswa',
  ukkTampil: (j) => !(j.cfg && j.cfg.tampil === false), ukkT: (v) => (v ? Date.parse(v) : 0), ukkFmt: (v) => v,
  obuGanda: () => !!ctx.ganda, obuBaru: () => ({ id: '', lembar: 'vario', sel: '', nis: '', kelas: 'XII' }), akNis: () => '123',
  uoSek: () => 'MEDINA', uoSekolahUnit: (s) => String(s || '').toUpperCase(), ujiSisaDraft: () => null, ukkPakai: () => 0 };
ctx.Cloud = { on: true, db, async _listRaw(c, ex) { const f = ex.find((x) => x.k === '$updatedAt'); return [...server.values()].filter((d) => !f || d.$updatedAt > f.v); } };
ctx.obsOrang = () => ctx.S.users.filter((u) => (u.roles || []).includes('siswa')); ctx.obuTingkat = (r) => r.kelas;
ctx.window = ctx; ctx.scrollTo = () => {}; ctx.globalThis = ctx;
vm.createContext(ctx);
const R = (s) => vm.runInContext(s, ctx);
let ok = 0, bad = 0; const T = (n, c) => { c ? ok++ : (bad++, console.log('GAGAL', n)); };

vm.runInContext(ambil('function ukkUjianTerbatas', 'function ukkKunci(j)') + "function ukkKunci(j){if(isStaff()||!j||!j.cfg)return '';return ukkKunciUntuk(j,0,S.user?S.user.id:'')}", ctx);
R("function bsLatPisah(full){BS.lat=(BS.D.sesi||[]).length}function bsClear(){}function saveResults(){S.results.push({sid:S.user.id,jobId:V.job.id,tipe:'Penilaian',ts:Date.now()})}var V={job:null};");
vm.runInContext(rd('js/ukk-tunjuk.js'), ctx);

const jobs = [
  { id: 'UKK-1', judul: 'Servis berkala', unit: 'Vario', menit: 90, kelas: 'XII', ukk: true, cfg: { tampil: true, mode: 'ujian', maxTry: 0 }, obs: { mode: 'paket', lembar: 'vario' } },
  { id: 'UKK-2', judul: 'Sistem rem', unit: 'Beat', menit: 60, kelas: 'XII', ukk: true, cfg: { tampil: true, mode: 'ujian', maxTry: 0 }, obs: { mode: 'tanpa', lembar: '' } },
  { id: 'UKK-3', judul: 'Latihan', unit: 'Revo', menit: 60, kelas: 'XII', ukk: true, cfg: { tampil: true, mode: 'latihan', maxTry: 0 }, obs: { mode: 'tanpa' } },
  { id: 'UKK-X', judul: 'Kelas X', unit: 'X', menit: 60, kelas: 'X', ukk: true, cfg: { tampil: true, mode: 'ujian', maxTry: 0 }, obs: { mode: 'tanpa' } }];
ctx.JOBS.push(...jobs); ctx.ukkJobBy = (id) => jobs.find((j) => j.id === id) || null;
const siswa = (id, nama, kelas = 'XII') => ({ id, nama, kelas, roles: ['siswa'] });
ctx.S.users = [siswa('s1', 'Budi'), siswa('s2', 'Ani'), siswa('s3', 'Citra', 'XI'), { id: 'p1', nama: 'Penguji A', username: 'pa', roles: ['guru'] }, { id: 'p2', nama: 'Penguji B', username: 'pb', roles: ['guru'] }, { id: 'adm', nama: 'Admin', username: 'ad', roles: ['admin'] }];
const masuk = (id, peran, perm) => { ctx.S.user = ctx.S.users.find((u) => u.id === id); ctx.peran = peran; ctx.perm = perm || []; };
const J = (j) => JSON.stringify(j);

// ---- aturan kunci (kelas XII ujian saja) ----
masuk('s1', 'siswa');
T('XII ujian: belum ditunjuk = terkunci', /belum ditunjuk/.test(R('ukkKunci')(jobs[0])));
T('XII latihan: tidak dibatasi', R('ukkKunci')(jobs[2]) === '');
T('kelas X ujian: tidak dibatasi', R('ukkKunci')(jobs[3]) === '');
T('pratinjau (used=null) tidak dibatasi', R('ukkKunciUntuk')(jobs[0], null, 's1') === '');

// ---- penguji A menunjuk ----
masuk('p1', 'guru', ['observasi']);
T('penguji: tunjuk s1 unit 1', await R('uktTunjuk')('s1', 'UKK-1') === true);
T('penguji: tunjuk s1 unit 2 (satu siswa banyak unit)', await R('uktTunjuk')('s1', 'UKK-2') === true);
T('penguji: tunjuk s2 unit 1 (banyak siswa)', await R('uktTunjuk')('s2', 'UKK-1') === true);
T('dokumen per penguji: satu dokumen', [...server.keys()].join() === 'ukt_p1');
const dok = server.get('ukt_p1'), pay = JSON.parse(dok.payload);
T('payload bertanda jenis ukktunjuk dan 3 entri', pay.jenis === 'ukktunjuk' && pay.ent.length === 3);
T('atribut soal_sesi terisi (ts, judul, kelas, aktif=false)', Number.isFinite(dok.ts) && dok.judul.length > 0 && dok.kelas === 'XII' && dok.aktif === false);
T('tolak siswa kelas XI', await R('uktTunjuk')('s3', 'UKK-1') === false);
T('tolak unit bermode Latihan', await R('uktTunjuk')('s1', 'UKK-3') === false);
T('tolak unit kelas X', await R('uktTunjuk')('s1', 'UKK-X') === false);
T('tunjuk ulang tidak menggandakan entri', (await R('uktTunjuk')('s1', 'UKK-1'), JSON.parse(server.get('ukt_p1').payload).ent.filter((e) => e[0] === 's1' && e[1] === 'UKK-1').length === 1));

// ---- siswa melihat lewat alur baca sesi (hook bsLatPisah) ----
masuk('s1', 'siswa');
ctx.BS.D.sesi = [...server.values()].map((d) => ({ id: d.$id, payload: d.payload, ts: d.ts })).concat([{ id: 'sesi1', payload: '{"jenis":"ujian"}' }]);
R('bsLatPisah')(true);
T('hook: dokumen penunjukan keluar dari daftar sesi', ctx.BS.D.sesi.length === 1 && ctx.BS.D.sesi[0].id === 'sesi1');
T('hook: sesi biasa tetap diteruskan ke bsLatPisah asli', ctx.BS.lat === 1);
T('siswa s1 aktif unit 1', !!R('uktAktif')('s1', 'UKK-1'));
T('ukkKunci: s1 ditunjuk boleh mulai unit 1', R('ukkKunci')(jobs[0]) === '');
T('ukkKunci: s1 boleh mulai unit 2', R('ukkKunci')(jobs[1]) === '');
T('uktSaya: 2 unit', R('uktSaya')().length === 2);
let h = R('uktHtmlSiswa')();
T('kartu: teks notifikasi dan tombol Mulai ujian', /Kamu ditunjuk mengikuti Ujian UKK: Servis berkala/.test(h) && /data-act="start" data-v="UKK-1"/.test(h) && /Mulai ujian/.test(h));
T('kartu: barcode tidak tampil saat setelan mati', !/Barcode UKK/.test(h));
masuk('s2', 'siswa');
T('siswa lain: s2 tidak aktif unit 2', !R('uktAktif')('s2', 'UKK-2') && /belum ditunjuk/.test(R('ukkKunci')(jobs[1])));
masuk('s3', 'siswa');
T('siswa XI tidak melihat kartu apa pun', R('uktHtmlSiswa')() === '');

// ---- penguji B ambil alih unit yang sama; cabut ----
masuk('p2', 'guru', ['observasi']);
ctx.UKT.key = ''; // simulasi perangkat penguji B: muat penuh dari server
await R('uktSegarkan')(true);
T('penguji B membaca dokumen penguji A', R('uktSemua')().length === 3);
T('penguji B menunjuk s1 unit 1 (pindah dokumen)', await R('uktTunjuk')('s1', 'UKK-1') === true);
T('entri pindah: dokumen A tidak lagi memuatnya', !JSON.parse(server.get('ukt_p1').payload).ent.some((e) => e[0] === 's1' && e[1] === 'UKK-1') && JSON.parse(server.get('ukt_p2').payload).ent.length === 1);
T('tetap hanya satu entri s1/UKK-1 di semua dokumen', R('uktSemua')().filter((e) => e.sid === 's1' && e.unit === 'UKK-1').length === 1);
T('cabut s2 unit 1 (dokumen penguji A, diubah penguji B)', await R('uktCabut')('s2', 'UKK-1') === true && !JSON.parse(server.get('ukt_p1').payload).ent.some((e) => e[0] === 's2'));

// ---- hasil terpakai ----
masuk('s1', 'siswa'); ctx.UKT.key = ''; await R('uktSegarkan')(true);
T('sebelum mengerjakan: aktif', !!R('uktAktif')('s1', 'UKK-1'));
nowMs += 60000; ctx.S.results.push({ sid: 's1', jobId: 'UKK-1', tipe: 'Penilaian', ts: nowMs });
T('sesudah hasil tersimpan: tidak aktif, terpakai', !R('uktAktif')('s1', 'UKK-1') && R('uktSudah')('s1', 'UKK-1'));
T('pesan kunci: sudah dikerjakan', /sudah kamu kerjakan/.test(R('ukkKunci')(jobs[0])));
T('uktSaya: tinggal unit 2', R('uktSaya')().map((e) => e.unit).join() === 'UKK-2');
masuk('p1', 'guru', ['observasi']); ctx.UKT.key = ''; await R('uktSegarkan')(true);
nowMs += 1000; await R('uktTunjuk')('s1', 'UKK-1');
masuk('s1', 'siswa'); ctx.UKT.key = ''; await R('uktSegarkan')(true);
T('ditunjuk lagi sesudah hasil: aktif lagi', !!R('uktAktif')('s1', 'UKK-1'));
// penanda lokal siswa saat menyelesaikan ujian
ctx.V.job = jobs[1]; ctx.S.results.length = 0; R('saveResults')();
T('saveResults siswa menandai terpakai (cadangan lokal)', R('uktSudah')('s1', 'UKK-2'));

// ---- setelan barcode oleh admin ----
masuk('p1', 'guru', ['observasi']);
T('non-admin tidak bisa mengubah setelan barcode', await R('uktSetBar')(true) === false);
masuk('adm', 'admin', ['observasi', 'hapus']);
T('admin menyalakan barcode', await R('uktSetBar')(true) === true && R('uktBar')() === true);
T('dokumen setelan per sekolah', server.has('ukt_cfg_medina') && JSON.parse(server.get('ukt_cfg_medina').payload).bar === 1);
masuk('s2', 'siswa'); ctx.UKT.key = ''; await R('uktSegarkan')(true);
h = R('uktHtmlSiswa')();
T('siswa XII melihat kartu Barcode UKK saat setelan aktif', /Barcode UKK/.test(h) && /data-q="UKK\|s2\|/.test(h));
T('siswa XI tetap tidak melihat barcode', (masuk('s3', 'siswa'), R('uktHtmlSiswa')() === ''));
masuk('adm', 'admin', ['observasi', 'hapus']);
await R('uktSetBar')(false);
T('admin mematikan barcode', R('uktBar')() === false);

// ---- barcode: urai dan proses ----
masuk('p1', 'guru', ['observasi']);
const isi = R('uktIsi')(ctx.S.users[0]);
T('barcode UKK terbaca kembali menjadi id akun', R('uktUrai')(isi) === 's1');
T('barcode dengan cek salah ditolak', !R('uktUrai')('UKK|s1|zzzz'));
T('proses: siswa XII diterima', R('uktProses')(isi).ok === true);
T('proses: siswa XI ditolak dengan alasan kelas', /hanya untuk kelas XII/.test(R('uktProses')(R('uktIsi')(ctx.S.users[2])).msg));
T('proses: sampah ditolak', R('uktProses')('halo').ok === false);
T('proses: id tak dikenal ditolak', R('uktProses')(R('uktIsi')({ id: 'zzz' })).ok === false);

// ---- unit dan observasi ----
T('daftar unit: hanya XII mode Ujian', R('uktUnitList')('MEDINA').map((j) => j.id).join() === 'UKK-1,UKK-2');
T('buka observasi: unit tanpa lembar ditolak', R('uktBukaObs')('s1', 'UKK-2') === false);
ctx.OU.ds = null; ctx.ganda = false;
T('buka observasi: slot terisi siswa dan lembar unit', R('uktBukaObs')('s1', 'UKK-1') === true && ctx.OU.d.sel === 's1' && ctx.OU.d.lembar === 'vario' && ctx.OU.mode === 'form');
ctx.OU.ds = null; ctx.ganda = true;
R('uktBukaObs')('s1', 'UKK-1'); R('uktBukaObs')('s2', 'UKK-1');
T('penguji internal: siswa A di slot 1 dan siswa B di slot 2', ctx.OU.ds[0].sel === 's1' && ctx.OU.ds[1].sel === 's2' && ctx.OU.d.sel === 's2');
T('scan siswa yang sama membuka slotnya lagi', (R('uktBukaObs')('s1', 'UKK-1'), ctx.OU.d.sel === 's1' && ctx.OU.ds[1].sel === 's2'));
T('dua slot penuh: siswa ketiga ditolak', (ctx.OU.ds[0] && ctx.OU.ds[1] && R('uktSlotPenuh')() === true));
ctx.OU.ds = null; ctx.ganda = false;

// kasus laporan: Siswa A terisi, Siswa B draf kosong (dibuka lewat tab) -> scan kedua harus mengisi slot B
ctx.OU.ds = null; ctx.ganda = true;
R('uktBukaObs')('s1', 'UKK-1'); ctx.OU.ds[1] = ctx.obuBaru(); ctx.OU.d = ctx.OU.ds[1];
T('slot B draf kosong tidak dianggap penuh', R('uktSlotPenuh')() === false);
T('scan kedua mengisi slot B', R('uktBukaObs')('s2', 'UKK-1') === true && ctx.OU.ds[0].sel === 's1' && ctx.OU.ds[1].sel === 's2');
ctx.OU.ds = null; ctx.ganda = false;

// ---- panel staf ----
ctx.OU.rb = ''; ctx.UKT.sync = Date.now();
const pn = R('uktPanel')({ key: 'x', nama: 'XII TSM 1', kelas: 'XII' });
T('panel: tombol Tunjuk ujian dan pilihan siswa/unit', /data-act="ukt-tunjuk"/.test(pn) && /data-ukt="sis"/.test(pn) && /data-ukt="unit"/.test(pn));
T('panel: siswa urut nama (Ani sebelum Budi)', pn.indexOf('>Ani<') > -1 && pn.indexOf('>Ani<') < pn.indexOf('>Budi<'));
T('panel: siswa kelas XI tidak ada', pn.indexOf('Citra') < 0);
T('panel: rombel kelas X menampilkan catatan', /hanya untuk kelas XII/.test(R('uktPanel')({ key: 'y', nama: 'X', kelas: 'X' })));
masuk('p1', 'siswa', []);
T('peran tanpa izin observasi tidak melihat panel', R('uktPanel')({ key: 'x', kelas: 'XII' }) === '');

// ---- pemangkasan ----
masuk('p1', 'guru', ['observasi']);
const d1 = ctx.UKT.D.find((d) => d.id === 'ukt_p1');
d1.ent.push(['lama', 'UKK-1', nowMs - 15 * 86400000]);
R('uktPangkas')(d1);
T('entri lebih dari 14 hari dibuang', !d1.ent.some((e) => e[0] === 'lama'));
d1.ent = Array.from({ length: 450 }, (_, i) => ['s' + i, 'UKK-1', nowMs - i]);
R('uktPangkas')(d1);
T('dokumen dibatasi 400 entri dan di bawah batas atribut', d1.ent.length <= 400 && JSON.stringify({ jenis: 'ukktunjuk', jn: 'tj', ent: d1.ent, pn: d1.pn, bar: 0 }).length <= 19000);

// ---- offline ----
ctx.navigator.onLine = false; toasts.length = 0;
T('offline: penunjukan ditolak dengan pesan', await R('uktTunjuk')('s1', 'UKK-2') === false && toasts.some((m) => /internet/.test(m)));
ctx.navigator.onLine = true;

// ---- logout membersihkan ----
R('bsClear')();
T('logout: salinan lokal dibersihkan', R('UKT').D.length === 0 && ![...mem.keys()].some((k) => k.startsWith('tbsm-ukt-')));
console.log(`${ok} lulus, ${bad} gagal`); process.exit(bad ? 1 : 0);

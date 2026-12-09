#!/usr/bin/env node
/* Uji siswa yang ditunjuk pada mode Ujian UKK.  node tools/uji-ukk-ditunjuk.mjs */
import fs from 'node:fs'; import vm from 'node:vm';
const rd = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const kel = rd('js/ukk-kelola.js');
const ambil = (awal, akhir) => { const a = kel.indexOf(awal), b = kel.indexOf(akhir, a); if (a < 0 || b < 0) throw new Error('potongan tidak ada: ' + awal); return kel.slice(a, b); };
const ctx = { console, schNama: () => '', schEf: () => ({}), document: { addEventListener() {} }, esc: (s) => String(s),
  FORM_UKK: {}, KELAS: { XII: { fase: 'F', judul: 'XII' } }, uoNorm: (o) => o || { mode: 'tanpa' }, uoCek: () => '', UKK_MAXITEM: 30, UKK_MAXBYTES: 450 * 1024,
  S: { user: { id: 'u1', username: 'a1' }, users: [], results: [] }, isStaff: () => false, ukkT: (v) => (v ? Date.parse(v) : 0), ukkFmt: (v) => v,
  hasRole: (u, r) => (u.roles || []).includes(r), schAkunOk: () => true };
vm.createContext(ctx);
vm.runInContext(rd('js/data.js'), ctx); vm.runInContext(rd('js/ukk-aturan.js'), ctx);
vm.runInContext(ambil('var UKK_KID_RE', 'function ukkRebuild') + ambil('function ukkDocFromJob', '/* ---------- ') .split('function ukkValidateDoc')[0], ctx);
vm.runInContext(ambil('function ukkValidateDoc', '\n}\n') + '\n}\n', ctx);
vm.runInContext(ambil('function ukkTampil', 'function ukkKunci(j)') + 'function ukkKunci(j){if(isStaff()||!j||!j.cfg)return \'\';return ukkKunciUntuk(j,0,S.user?S.user.id:\'\')}', ctx);
vm.runInContext(ambil('function ukkPesRoster', 'function ukkAtur('), ctx);
let ok = 0, bad = 0; const T = (n, c) => { c ? ok++ : (bad++, console.log('GAGAL', n)); };
const R = (s) => vm.runInContext(s, ctx);

const base = R("jobById('UKK-1')");
const doc = R('ukkDocFromJob')(base);
const mk = (o) => R('ukkMakeJob')(Object.assign(JSON.parse(JSON.stringify(doc)), o), base);

T('dokumen dari unit bawaan membawa pes kosong', Array.isArray(doc.pes) && doc.pes.length === 0);
T('unit tanpa kolom pes dibaca sebagai daftar kosong', mk({ pes: undefined }).cfg.pes.length === 0);
T('daftar pes ikut ke cfg unit', mk({ mode: 'ujian', pes: ['u1', 'u2'] }).cfg.pes.join() === 'u1,u2');
T('nilai bukan teks dibuang dari pes', mk({ mode: 'ujian', pes: ['u1', 5, '', null] }).cfg.pes.join() === 'u1');

const ujian = (pes) => mk({ mode: 'ujian', pes, status: 'published', active: true });
T('Ujian: siswa yang ditunjuk boleh mulai', R('ukkKunci')(ujian(['u1'])) === '');
T('Ujian: siswa yang tidak ditunjuk ditolak', /ditunjuk/.test(R('ukkKunci')(ujian(['u2']))));
T('Ujian: daftar kosong menolak semua siswa', /ditunjuk/.test(R('ukkKunci')(ujian([]))));
T('Latihan: tidak dibatasi walau daftar kosong', R('ukkKunci')(mk({ mode: 'latihan', pes: [], status: 'published', active: true })) === '');
T('Latihan: tidak dibatasi walau akun tidak ditunjuk', R('ukkKunci')(mk({ mode: 'latihan', pes: ['u2'], status: 'published', active: true })) === '');
T('pratinjau guru (used=null) tidak terkena pembatasan', R('ukkKunciUntuk')(ujian([]), null, 'u1') === '');
T('unit tersembunyi tetap menampilkan pesan belum dibuka', /belum dibuka/.test(R('ukkKunci')(mk({ mode: 'ujian', pes: ['u1'], status: 'draft', active: false }))));
T('jadwal belum dibuka lebih dulu daripada pesan ditunjuk', /Belum dibuka/.test(R('ukkKunci')(mk({ mode: 'ujian', pes: [], status: 'published', active: true, buka: '2999-01-01T00:00' }))));
T('kesempatan habis tetap berlaku untuk siswa yang ditunjuk', /Kesempatan ujian habis/.test(R('ukkKunciUntuk')(ujian(['u1']), 1, 'u1') || R('ukkKunciUntuk')(mk({ mode: 'ujian', pes: ['u1'], maxTry: 1, status: 'published', active: true }), 1, 'u1')));
T('akun tanpa id ditolak pada Ujian', /ditunjuk/.test(R('ukkKunciUntuk')(ujian(['u1']), 0, '')));
T('id dibandingkan sebagai teks', R('ukkDitunjuk')(ujian(['123']), 123) === true);

const v = (o) => R('ukkValidateDoc')(Object.assign(JSON.parse(JSON.stringify(doc)), { status: 'draft' }, o));
T('validasi: dokumen tanpa pes lolos', !v({ pes: undefined }));
T('validasi: pes sah lolos', !v({ pes: ['u1', 'u2'] }));
T('validasi: pes bukan daftar ditolak', /ditunjuk/.test(v({ pes: 'u1' })));
T('validasi: elemen bukan teks ditolak', /ditunjuk/.test(v({ pes: [1] })));
T('validasi: elemen terlalu panjang ditolak', /ditunjuk/.test(v({ pes: ['x'.repeat(65)] })));
T('validasi: lebih dari batas ditolak', /ditunjuk/.test(v({ pes: Array.from({ length: 501 }, (_, i) => 'u' + i) })));
T('validasi: tepat di batas lolos', !v({ pes: Array.from({ length: 500 }, (_, i) => 'u' + i) }));

// daftar siswa untuk dipilih
ctx.S.users = [
  { id: 'b', nama: 'Budi', kelas: 'XII', roles: ['siswa'] }, { id: 'a', nama: 'Ani', kelas: 'XII', roles: ['siswa'] },
  { id: 'c', nama: 'Citra', kelas: 'XI', roles: ['siswa'] }, { id: 'd', nama: 'Dedi', kelas: 'XII', roles: ['siswa'], aktif: false }, { id: 'g', nama: 'Guru', kelas: 'XII', roles: ['guru'] }];
const ros = R('ukkPesRoster')({ kelas: 'XII' });
T('daftar pilihan: hanya siswa aktif kelas unit, urut nama', ros.map((u) => u.id).join() === 'a,b');
const j = ujian(['a']), html = R('ukkPesHtml')(j, { pes: ['a'] });
T('panel: menampilkan hitungan ditunjuk', /1 dari 2 siswa ditunjuk/.test(html));
T('panel: siswa terpilih tercentang', /data-ukm-p="a" checked/.test(html) && !/data-ukm-p="b" checked/.test(html));
T('panel: peringatan bila kosong', /Belum ada siswa yang ditunjuk/.test(R('ukkPesHtml')(j, { pes: [] })));
console.log(`${ok} lulus, ${bad} gagal`); process.exit(bad ? 1 : 0);

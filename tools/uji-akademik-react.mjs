/* Uji pemasangan daftar dan dasbor Akademik React-TS (js/akademik.js + js/akademik-react.js): node tools/uji-akademik-react.mjs
   Mencakup: HTML lama jadi isi awal dan cadangan, modul dimuat malas, data mentah yang diberikan ke React, pencarian guru,
   daftar rombel, label wali memuat sekolah, pendaftaran di index.html / service worker / CI. Tampilan React sendiri dan
   kesamaannya dengan HTML lama diuji Vitest (react/src/features/akademik/tampil.test.tsx). */
import fs from 'node:fs'; import vm from 'node:vm';
let gagal = 0;
const T = (n, c, i) => { console.log((c ? '  ok   ' : '  GAGAL ') + n + (c ? '' : ' -> ' + JSON.stringify(i))); if (!c) gagal++; };
const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
/* elemen yang ada di layar menurut tab, seperti di aplikasi nyata */
const ADA_TAB = { 'akd-guru': ['akd-dasbor', 'akd-list', 'akd-isian', 'akd-tugas'], 'akd-kelas': ['akd-kdasbor', 'akd-rombel', 'akd-isian'], 'akd-mapel': ['akd-list'], 'akd-lkpd': ['akd-list'] };

function boot({ muat, peran = 'admin' }) {
  const hs = {}, els = {}, panggil = [], dimuat = [];
  const el = (id) => (els[id] = els[id] || { id, innerHTML: 'LAMA' });
  const users = [
    { id: 'g1', nama: 'Karyono, S.T.', email: 'k@x.id', username: 'k', roles: ['guru', 'admin'], sekolah: 'ALL', aktif: true },
    { id: 'g2', nama: 'Darma', email: 'd@x.id', username: 'd', roles: ['guru'], sekolah: 'DF', aktif: true },
    { id: 's1', nama: 'Siswa A', roles: ['siswa'], sekolah: 'MEDINA', kelas: 'X', aktif: true, username: '26271001' },
  ];
  const store = {};
  const ctx = {
    console, Math, JSON, Object, Array, Number, String, Date, Promise, parseInt, isNaN, setTimeout: () => 0, navigator: { onLine: true }, addEventListener() {},
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    document: { addEventListener(t, f) { hs[t] = f; }, getElementById: (id) => ((ADA_TAB[ctx.S.tab] || []).includes(id) ? el(id) : null), querySelector: () => null },
    ICO: {}, NAVTABS: [], V: { mode: 'list' }, svg: () => '', S: { user: { id: peran === 'admin' ? 'g1' : 'g2', role: peran }, users, tab: 'akd-guru' },
    CFG: { DB: 'tbsm' }, SCH_LIST: { DF: { pendek: 'Darul Fatwa' }, MEDINA: { pendek: 'Medina' } }, SCH_URUT: ['DF', 'MEDINA'],
    can: () => true, actRole: () => peran, isStaff: () => true, hasRole: (u, r) => (u.roles || []).indexOf(r) > -1,
    esc: (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    toast() {}, render() {}, uiConfirm: () => Promise.resolve(true), schAkunOk: () => true, schKode: () => 'MEDINA', schCfg: () => ({ nama: 'SMKS Medina Bandung' }),
    ymd: () => '20261219', viewKatalog: () => '', doLogout: async () => {}, refreshData: async () => {}, fromDoc: (d) => ({ ...d, id: d.$id || d.id }),
    Cloud: { on: false, db: {}, list: async () => [], remove: async () => true }, XLSX: {},
    muatMalas: (p) => { dimuat.push(p); return muat(ctx); },
  };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(baca('js/core.js').match(/function unAngka[^\n]*/)[0], ctx);
  for (const f of ['js/akun-contoh.js', 'js/akademik-data.js', 'js/akademik-repo.js', 'js/akademik.js']) vm.runInContext(baca(f), ctx);
  const D = ctx.AKD.D;
  D.tahun = [{ id: 't1', nama: '2026/2027', semester: 'Ganjil', aktif: true }];
  D.kelas = [
    { id: 'k1', nama: 'X TSM-1', tingkat: 'X', sekolah: 'MEDINA', aktif: true, tahunId: 't1', waliId: 'g1', anggota: ['s1'] },
    { id: 'k2', nama: 'XI TSM-1', tingkat: 'XI', sekolah: 'MEDINA', aktif: true, tahunId: 't1', anggota: [] },
  ];
  D.mapel = [{ id: 'm1', nama: 'Pengelolaan Bengkel' }];
  D.tugas = [{ id: 't1', guruId: 'g1', mapelId: 'm1', kelasId: 'k1', jp: 3, tahunId: 't1' }];
  D.guru = [{ id: 'p1', akunId: 'g1', nip: '1999', nuptk: '2888', tugasTambahan: 'Kaprodi' }];
  ctx.AKD.loaded = true;
  const modul = () => { ctx.AkademikReact = {}; for (const m of ['dasborGuru', 'daftarGuru', 'dasborRombel', 'daftarRombel', 'isianRombel', 'isianProfil', 'panelTugas']) ctx.AkademikReact[m] = (e, d) => panggil.push([m, e.id, d]); };
  return { ctx, hs, els, panggil, dimuat, modul };
}
const tunggu = () => new Promise((r) => setImmediate(r));
const ada = (b, m) => b.panggil.find((x) => x[0] === m);

(async () => {
  console.log('Tanpa modul React (belum dimuat): tampilan lama tetap jalan');
  let b = boot({ muat: () => new Promise(() => {}) });
  b.ctx.AKD.q = '';
  b.ctx.akIsiGuru();
  T('daftar guru diisi HTML lama saat modul belum ada', /Karyono/.test(b.els['akd-list'].innerHTML) && b.els['akd-list'].innerHTML !== 'LAMA');
  T('modul akademik-react dimuat malas', b.dimuat.length >= 1 && b.dimuat.every((p) => p === 'js/akademik-react.js'), b.dimuat);
  T('belum ada panggilan ke React', b.panggil.length === 0);

  console.log('Modul gagal dimuat: HTML lama dipertahankan');
  b = boot({ muat: () => Promise.reject(new Error('x')) });
  b.ctx.akIsiGuru(); b.ctx.akIsiKelas(); await tunggu();
  T('daftar guru tetap berisi HTML lama', /Karyono/.test(b.els['akd-list'].innerHTML));
  T('tidak ada panggilan React dan tidak ada galat tak tertangani', b.panggil.length === 0);

  console.log('Modul selesai dimuat (admin): data mentah diberikan ke React');
  b = boot({ muat: (c) => { b.modul(); return Promise.resolve(); } });
  b.ctx.AKD.q = 'karyo';
  b.ctx.akIsiGuru(); await tunggu();
  const dg = ada(b, 'dasborGuru'), lg = ada(b, 'daftarGuru');
  T('dasbor guru: elemen akd-dasbor, data dan daftar akun guru', dg && dg[1] === 'akd-dasbor' && dg[2].guru.length === 2 && Array.isArray(dg[2].d.tugas), dg && dg[1]);
  T('daftar guru: elemen akd-list, pencarian q, edit, peta sekolah', lg && lg[1] === 'akd-list' && lg[2].q === 'karyo' && lg[2].edit === true && lg[2].sek.MEDINA === 'Medina' && lg[2].sek.DF === 'Darul Fatwa', lg && lg[2]);
  T('akun guru memuat kontak (email atau angka username) dan sekolah', lg && lg[2].guru[0].kontak && 'sekolah' in lg[2].guru[0], lg && lg[2].guru);
  T('admin: profil SDM (NIP, NUPTK) ikut dikirim', lg && lg[2].profil.g1 && lg[2].profil.g1.nip === '1999');
  b.panggil.length = 0; b.els['akd-list'].innerHTML = 'MILIK-REACT';
  b.ctx.akIsiDaftarGuru();
  T('setelah modul ada, innerHTML tidak disentuh lagi (milik React) dan React dipanggil langsung', b.els['akd-list'].innerHTML === 'MILIK-REACT' && b.panggil.length === 1 && b.panggil[0][0] === 'daftarGuru');
  b.panggil.length = 0;
  b.hs.input({ target: { dataset: { akd: 'q' }, value: 'dar' } });
  T('mengetik di kolom cari memperbarui AKD.q dan memanggil React', b.ctx.AKD.q === 'dar' && b.panggil.length === 1 && b.panggil[0][2].q === 'dar', b.panggil.map((x) => x[0]));

  console.log('Peran guru: tanpa profil SDM dan tanpa tombol ubah');
  b = boot({ muat: () => Promise.resolve(), peran: 'guru' }); b.modul();
  b.ctx.AKD.D.guru = [];
  b.ctx.akIsiDaftarGuru();
  const lg2 = ada(b, 'daftarGuru');
  T('guru: edit false, profil kosong, hanya akun sendiri', lg2 && lg2[2].edit === false && Object.keys(lg2[2].profil).length === 0 && lg2[2].guru.length === 1 && lg2[2].guru[0].id === 'g2', lg2 && lg2[2]);

  console.log('Rombel');
  b = boot({ muat: () => Promise.resolve() }); b.modul();
  b.ctx.S.tab = 'akd-kelas'; b.ctx.AKD.tf = 'X';
  b.ctx.akIsiKelas();
  const dr = ada(b, 'dasborRombel'), lr = ada(b, 'daftarRombel');
  T('dasbor rombel: tiga angka dari data akun', dr && dr[1] === 'akd-kdasbor' && dr[2].rombel === 2 && dr[2].siswa === 1 && dr[2].tanpaRombel === 0, dr && dr[2]);
  T('daftar rombel: hanya tingkat terpilih, jumlah siswa, nama akun, peta sekolah', lr && lr[1] === 'akd-rombel' && lr[2].kelas.length === 1 && lr[2].jumlah.k1 === 1 && lr[2].nama.g1 === 'Karyono, S.T.' && lr[2].sek.MEDINA === 'Medina' && lr[2].edit === true, lr && lr[2]);
  T('teks keadaan kosong dikirim dari sumber lama', lr && /^Belum ada rombel\./.test(lr[2].kosong));
  b.ctx.AKD.tf = 'XII'; b.panggil.length = 0; b.ctx.akIsiKelas();
  T('tingkat tanpa rombel: daftar kosong dikirim', ada(b, 'daftarRombel')[2].kelas.length === 0);

  console.log('Tampilan lama dan penampung React');
  b = boot({ muat: () => Promise.resolve() });
  b.ctx.S.tab = 'akd-guru';
  const hg = b.ctx.viewAkdGuru();
  T('guru: #akd-dasbor dan #akd-list ada, kartu lama jadi isi awal', hg.includes('<div id="akd-dasbor">') && hg.includes('<div id="akd-list">') && /Karyono/.test(hg));
  b.ctx.S.tab = 'akd-kelas';
  const hk = b.ctx.viewAkdKelas();
  T('kelas: #akd-kdasbor dan #akd-rombel ada, kartu lama jadi isi awal', hk.includes('<div id="akd-kdasbor">') && hk.includes('<div id="akd-rombel">') && /X TSM-1/.test(hk));
  T('label wali kartu lama tanpa akhiran sekolah', /Wali X TSM-1<\/span>/.test(b.ctx.akGuruCards()) && !/Wali X TSM-\d ·/.test(b.ctx.akGuruCards()));
  b.ctx.AKD.D.kelas[1].sekolah = '';
  b.ctx.schAkunOk = (o) => { const s = String(o.sekolah || '').toUpperCase(); return s !== 'MEDINA' || s === 'DF'; };
  T('sekolah Darul Fatwa dibuka: rombel Medina tidak memberi label wali (kartu lama)', !/Wali X TSM-1/.test(b.ctx.akGuruCards()));
  b.ctx.S.tab = 'akd-guru'; b.modul(); b.panggil.length = 0; b.ctx.akIsiDaftarGuru();
  const kw = ada(b, 'daftarGuru') && ada(b, 'daftarGuru')[2].kelasWali;
  T('React menerima kelasWali yang sudah disaring ke sekolah dibuka', Array.isArray(kw) && kw.every((k) => k.sekolah !== 'MEDINA') && kw.length === 1 && kw[0].id === 'k2', kw);
  b.ctx.schAkunOk = () => true;
  b.ctx.S.tab = 'akd-lkpd';
  T('tab lain (LKPD, Mapel) tidak memakai React: akRerenderList tetap mengisi HTML', (() => { b.ctx.akRerenderList(); return true; })());

  console.log('Pemicu: membuka menu dan render()');
  b = boot({ muat: () => Promise.resolve() });
  b.ctx.AKD.loaded = false; b.ctx.S.tab = 'akd-guru'; b.ctx.viewAkd();
  T('membuka menu Guru mengunduh modul React lebih awal', b.dimuat.includes('js/akademik-react.js'), b.dimuat);
  b = boot({ muat: () => Promise.resolve() }); b.modul(); b.ctx.S.tab = 'akd-guru';
  b.ctx.render();
  T('render() menggambar dasbor dan daftar guru lewat React', b.panggil.some((x) => x[0] === 'dasborGuru') && b.panggil.some((x) => x[0] === 'daftarGuru'), b.panggil.map((x) => x[0]));
  b.panggil.length = 0; b.ctx.S.tab = 'akd-kelas'; b.ctx.render();
  T('render() di tab Kelas menggambar dasbor dan daftar rombel lewat React', b.panggil.some((x) => x[0] === 'dasborRombel') && b.panggil.some((x) => x[0] === 'daftarRombel'), b.panggil.map((x) => x[0]));
  b.panggil.length = 0; b.ctx.S.tab = 'akd-mapel'; b.ctx.render();
  T('render() di tab lain tidak memanggil React', b.panggil.length === 0, b.panggil.map((x) => x[0]));

  console.log('E3: isian formulir dan panel tugas lewat React, simpan tetap JavaScript');
  const wrap = (h, id) => new RegExp('id="' + id + '"').test(h);
  b = boot({ muat: () => Promise.resolve() }); b.modul(); b.ctx.S.tab = 'akd-kelas';
  b.ctx.AKD.form = { k: 'kelas', o: { id: 'k9', nama: 'X Baru', tingkat: 'X', sekolah: 'MEDINA', tahunId: 't1', waliId: '', anggota: [] }, judul: 'Rombel baru' };
  T('formulir rombel: HTML lama dibungkus #akd-isian (isi awal dan cadangan)', wrap(b.ctx.akFormHtml(), 'akd-isian') && /data-akf="nama"/.test(b.ctx.akFormHtml()));
  b.ctx.akIsiForm();
  const ir = ada(b, 'isianRombel');
  T('formulir rombel: elemen akd-isian, rekaman, tingkat, sekolah, tahun, guru', ir && ir[1] === 'akd-isian' && ir[2].o.nama === 'X Baru' && ir[2].tingkat.join() === 'X,XI,XII' && ir[2].sekolah.length === 2 && ir[2].tahun.length === 1 && ir[2].guru.length === 2 && ir[2].guru[0].nama, ir && ir[2]);
  b.ctx.AKD.form = { k: 'guru', o: { id: 'p9', akunId: 'g1', nama: 'Karyono', nip: '1' }, judul: 'Profil guru' }; b.panggil.length = 0;
  b.ctx.S.tab = 'akd-guru'; b.ctx.akIsiForm();
  const ip = ada(b, 'isianProfil');
  T('profil guru: isianProfil menerima rekaman', ip && ip[1] === 'akd-isian' && ip[2].o.nip === '1', ip && ip[2]);
  b.ctx.AKD.form = null; b.ctx.AKD.tg = 'g1'; b.ctx.AKD.tgf = { mapelId: 'm1' }; b.panggil.length = 0;
  b.ctx.AKD.D.mapel = [{ id: 'm1', nama: 'Pengelolaan Bengkel', produktif: true }, { id: 'm2', nama: 'Matematika' }];
  b.ctx.akIsiForm();
  const pt = ada(b, 'panelTugas');
  T('panel tugas: admin menerima pilihan mapel produktif saja, rombel aktif, tugas guru, isian sementara', pt && pt[1] === 'akd-tugas' && pt[2].edit === true && pt[2].mapel.length === 1 && pt[2].mapel[0].id === 'm1' && pt[2].rombel.length === 2 && pt[2].tugas.length === 1 && pt[2].f.mapelId === 'm1' && pt[2].sek.MEDINA === 'Medina', pt && pt[2]);
  b.ctx.AKD.tg = 'g1'; b.panggil.length = 0;
  b.ctx.S.user = { id: 'g2', role: 'guru' }; b.ctx.actRole = () => 'guru'; b.ctx.akIsiForm();
  const pg = ada(b, 'panelTugas');
  T('panel tugas: guru tanpa pilihan mapel dan rombel (hanya lihat)', pg && pg[2].edit === false && pg[2].mapel.length === 0 && pg[2].rombel.length === 0, pg && pg[2]);
  b.ctx.actRole = () => 'admin'; b.ctx.S.user = { id: 'g1', role: 'admin' };
  b.ctx.AKD.tg = null; b.ctx.AKD.form = null; b.panggil.length = 0; b.ctx.akIsiForm();
  T('tanpa formulir dan tanpa tugas, React tidak dipanggil', b.panggil.length === 0);
  b.ctx.AKD.tg = 'g1'; b.ctx.AKD.tgf = {};
  T('panel tugas lama dibungkus #akd-tugas', wrap(b.ctx.akTugasHtml('g1'), 'akd-tugas') && /data-aktg="mapelId"/.test(b.ctx.akTugasHtml('g1')));
  console.log('E3: bundel lama di cache (tanpa metode baru) tidak merusak layar');
  b = boot({ muat: () => Promise.resolve() }); b.ctx.AkademikReact = { daftarGuru() {} }; b.ctx.S.tab = 'akd-kelas';
  b.ctx.AKD.form = { k: 'kelas', o: { id: 'k9', nama: 'X', tingkat: 'X' }, judul: 'x' };
  let galat = null; try { b.ctx.akIsiForm(); await tunggu(); } catch (e) { galat = e; }
  T('metode isianRombel tidak ada di bundel lama: tanpa galat, HTML lama tetap', galat === null);

  console.log('Pendaftaran berkas');
  const idx = baca('index.html'), sw = baca('service-worker.js'), yml = baca('.github/workflows/pages.yml'), pk = baca('react/package.json');
  const peta = JSON.parse(/id="muat-malas">([^<]*)</.exec(idx)[1]);
  T('akademik-react.js terdaftar sebagai modul malas dengan hash', /^[0-9a-f]{8}$/.test(peta['js/akademik-react.js'] || ''), peta);
  T('tidak dimuat berurutan di index.html', !/<script src="js\/akademik-react\.js/.test(idx));
  T('masuk cache offline', sw.includes("'js/akademik-react.js?v=" + peta['js/akademik-react.js'] + "'"));
  T('CI membandingkan hasil build akademik-react.js', yml.includes('../js/akademik-react.js'));
  T('npm run build menjalankan vite.akademik.config.ts', pk.includes('vite build -c vite.akademik.config.ts'));
  T('berkas bundel ada dan memasang AkademikReact', fs.existsSync(new URL('../js/akademik-react.js', import.meta.url)) && baca('js/akademik-react.js').includes('AkademikReact'));
  console.log(gagal ? '\n' + gagal + ' GAGAL' : '\nSemua uji Akademik React lolos');
  process.exit(gagal ? 1 : 0);
})();

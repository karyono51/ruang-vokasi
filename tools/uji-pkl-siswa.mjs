/* Uji layar siswa PKL (React-TS): node tools/uji-pkl-siswa.mjs
   Mencakup: aturan periode (absen di luar periode penempatan dan data uji admin tampil di riwayat tetapi tidak dihitung Hadir),
   bentuk data layar siswa dan formulir absen, sesi absen baru, pemuat modul (js/pkl-siswa-react.js), dan berkas bundel. */
import { pklSemua } from './_ts-pkl.mjs';
import fs from 'node:fs'; import vm from 'node:vm';
let pass = 0, fail = 0;
const T = (n, c, i) => { if (c) pass++; else fail++; console.log((c ? '  ok   ' : '  GAGAL ') + n + (c ? '' : ' ' + JSON.stringify(i))); };
const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const USERS = [
  { id: 'g1', nama: 'Pak Guru', peran: 'guru', sekolah: 'MEDINA' },
  { id: 's1', nama: 'Ani', peran: 'siswa', kelas: 'XII', sekolah: 'MEDINA' },
  { id: 's2', nama: 'Budi', peran: 'siswa', kelas: 'XII', sekolah: 'MEDINA' },
  { id: 'a1', nama: 'Admin', peran: 'admin', sekolah: 'ALL' },
];
function boot(opt = {}) {
  const hs = {}, log = { toast: [], create: [], update: [], remove: [], list: [], render: 0, conf: 0 }, store = {}, dbDocs = (opt.docs || []).slice();
  const peran = opt.peran || 'guru', me = opt.me || (peran === 'siswa' ? USERS[1] : USERS[0]);
  const el = () => ({ appendChild() {}, remove() {}, addEventListener() {}, setAttribute() {}, style: {} });
  const ctx = {
    console, navigator: { onLine: true }, Math, JSON, Object, Array, Number, String, Date, Promise, parseInt, setTimeout: () => 0, clearTimeout: () => {}, Image: function () {}, URL: {},
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    document: { addEventListener(t, f) { (hs[t] = hs[t] || []).push(f); }, getElementById: () => null, querySelector: () => null, createElement: el, head: el(), body: el() },
    window: { addEventListener() {} }, ICO: { chev: '', camera: '' }, NAVTABS: [], svg: () => '',
    S: { tab: 'pkl', user: me, users: USERS.slice() }, CFG: { DB: 'tbsm' }, Appwrite: { Query: { equal: (k, v) => 'equal:' + k + ':' + v } },
    hasRole: (u, r) => String(u.peran).split(',').includes(r), actRole: () => peran, isLihat: () => peran === 'kepsek' || peran === 'pengawassek', isStaff: () => peran !== 'siswa',
    schKode: () => 'MEDINA', schAkunOk: () => true,
    esc: (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    toast: (m) => log.toast.push(m), uid: () => 'loc' + (ctx._n = (ctx._n || 0) + 1), _n: 0, ymd: () => '2026-11-26',
    render: () => { log.render++; }, viewKatalog: () => 'katalog', uiConfirm: async () => { log.conf++; return true; },
    Cloud: { on: !!opt.cloud, remove: async (c, id) => { log.remove.push([c, id]); return true; },
      list: async (col, extra) => { log.list.push([col, extra]); return dbDocs.filter((d) => d._col === col).map((d) => ({ ...d })); },
      db: { createDocument: async (db, col, id, doc) => { log.create.push({ col, id, doc }); dbDocs.push({ $id: id, _col: col, ...doc }); },
        updateDocument: async (db, col, id, doc) => { log.update.push({ col, id, doc }); } } },
    XLSX: null, ...(opt.ctx || {}),
  };
  vm.createContext(ctx);
  vm.runInContext(baca('js/akun-contoh.js') + '\n' + baca('js/komponen.js') + '\n' + (baca('js/pkl-inti.js')+'\n'+baca('js/pkl-layar-react.js')+'\n'+pklSemua()) + '\n;this.PK=PK;', ctx);
  const klik = (act, d = {}) => hs.click.forEach((f) => f({ target: { closest: () => ({ dataset: { act, ...d } }) } }));
  return { ctx, log, hs, store, dbDocs, klik };
}
const tempat = (o = {}) => ({ id: 't1', nama: 'PT Maju Motor', alamat: 'Jl. Soekarno-Hatta 1', kota: 'Bandung', instruktur: 'Pak Dedi', instrTelp: '0812', kuota: 2, lat: -6.9175, lng: 107.6191, radius: 200, pks: '012/PKS', pksSelesai: '2027-12-31', sekolah: 'MEDINA', dibuatOleh: 'g1', r: 1, d: 0, ...o });
const tugas = (o = {}) => ({ id: 'g1x', sid: 's1', nama: 'Ani', kelas: 'XII', tempatId: 't1', guruId: 'g1', mulai: '2026-11-02', selesai: '2027-05-02', status: 'aktif', sekolah: 'MEDINA', r: 1, d: 0, ...o });

const abs = (o = {}) => ({ id: 'a' + Math.random().toString(36).slice(2, 8), sid: 's1', nama: 'Ani', tanggal: '2026-11-22', jam: '08:00', tipe: 'masuk', lokasi: 'ya', ts: Date.parse((o.tanggal || '2026-11-22') + 'T08:00:00'), r: 1, d: 0, ...o });
function siswa(tg, absen, opt = {}) {
  const b = boot({ peran: 'siswa', ...opt }), x = b.ctx;
  x.PK.D.tempat.push(tempat()); x.PK.D.tugas.push(tugas(tg)); x.PK.D.absen.push(...absen);
  return { b, x };
}

(async () => {
  console.log('Aturan periode: riwayat memuat semua, hitungan Hadir hanya dalam periode');
  {
    const { x } = siswa({ mulai: '2026-11-20', selesai: '' }, [abs({ tanggal: '2026-11-10' }), abs({ tanggal: '2026-11-22' }), abs({ tanggal: '2026-11-23', uji: true, cat: 'Uji coba admin' })]);
    const d = x.pkSiswaData(), r = x.pkRekap('s1'), per = Object.fromEntries(d.riwayat.map((a) => [a.tanggal, a]));
    T('absen sebelum Mulai PKL tampil di riwayat tetapi bertanda luar periode', per['2026-11-10'] && per['2026-11-10'].luarPeriode === true, d.riwayat);
    T('absen dalam periode tidak bertanda', per['2026-11-22'] && per['2026-11-22'].luarPeriode === false && per['2026-11-22'].uji === false);
    T('data uji admin bertanda uji dan bukan luar periode', per['2026-11-23'] && per['2026-11-23'].uji === true && per['2026-11-23'].luarPeriode === false);
    T('Hadir hanya menghitung yang dalam periode dan bukan uji (selaras pkRekap)', r.hadir === 1 && d.rekap.hadir === 1, [r, d.rekap]);
    T('rekap memuat jumlah absen tidak dihitung dan tanggal mulai untuk keterangan di layar', d.rekap.luarPeriode === 1 && d.rekap.mulai === '2026-11-20' && d.rekap.selesai === '');
    T('konsisten: jumlah baris dihitung = Hadir (satu absen masuk per hari)', d.riwayat.filter((a) => !a.luarPeriode && !a.uji && a.tipe === 'Masuk').length === d.rekap.hadir);
  }
  {
    // penyebab "Hadir 0": penempatan dimulai setelah semua absen (mis. Penempatan cepat bawaan = hari ini)
    const { x } = siswa({ mulai: '2026-11-26', selesai: '' }, [abs({ tanggal: '2026-11-25' }), abs({ tanggal: '2026-11-25', tipe: 'pulang', jam: '16:00' })]);
    const d = x.pkSiswaData();
    T('semua absen sebelum Mulai PKL: Hadir 0 tetapi layar menjelaskan (2 absen tidak dihitung)', d.rekap.hadir === 0 && d.rekap.luarPeriode === 2 && d.riwayat.every((a) => a.luarPeriode), d.rekap);
  }
  {
    const { x } = siswa({ mulai: '2026-11-02', selesai: '2026-11-25' }, [abs({ tanggal: '2026-11-26' }), abs({ tanggal: '2026-11-24' })]);
    const d = x.pkSiswaData(), p = Object.fromEntries(d.riwayat.map((a) => [a.tanggal, a]));
    T('absen setelah Selesai PKL ikut bertanda luar periode; sebelum selesai tidak', p['2026-11-26'].luarPeriode === true && p['2026-11-24'].luarPeriode === false && d.rekap.selesai === '2026-11-25', d.riwayat);
  }
  {
    const { x } = siswa({ mulai: '', selesai: '' }, [abs({ tanggal: '2026-10-01' })]);
    const d = x.pkSiswaData();
    T('tanpa tanggal mulai: semua absen dihitung dan tidak ada tanda luar periode', d.rekap.hadir === 1 && d.rekap.luarPeriode === 0 && d.riwayat[0].luarPeriode === false && d.rekap.mulai === '');
  }

  console.log('Data layar siswa');
  {
    const { x } = siswa({ mulai: '2026-11-02' }, [abs({ tanggal: '2026-11-26', tipe: 'masuk', jam: '08:05' }), abs({ tanggal: '2026-11-26', tipe: 'izin', jam: '09:00', lokasi: '?', r: 0, cat: 'Surat dokter' })]);
    x.PK.D.jurnal.push({ id: 'j1', sid: 's1', tanggal: '2026-11-26', unit: 'Servis', uraian: 'Ganti oli', ts: Date.now(), r: 1 }, { id: 'j2', sid: 's1', tanggal: '2026-11-25', unit: 'Tune up', uraian: 'Busi', verif: 'keduanya', cat: 'Bagus', ts: Date.now(), r: 0 }, { id: 'j3', sid: 's2', tanggal: '2026-11-26', unit: 'Lain', uraian: 'x', ts: Date.now(), r: 1 });
    const d = x.pkSiswaData();
    T('penempatan: nama tempat, alamat gabungan, instruktur, hari kerja, guru, periode', d.tempat.nama === 'PT Maju Motor' && d.tempat.alamat === 'Jl. Soekarno-Hatta 1, Bandung' && d.tempat.instruktur === 'Pak Dedi' && d.tempat.instrTelp === '0812' && /Senin/.test(d.tempat.hari) && d.guru === 'Pak Guru' && d.periode === '2 Nov 2026 s.d. 2 Mei 2027', d);
    T('hari ini: chip hanya untuk jenis yang sudah diabsen', d.hariIni.tanggal === '2026-11-26' && d.hariIni.chips.map((c) => c.label + ' ' + c.jam).join('|') === 'Masuk 08:05|Izin 09:00', d.hariIni);
    T('riwayat: lokasi di lokasi / tanpa penanda, catatan, penanda belum terkirim', d.riwayat.find((a) => a.tipe === 'Masuk').lokasi[1] === 'Di lokasi' && d.riwayat.find((a) => a.tipe === 'Izin').lokasi === null && d.riwayat.find((a) => a.tipe === 'Izin').terkirim === false && d.riwayat.find((a) => a.tipe === 'Izin').cat === 'Surat dokter');
    T('jurnal: hanya milik siswa, label diketahui, tombol Ubah hanya bila belum diketahui', d.jurnal.length === 2 && d.jurnal.find((j) => j.id === 'j1').bolehUbah === true && d.jurnal.find((j) => j.id === 'j2').bolehUbah === false && d.jurnal.find((j) => j.id === 'j2').diketahui === 'instruktur dan guru' && d.jurnal.find((j) => j.id === 'j2').terkirim === false, d.jurnal);
    T('jurnal terbaru lebih dulu', d.jurnal[0].id === 'j1');
    T('data dapat diserialkan (tanpa fungsi atau siklus) untuk komponen', JSON.parse(JSON.stringify(d)).tempat.nama === 'PT Maju Motor');
  }
  {
    const b = boot({ peran: 'siswa' }), x = b.ctx; x.PK.D.tempat.push(tempat());
    const d = x.pkSiswaData();
    T('belum ditempatkan: tanpa tempat, absen hari ini, dan rekap; pesan menyebut daftar tempat (bawaan)', d.tempat === null && d.hariIni === null && d.rekap === null && /belum ditempatkan/.test(d.belum) && /daftar tempat ada di bawah/.test(d.belum), d);
    x.PK.D.setelan.push({ daftar: 'tidak' });
    T('pesan belum ditempatkan tanpa kalimat daftar bila daftar disembunyikan', !/daftar tempat ada di bawah/.test(x.pkSiswaData().belum));
  }
  {
    const { x } = siswa({}, []);
    const v = x.pkSiswaView();
    T('pkSiswaView: tindakan hari ini di atas pesan dan pengingat (v100)', v.indexOf('id="pk-siswa"') > -1 && v.indexOf('id="pk-siswa"') < v.indexOf('id="pk-ingat"'), v.slice(0, 200));
  }

  console.log('Formulir absen');
  {
    const { x } = siswa({}, []);
    x.PK.mode = 'absen'; x.PK.f = { tipe: 'masuk', foto: '', cat: '' }; x.PK.msg = '';
    let f = x.pkAbsenFormData();
    T('masuk: label catatan opsional, tombol Ambil selfie, tanpa pesan', f.tipe === 'masuk' && /opsional/.test(f.labelCat) && f.tombol === 'Ambil selfie' && f.pesan === '' && f.foto === '', f);
    T('lokasi belum terbaca: teks bawaan dan tanpa jarak', f.lokasi === 'Lokasi belum terbaca.' && f.jarak === null);
    T('zona tempat PKL diumumkan untuk absen masuk (tolak bawaan, tempat berkoordinat, radius 200 m)', /hanya diterima di dalam zona tempat PKL \(radius 200 m\)/.test(f.zona) && /masuk/.test(f.zona), f.zona);
    x.PK.gpsMsg = 'Lokasi tidak tersedia.'; T('pesan GPS dipakai bila lokasi belum terbaca', x.pkAbsenFormData().lokasi === 'Lokasi tidak tersedia.');
    x.PK.gps = { lat: -6.9175, lng: 107.6191, acc: 20, t: Date.now() };
    f = x.pkAbsenFormData();
    T('lokasi terbaca: akurasi dan jarak 0 m ke titik tempat', f.lokasi === 'Lokasi terbaca (akurasi ±20 m).' && f.jarak === 0, f);
    x.PK.f = { tipe: 'izin', foto: 'data:x', cat: 'Demam' }; x.PK.msg = 'Isi keterangan izin.';
    f = x.pkAbsenFormData();
    T('izin: keterangan wajib, zona tidak diumumkan, tombol Ulangi foto, pesan galat dan isi catatan ikut', /keterangan \*/.test(f.labelCat) && f.zona === '' && f.tombol === 'Ulangi foto' && f.pesan === 'Isi keterangan izin.' && f.cat === 'Demam' && f.foto === 'data:x', f);
    x.PK.D.setelan.push({ tolak: 'tandai' }); x.PK.f = { tipe: 'pulang', foto: '', cat: '' };
    T('pengaturan tandai: zona tidak diumumkan', x.pkAbsenFormData().zona === '');
  }
  {
    const { x } = siswa({}, []);
    const s0 = x.PK.absenSesi || 0; x.pkAbsenBuka(); const s1 = x.PK.absenSesi; x.pkAbsenBuka(); const s2 = x.PK.absenSesi;
    T('tiap membuka layar absen memulai sesi baru (kolom catatan dikosongkan komponen)', s1 === s0 + 1 && s2 === s1 + 1 && x.pkAbsenFormData().sesi === s2 && x.pkAbsenFormData().cat === '');
  }

  console.log('Siswa contoh (akun "Siswa XII")');
  {
    const mk = (peran) => {
      const b = boot({ peran, me: peran === 'admin' ? USERS[3] : USERS[0] }), x = b.ctx;
      x.PK.D.tempat.push(tempat());
      x.PK.D.tugas.push(tugas({ id: 'g1x', sid: 's1', nama: 'Ani' }), tugas({ id: 'gc', sid: 'sc', nama: 'Siswa XII' }));
      x.PK.D.absen.push(abs({ sid: 'sc', nama: 'Siswa XII', tanggal: '2026-11-26' }));
      return x;
    };
    const dataPeta = (x) => x.pkPetaData().bengkel.flatMap((b) => b.siswa.map((s) => s.nama));
    T('guru: siswa contoh tidak muncul di peta pantau', !dataPeta(mk('guru')).includes('Siswa XII') && dataPeta(mk('guru')).includes('Ani'), dataPeta(mk('guru')));
    T('admin: siswa contoh disembunyikan di peta pantau secara bawaan (aturan sama untuk semua peran)', !dataPeta(mk('admin')).includes('Siswa XII') && dataPeta(mk('admin')).includes('Ani'));
    { const xa = mk('admin'); xa.akunContohSet(true);
      T('admin dengan saklar Tampilkan akun contoh: muncul di peta pantau', dataPeta(xa).includes('Siswa XII'));
      xa.akunContohSet(false); }
    T('pkContohTersembunyi: hanya akun contoh, untuk semua peran kecuali saklar admin menyala', mk('guru').pkContohTersembunyi({ nama: 'Siswa' }) === true && mk('guru').pkContohTersembunyi({ nama: 'Ani' }) === false && mk('admin').pkContohTersembunyi({ nama: 'Siswa XII' }) === true && mk('admin').pkContohTersembunyi({ nama: 'Siswa XIIdF' }) === true);
    T('rekap kelas tetap tidak memuat akun contoh (untuk semua peran)', ['guru', 'admin'].every((r) => !mk(r).pkRekapBaris().some((z) => /^Siswa\b/i.test(z.nama))));
  }

  console.log('Kunci absen (belum mulai, sudah tercatat), ketukan ganda, dan draf');
  {
    // hari ini di tes = 2026-11-26
    const { x } = siswa({ mulai: '2026-11-27' }, []);
    const K = x.pkAbsenKunci('s1'), d = x.pkSiswaData();
    T('PKL belum mulai: semua jenis absen terkunci dengan alasan tanggal mulai', /^Absen PKL dibuka mulai 2026-11-27\./.test(K.mulai) && /absen harian di Beranda/.test(K.mulai) && ['masuk', 'pulang', 'izin', 'sakit'].every((k) => K[k] === K.mulai), K);
    T('PKL belum mulai: tombol Absen dengan selfie nonaktif + alasan', d.absen.boleh === false && /2026-11-27/.test(d.absen.alasan), d.absen);
    x.pkAbsenBuka(); T('PKL belum mulai: layar absen tidak terbuka', x.PK.mode !== 'absen');
    x.PK.mode = 'absen'; x.PK.f = { tipe: 'izin', cat: 'sakit gigi', foto: 'data:image/jpeg;base64,AAA', fotoTgl: '2026-11-26' }; x.pkAbsenKirim();
    T('PKL belum mulai: pengiriman juga ditolak (penjaga ganda di kode)', /dibuka mulai/.test(x.PK.msg) && x.PK.D.absen.length === 0 && !x.PK.kirim, x.PK.msg);
  }
  {
    const { x } = siswa({ mulai: '2026-11-26' }, []);
    const K = x.pkAbsenKunci('s1');
    T('mulai hari ini: tidak terkunci; hanya Pulang menunggu Masuk', K.mulai === '' && K.masuk === '' && K.izin === '' && K.sakit === '' && K.pulang === 'Absen masuk belum tercatat.' && x.pkSiswaData().absen.boleh === true, K);
    x.pkAbsenBuka(); T('layar absen terbuka dengan jenis Masuk', x.PK.mode === 'absen' && x.PK.f.tipe === 'masuk');
  }
  {
    const { x } = siswa({ mulai: '2026-11-02' }, [abs({ tanggal: '2026-11-26', tipe: 'masuk', jam: '07:17' })]);
    const K = x.pkAbsenKunci('s1');
    T('sudah absen masuk: Masuk terkunci (dengan jam), Pulang/Izin/Sakit terbuka', K.masuk === 'Masuk sudah tercatat (07:17).' && K.pulang === '' && K.izin === '' && K.sakit === '', K);
    x.pkAbsenBuka(); T('sudah absen masuk: layar absen terbuka dengan jenis Pulang', x.PK.mode === 'absen' && x.PK.f.tipe === 'pulang');
    x.PK.f.tipe = 'masuk'; const f = x.pkAbsenFormData();
    T('formulir: chip Masuk terkunci, tombol Kirim nonaktif berlabel "Masuk sudah tercatat"', f.kunci.masuk && f.tombolKirim === 'Masuk sudah tercatat' && f.kunciTeks.includes('Masuk sudah tercatat (07:17).') && f.kirim === false, f);
    x.PK.f.tipe = 'pulang'; T('jenis terbuka: tombol Kirim absen', x.pkAbsenFormData().tombolKirim === 'Kirim absen');
  }
  {
    const { x } = siswa({ mulai: '2026-11-02' }, [abs({ tanggal: '2026-11-26', tipe: 'masuk', jam: '07:00' }), abs({ tanggal: '2026-11-26', tipe: 'pulang', jam: '16:00' })]);
    const K = x.pkAbsenKunci('s1'), d = x.pkSiswaData();
    T('masuk dan pulang tercatat: Izin dan Sakit ikut terkunci ("sudah lengkap"), tombol Absen nonaktif', /lengkap/.test(K.izin) && /lengkap/.test(K.sakit) && d.absen.boleh === false && d.absen.alasan === 'Absen hari ini sudah lengkap.', [K, d.absen]);
    x.pkAbsenBuka(); T('sudah lengkap: layar absen tidak terbuka', x.PK.mode !== 'absen');
  }
  {
    // ketukan ganda pada Kirim absen: hanya satu absen, tombol terkunci sejak ketukan pertama
    const { x } = siswa({ mulai: '2026-11-02' }, []);
    x.PK.mode = 'absen'; x.PK.gps = { lat: -6.9175, lng: 107.6191, acc: 20 };
    x.PK.f = { fotoLangsung: true, fotoTgl: '2026-11-26', tipe: 'masuk', foto: 'data:image/jpeg;base64,AAA', cat: '' };
    x.pkAbsenKirim(); const sesudahPertama = x.pkAbsenFormData(); x.pkAbsenKirim(); x.pkAbsenKirim();
    T('sejak ketukan pertama: kirim=true, tombol "Mengirim…"', sesudahPertama.kirim === true && sesudahPertama.tombolKirim === 'Mengirim…' && !!x.PK.kirim, sesudahPertama);
    await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
    T('tiga ketukan cepat menghasilkan satu catatan absen', x.PK.D.absen.length === 1, x.PK.D.absen.length);
    T('setelah selesai: penjaga dilepas dan kembali ke daftar', !x.PK.kirim && x.PK.mode === 'list');
  }
  {
    // cek lokasi gagal: penjaga dilepas lagi agar bisa mencoba ulang
    const { x } = siswa({ mulai: '2026-11-02' }, []);
    x.PK.mode = 'absen'; x.PK.gps = null;
    x.PK.f = { fotoLangsung: true, fotoTgl: '2026-11-26', tipe: 'masuk', foto: 'data:image/jpeg;base64,AAA', cat: '' };
    x.pkAbsenKirim();
    T('lokasi belum terbaca: pesan galat tampil dan tombol Kirim dibuka lagi', /Lokasi/.test(x.PK.msg) && !x.PK.kirim && x.PK.D.absen.length === 0, x.PK.msg);
  }
  {
    // simpan jurnal: ketukan ganda tidak menggandakan catatan (ID jurnal baru acak)
    const { x } = siswa({ mulai: '2026-11-02' }, [abs({ tanggal: '2026-11-26', tipe: 'masuk' })]);
    x.pkFormBuka('jurnal'); Object.assign(x.PK.f, { tanggal: '2026-11-26', unit: 'Servis', uraian: 'Ganti oli', foto: 'data:image/jpeg;base64,AAA' });
    x.pkSimpan(); const bar = x.pkTombolData('pkl-save', 'Simpan'); x.pkSimpan(); x.pkSimpan();
    T('saat menyimpan: tombol formulir sibuk', bar.sibuk === true, bar);
    await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
    T('tiga ketukan cepat Simpan menghasilkan satu jurnal', x.PK.D.jurnal.length === 1 && !x.PK.simpan && x.PK.mode === 'list', x.PK.D.jurnal.length);
  }
  {
    // draf: isian tersimpan otomatis, muncul sebagai kartu setelah muat ulang, dilanjutkan, dan dihapus
    const { x } = siswa({ mulai: '2026-11-02' }, [abs({ tanggal: '2026-11-26', tipe: 'masuk' })]);
    x.pkFormBuka('jurnal'); Object.assign(x.PK.f, { tanggal: '2026-11-26', unit: 'Servis', uraian: 'Belum selesai diketik' });
    x.pkDrafSimpan(); T('tanpa ketikan (belum kotor) draf tidak ditulis', x.pkDrafBaca() === null);
    x.pkDrafTunda(); x.pkDrafSimpan();
    const d = x.pkDrafBaca();
    T('draf tersimpan: jenis, isian, dan milik siswa ini', d && d.k === 'jurnal' && d.f.uraian === 'Belum selesai diketik' && d.uid === 's1', d);
    x.PK.mode = 'list'; x.PK.f = null; x.PK.fk = null;   // seolah aplikasi dimuat ulang
    const v = x.viewPkl();
    const dd = x.pkDrafData();
    T('setelah muat ulang: slot kartu draf dan nama isiannya', /id="pk-draf"/.test(v) && dd && /Jurnal kegiatan/.test(dd.nama), dd);
    const asli = x.S.user.id; x.S.user.id = 'orang-lain';
    T('draf milik siswa lain tidak muncul', x.pkDrafKartu() === '' && x.pkDrafBaca() === null); x.S.user.id = asli;
    x.pkDrafLanjut();
    T('Lanjutkan: formulir jurnal terbuka dengan isian pulih dan kunci komponen berganti', x.PK.mode === 'form' && x.PK.fk === 'jurnal' && x.PK.f.uraian === 'Belum selesai diketik' && x.PK.f.unit === 'Servis' && x.PK.fno >= 2);
    x.PK.f.foto = 'data:image/jpeg;base64,AAA'; x.pkSimpan(); await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
    T('setelah disimpan: draf dihapus dan kartu hilang', x.pkDrafBaca() === null && !/Isian belum disimpan/.test(x.viewPkl()) && x.PK.D.jurnal.length === 1);
    x.pkFormBuka('jurnal'); x.PK.f.uraian = 'x'; x.pkDrafTunda(); x.pkDrafSimpan();
    x.pkDrafHapus(); T('Buang menghapus draf', x.pkDrafBaca() === null);
  }

  console.log('Alpa tidak menghitung hari ini, jurnal setelah absen masuk, status di luar masa PKL');
  {
    // hari ini = Kamis 2026-11-26; Senin 23 sampai Rabu 25 sudah lewat
    let { x } = siswa({ mulai: '2026-11-23', selesai: '' }, []);
    let r = x.pkRekap('s1');
    T('alpa dihitung sampai kemarin: 3 hari kerja lewat tanpa absen = 3, hari ini belum dihitung (hk tetap 4)', r.alpa === 3 && r.hk === 4, r);
    ({ x } = siswa({ mulai: '2026-11-23', selesai: '' }, [abs({ tanggal: '2026-11-24' })])); r = x.pkRekap('s1');
    T('satu hari hadir: alpa 2', r.alpa === 2 && r.hadir === 1, r);
    ({ x } = siswa({ mulai: '2026-11-23', selesai: '' }, [abs({ tanggal: '2026-11-26' })])); r = x.pkRekap('s1');
    T('absen hari ini tidak mengurangi alpa hari lampau', r.alpa === 3 && r.hadir === 1, r);
    ({ x } = siswa({ mulai: '2026-11-26', selesai: '' }, [])); r = x.pkRekap('s1');
    T('mulai hari ini tanpa absen: alpa 0 (hari ini belum selesai)', r.alpa === 0 && r.hk === 1, r);
    ({ x } = siswa({ mulai: '2026-11-02', selesai: '2026-11-06' }, [])); r = x.pkRekap('s1');
    T('PKL sudah selesai: seluruh hari kerja periode dihitung (2-6 Nov = 5)', r.alpa === 5 && r.hk === 5, r);
  }
  {
    const { x } = siswa({ mulai: '2026-11-02' }, []);
    T('belum absen masuk: jurnal baru ditolak dengan alasan', /setelah absen masuk hari ini/.test(x.pkBolehJurnal('s1')), x.pkBolehJurnal('s1'));
    const d0 = x.pkSiswaData();
    T('data siswa: tombol Tulis jurnal nonaktif + alasan sebelum absen masuk', d0.jurnalBuka.boleh === false && /setelah absen masuk/.test(d0.jurnalBuka.alasan), d0.jurnalBuka);
    x.pkFormBuka('jurnal'); Object.assign(x.PK.f, { tanggal: '2026-11-26', unit: 'Servis', uraian: 'Ganti oli', foto: 'data:image/jpeg;base64,AAA' }); x.pkSimpan();
    T('menyimpan jurnal baru tanpa absen masuk ditolak (draf dari sesi lain pun)', /setelah absen masuk/.test(x.PK.msg) && x.PK.D.jurnal.length === 0 && x.PK.mode === 'form', x.PK.msg);
    T('pengingat jurnal tidak muncul sebelum absen masuk', x.pkPerluJurnal('s1') === null);
    x.PK.D.absen.push(abs({ tanggal: '2026-11-26', tipe: 'masuk' }));
    T('setelah absen masuk: jurnal boleh dan pengingat muncul', x.pkBolehJurnal('s1') === '' && x.pkSiswaData().jurnalBuka.boleh === true && !!x.pkPerluJurnal('s1'));
    T('jurnal untuk tanggal lain butuh absen masuk di tanggal itu', /pada 2026-11-24/.test(x.pkBolehJurnal('s1', '2026-11-24')) && x.pkBolehJurnal('s1', '2026-11-26') === '');
    T('absen izin saja tidak membuka jurnal', (() => { const { x: y } = siswa({ mulai: '2026-11-02' }, [abs({ tanggal: '2026-11-26', tipe: 'izin' })]); return y.pkBolehJurnal('s1') !== '' && y.pkPerluJurnal('s1') === null; })());
    const { x: y } = siswa({ mulai: '2026-11-02' }, []);
    y.PK.D.jurnal.push({ id: 'jx', sid: 's1', tanggal: '2026-11-20', unit: 'Lama', uraian: 'Lama', foto: 'data:image/jpeg;base64,AAA', ts: Date.now(), r: 1 });
    y.pkFormBuka('jurnal', 'jx'); y.PK.f.uraian = 'Diubah'; y.pkSimpan(); await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
    T('mengubah jurnal lama tetap boleh tanpa absen masuk hari ini', y.PK.D.jurnal.find((j) => j.id === 'jx').uraian === 'Diubah' && y.PK.mode === 'list');
    const { x: z } = siswa({ mulai: '2026-11-27' }, [abs({ tanggal: '2026-11-26', tipe: 'masuk' })]);
    T('sebelum Mulai PKL jurnal dikunci walau ada absen lama', /Jurnal dibuka mulai 2026-11-27/.test(z.pkBolehJurnal('s1')) && z.pkSiswaData().jurnalBuka.alasan === '');
  }
  {
    const mk = (tg, abn) => { const b = boot({ peran: 'admin', me: USERS[3] }), x = b.ctx; x.PK.D.tempat.push(tempat()); x.PK.D.tugas.push(tugas(tg)); x.PK.D.absen.push(...abn); return x; };
    let x = mk({ mulai: '2026-11-27' }, []); x.pkTabAbsen();
    T('daftar belum absen guru: siswa yang PKL-nya belum mulai tidak ikut', x.PK._absen.blm.length === 0, x.PK._absen.blm.length);
    x = mk({ mulai: '2026-11-02', selesai: '2026-11-20' }, []); x.pkTabAbsen();
    T('daftar belum absen guru: siswa yang PKL-nya sudah selesai tidak ikut', x.PK._absen.blm.length === 0);
    x = mk({ mulai: '2026-11-02' }, []); x.pkTabAbsen();
    T('daftar belum absen guru: siswa aktif pada hari kerja tetap ikut', x.PK._absen.blm.length === 1);
  }

  console.log('Peralihan absen harian dan Selfie PKL');
  {
    let { x } = siswa({ mulai: '2026-11-02', selesai: '2026-11-25' }, []);
    T('PKL lewat tanggal Selesai: tidak lagi "sedang PKL"', x.pkSedangPkl('s1') === null);
    let K = x.pkAbsenKunci('s1');
    T('PKL selesai: semua jenis absen PKL terkunci dan diarahkan ke absen harian di Beranda', /PKL sudah selesai/.test(K.mulai) && /absen harian di Beranda/.test(K.mulai) && ['masuk', 'pulang', 'izin', 'sakit'].every((k) => K[k] === K.mulai), K);
    const d = x.pkSiswaData();
    T('PKL selesai: tombol Absen dengan selfie nonaktif + alasan; Tulis jurnal nonaktif', d.absen.boleh === false && /PKL sudah selesai/.test(d.absen.alasan) && d.jurnalBuka.boleh === false, [d.absen, d.jurnalBuka]);
    T('PKL selesai: pesan jurnal menyebut PKL sudah selesai', /PKL sudah selesai/.test(x.pkBolehJurnal('s1')), x.pkBolehJurnal('s1'));
    x.pkAbsenBuka(); T('PKL selesai: layar Selfie PKL tidak terbuka', x.PK.mode !== 'absen');
    x.PK.mode = 'absen'; x.PK.f = { tipe: 'izin', cat: 'x', foto: 'data:image/jpeg;base64,AAA', fotoTgl: '2026-11-26' }; x.pkAbsenKirim();
    T('PKL selesai: pengiriman absen PKL ditolak (penjaga ganda di kode)', /PKL sudah selesai/.test(x.PK.msg) && x.PK.D.absen.length === 0);
    ({ x } = siswa({ mulai: '2026-11-02', selesai: '2027-05-02', status: 'selesai' }, []));
    T('penempatan berstatus selesai: bukan "sedang PKL" walau tanggal Selesai belum lewat', x.pkSedangPkl('s1') === null && /PKL sudah selesai/.test(x.pkAbsenKunci('s1').mulai));
    ({ x } = siswa({ mulai: '2026-11-02', selesai: '2027-05-02' }, []));
    T('PKL berjalan: sedang PKL, tidak terkunci total', !!x.pkSedangPkl('s1') && x.pkAbsenKunci('s1').mulai === '');
    ({ x } = siswa({ mulai: '2026-11-02', selesai: '2026-11-26' }, []));
    T('hari terakhir PKL masih sedang PKL', !!x.pkSedangPkl('s1'));
    ({ x } = siswa({ mulai: '2026-11-27', selesai: '' }, []));
    T('PKL belum mulai: bukan "sedang PKL" (absen harian berlaku)', x.pkSedangPkl('s1') === null);
    ({ x } = siswa({ mulai: '2026-11-02', selesai: '2026-11-25' }, [abs({ tanggal: '2026-11-25', tipe: 'masuk', ts: Date.now() - 3600000 })]));
    K = x.pkAbsenKunci('s1');
    T('masuk semalam yang belum pulang, PKL berakhir kemarin: Pulang masih boleh, Masuk/Izin/Sakit terkunci', K.pulang === '' && /PKL sudah selesai/.test(K.masuk) && /PKL sudah selesai/.test(K.izin) && /PKL sudah selesai/.test(K.sakit), K);
  }
  {
    const { x } = siswa({ mulai: '2026-11-02', selesai: '2026-11-20', status: 'selesai' }, []);
    T('pkMasaPkl: tanggal dalam periode penempatan yang sudah selesai tetap masa PKL (untuk rekap lampau)', x.pkMasaPkl('s1', '2026-11-10') === true && x.pkMasaPkl('s1', '2026-11-25') === false && x.pkMasaPkl('s1', '2026-10-30') === false);
    const a = siswa({ mulai: '2026-11-02', selesai: '' }, []).x;
    T('pkMasaPkl: penempatan aktif tanpa Selesai berlaku terus; sebelum Mulai bukan', a.pkMasaPkl('s1', '2027-02-01') === true && a.pkMasaPkl('s1', '2026-11-01') === false);
    const b = siswa({ mulai: '2026-11-02', selesai: '', status: 'dibatalkan' }, []).x;
    T('pkMasaPkl: penempatan dibatalkan bukan masa PKL', b.pkMasaPkl('s1', '2026-11-10') === false);
    const c = siswa({ mulai: '2026-11-02', selesai: '', status: 'selesai' }, []).x;
    T('pkMasaPkl: penempatan selesai tanpa tanggal Selesai tidak menutup hari yang tak diketahui', c.pkMasaPkl('s1', '2026-11-10') === false);
  }

  console.log('Pemuat modul React');
  {
    const log = [], el = () => ({ appendChild() {}, remove() {}, addEventListener() {}, setAttribute() {}, style: {} });
    const slot = { appendChild(e) { this.anak = e; }, id: 'x' };
    const win = { addEventListener() {}, PklSiswa: { menu: () => {}, beranda: () => {}, judul: () => {}, draf: () => {}, ingat: () => {}, siswa: (e, d) => log.push(['siswa', d.tempat && d.tempat.nama]), absenform: (e, d) => log.push(['absenform', d.tipe]) }, PklPeta: { judul: () => {}, tombol: () => {}, draf: () => {}, menu: () => {}, jurnal: (e, d) => log.push(['peta-jurnal', d.k]), saring: () => {} } };
    const { x } = siswa({}, [], { ctx: { setTimeout: (f) => { f(); return 0; }, muatMalas: (p) => { log.push(['muat', p]); return Promise.resolve(); }, window: win, document: { addEventListener() {}, getElementById: () => slot, querySelector: () => null, createElement: el, head: el(), body: el() } } });
    x.pkSiswaView(); x.PK.f = { tipe: 'masuk', foto: '', cat: '' }; x.pkAbsenView(); x.pkReact('jurnal', 'pk-jurnal', { k: 1 });
    await new Promise((r) => setImmediate(r)); await new Promise((r) => setImmediate(r));
    const j = JSON.stringify(log);
    T('layar siswa memuat js/pkl-siswa-react.js lalu memanggil PklSiswa.siswa dengan data', j.includes('["muat","js/pkl-siswa-react.js"]') && j.includes('["siswa","PT Maju Motor"]'), j);
    T('formulir absen memanggil PklSiswa.absenform', j.includes('["absenform","masuk"]'), j);
    T('tab guru tetap memakai js/pkl-peta-react.js dan PklPeta', j.includes('["muat","js/pkl-peta-react.js"]') && j.includes('["peta-jurnal",1]'), j);
    T('elemen React dipasang ke slot (isi lama dipasang kembali tanpa kedip)', !!slot.anak);
  }

  console.log('Berkas bundel dan daftar offline');
  {
    const bundel = baca('js/pkl-siswa-react.js'), idx = baca('index.html'), sw = baca('service-worker.js'), pk = JSON.parse(baca('react/package.json'));
    T('bundel siswa ada, memasang window.PklSiswa dengan siswa dan absenform', /PklSiswa/.test(bundel) && /absenform/.test(bundel) && /siswa:/.test(bundel) && bundel.length > 100000 && bundel.length < 400000, bundel.length);
    T('bundel memuat tombol yang ditangani pkl.js (absen, kirim, pilih jenis, selfie, lokasi, zoom, ubah jurnal, PDF jurnal)', ['pkl-absen"', 'pkl-absen-kirim', 'pkl-tipe', 'pkl-selfie', 'pkl-gps', 'pkl-zoom', 'pkl-edit', 'pkl-pdf-jurnal', 'pkl-cancel', 'pkl-new'].every((k) => bundel.includes(k)));
    T('bundel siswa tidak memuat Leaflet (tidak membebani siswa)', !/leaflet/i.test(bundel));
    const m = idx.match(/id="muat-malas">([^<]*)</), peta = m && JSON.parse(m[1]);
    T('index.html mendaftarkan js/pkl-siswa-react.js di muat-malas dengan hash', peta && /^[0-9a-f]{8}$/.test(peta['js/pkl-siswa-react.js'] || ''), peta);
    T('service worker menyimpan bundel siswa untuk offline', sw.includes('js/pkl-siswa-react.js?v=' + (peta && peta['js/pkl-siswa-react.js'])));
    T('skrip build menjalankan kedua bundel dan konfigurasi vite siswa ada', /vite build -c vite\.siswa\.config\.ts/.test(pk.scripts.build) && /pkl-siswa-react\.js/.test(baca('react/vite.siswa.config.ts')) && /main-siswa/.test(baca('react/vite.siswa.config.ts')));
    T('komponen: isian catatan memakai key sesi dan data-pkl="cat" (dibaca penangan input pkl.js)', /key=\{d\.sesi\}/.test(baca('react/src/features/pkl/AbsenForm.tsx')) && /data-pkl="cat"/.test(baca('react/src/features/pkl/AbsenForm.tsx')));
  }

  console.log(`\nUji PKL siswa: ${pass} lulus, ${fail} gagal`); process.exit(fail ? 1 : 0);
})();

// Uji Beranda PKL (js/pkl-beranda.js): data siswa/staf, pesan pembimbing, nomor WhatsApp, hak kirim, hapus pesan.
import fs from 'node:fs'; import vm from 'node:vm';
const src = (f) => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const pkl = src('pkl.js'), potong = (a, b) => pkl.slice(pkl.indexOf(a), pkl.indexOf(b));
let ok = 0; const T = (n, c, d) => { if (!c) { console.error('  GAGAL', n, d || ''); process.exitCode = 1; } else { ok++; console.log('  ok  ', n); } };
const mem = {}; const D = { absen: [], jurnal: [], tempat: [{ id: 't1', nama: 'Bengkel Maju', hari: '12345', instruktur: 'Pak Ins', instrTelp: '0812-3456-7890', telp: '022 123456' }, { id: 't2', nama: 'CV Dua', hari: '12345' }], tugas: [], info: [], kunjungan: [] };
D.tugas = [{ id: 'g1', sid: 's1', tempatId: 't1', status: 'aktif', mulai: '2027-01-04', selesai: '2027-06-30', guruId: 'gr', instruktur: 'Pak Ins' }, { id: 'g2', sid: 's2', tempatId: 't2', status: 'aktif', mulai: '2027-01-04', selesai: '2027-06-30', guruId: 'gr' }, { id: 'g3', sid: 's3', tempatId: 't2', status: 'aktif', mulai: '2027-01-04', guruId: 'lain' }];
const users = { s1: { id: 's1', nama: 'Ani', kelas: 'XII A' }, s2: { id: 's2', nama: 'Budi', kelas: 'XII A' }, s3: { id: 's3', nama: 'Citra', kelas: 'XII B' }, gr: { id: 'gr', nama: 'Pak Guru' }, lain: { id: 'lain', nama: 'Bu Lain' } };
let peran = 'guru', uid_ = 'gr', n = 0; const dihapus = [], toasts = [];
const c = {
  S: { get user() { return users[uid_]; }, tab: 'pkl' }, PK: { D, msg: '', simpan: 0 }, render() {}, toast: (m) => toasts.push(m), document: { addEventListener() {} },
  localStorage: { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = v; } },
  isStaff: () => peran !== 'siswa', isLihat: () => peran === 'kepsek', actRole: () => peran, uid: () => 'u' + ++n,
  pkList: (k) => D[k], pkToday: () => '2027-01-14', pkById: (k, id) => D[k].find((x) => x.id === id) || null, pkUser: (id) => users[id] || null,
  pkTugasSiswa: (sid) => D.tugas.find((t) => t.sid === sid) || null, pkNm: (o) => (users[o.sid] || {}).nama || '', pkKl: (o) => (users[o.sid] || {}).kelas || '',
  pkTempatNama: (id) => (D.tempat.find((t) => t.id === id) || {}).nama || '', pkSet: () => ({}), pkContohTersembunyi: () => false,
  pkHanyaBimbingan: () => peran === 'guru',
  pkListSaya(k) { const L = D[k]; if (peran !== 'guru') return L; if (k === 'tugas') return L.filter((g) => g.guruId === uid_); if (k === 'absen' || k === 'jurnal') return L.filter((x) => D.tugas.some((g) => g.sid === x.sid && g.guruId === uid_)); if (k === 'tempat') return L; if (k === 'info') return L.filter((x) => x.dari === uid_); return L; },
  pkKunjunganAkhir: () => null, pkHariSejak: () => null, pkO: (v, l, k) => ({ v, l, ket: k || '' }), pkG: (g, o) => ({ g, o }),
  pkPut: (k, o) => { D[k].push(Object.assign({ r: 1, ts: 1000 + n }, o)); return Promise.resolve(true); },
  pkDel: (k, id) => { dihapus.push(id); D[k] = D[k].filter((x) => x.id !== id); return Promise.resolve(); },
  pkReactMod: () => '<div id="x"></div>', pkReact: () => '', pkFormBuka() {}, pkMasukKerja: () => true, pkHariTempat: () => '12345',
};
vm.createContext(c);
vm.runInContext(potong('function pkIso(', 'function pkRekap('), c);
vm.runInContext(src('pkl-beranda.js'), c);

console.log('Nomor WhatsApp');
T('08xx -> 62xx, +62, 8xx, spasi dan tanda hubung', c.pkbWa('0812-3456-7890') === '6281234567890' && c.pkbWa('+62 812 3456 7890') === '6281234567890' && c.pkbWa('81234567890') === '6281234567890');
T('nomor tidak masuk akal ditolak', c.pkbWa('123') === '' && c.pkbWa('abc') === '' && c.pkbWa('') === '' && c.pkbWa(null) === '');
T('tel: menolak karakter aneh', c.pkbTel('022 123456') === '022123456' && c.pkbTel('javascript:1') === '');

console.log('Pesan pembimbing -> siswa');
mem['tbsm-pkl-hp.gr'] = '081234500000';
c.PK.mode = 'form';
await c.pkbKirim({ untuk: 'semua', judul: 'Jadwal', isi: 'Kunjungan Senin', prioritas: 'penting' });
await new Promise((r) => setTimeout(r, 0));
T('satu dokumen per siswa bimbingan (2), bukan siswa guru lain', D.info.length === 2 && D.info.every((x) => x.dari === 'gr') && !D.info.some((x) => x.sid === 's3'), JSON.stringify(D.info.map((x) => x.sid)));
T('semua dokumen satu grup, memuat nomor WA pembimbing dan prioritas', new Set(D.info.map((x) => x.grup)).size === 1 && D.info[0].hp === '6281234500000' && D.info[0].penting === 1);
await c.pkbKirim({ untuk: 't:t2', judul: 'Khusus', isi: 'Tempat dua', prioritas: 'biasa' }); await new Promise((r) => setTimeout(r, 0));
T('kirim per tempat: hanya siswa di tempat itu milik guru ini (Budi)', D.info.filter((x) => x.judul === 'Khusus').map((x) => x.sid).join() === 's2', c.PK.msg + JSON.stringify(D.info.map((x) => [x.judul, x.sid])));
await c.pkbKirim({ untuk: 's3', judul: 'x', isi: 'y' }); T('siswa guru lain ditolak sebagai penerima', c.PK.msg.indexOf('Tidak ada siswa penerima') === 0 && !D.info.some((x) => x.sid === 's3'));
peran = 'kepsek'; await c.pkbKirim({ untuk: 'semua', judul: 'x', isi: 'y' }); T('peran hanya-lihat tidak boleh mengirim', /Hanya guru/.test(c.PK.msg));
peran = 'siswa'; uid_ = 's1'; await c.pkbKirim({ untuk: 'semua', judul: 'x', isi: 'y' }); T('siswa tidak boleh mengirim pesan', /Hanya guru/.test(c.PK.msg) && D.info.length === 3);

console.log('Beranda siswa');
const sd = c.pkbSiswaData();
T('siswa hanya melihat pesan untuk dirinya; ditandai Baru sebelum dibaca; penting terbawa', sd.pesan.length === 1 && sd.pesan[0].judul === 'Jadwal' && sd.pesan[0].baru && sd.pesan[0].penting && sd.baru === 1);
T('kontak: guru (WA dari pesan), instruktur (WA dan telepon), bengkel (telepon)', sd.kontak.length === 3 && sd.kontak[0].wa === '6281234500000' && sd.kontak[1].wa === '6281234567890' && sd.kontak[2].tel === '022123456', JSON.stringify(sd.kontak));
T('templat WhatsApp: tautan wa.me ke nomor guru, teks memuat nama dan tempat', sd.templat.length === 3 && sd.templat.every((t) => t.href.startsWith('https://wa.me/6281234500000?text=')) && decodeURIComponent(sd.templat[0].href).includes('Ani (XII A)') && decodeURIComponent(sd.templat[0].href).includes('Bengkel Maju'));
c.pkbTandaiBaca(5000); T('setelah ditandai dibaca, tidak ada pesan baru', c.pkbSiswaData().baru === 0 && !c.pkbSiswaData().pesan[0].baru);
D.jurnal = [{ id: 'j1', sid: 's1', tanggal: '2027-01-13', unit: 'Mesin', uraian: 'x', cat: 'Rapi', diberi: 'Pak Ins', ts: 1 }]; T('catatan terbaru dari jurnal tampil', c.pkbSiswaData().catatan[0].cat === 'Rapi');
uid_ = 's3'; T('siswa tanpa pesan: kosong, tanpa kontak guru bohong', c.pkbSiswaData().pesan.length === 0);

console.log('Beranda pembimbing');
peran = 'guru'; uid_ = 'gr'; D.jurnal = [{ id: 'j2', sid: 's1', tanggal: '2027-01-13', unit: 'Rem', uraian: 'servis', kendala: 'Kampas tipis, bagaimana?', ts: 3 }, { id: 'j3', sid: 's2', tanggal: '2027-01-13', unit: 'Mesin', uraian: 'oli', ts: 2 }, { id: 'j4', sid: 's3', tanggal: '2027-01-13', unit: 'Mesin', uraian: 'milik guru lain', kendala: 'rahasia', ts: 2 }];
D.absen = [{ sid: 's1', tanggal: '2027-01-14', tipe: 'masuk' }];
const st = c.pkbStafData();
T('hanya siswa bimbingan (2), 1 hadir, 1 belum absen', st.ringkas.siswa === 2 && st.ringkas.hadir === 1 && st.ringkas.belum === 1, JSON.stringify(st.ringkas));
T('kendala belum dijawab muncul pertama di Perlu perhatian, memuat ID jurnal; kendala siswa guru lain tidak bocor', st.perhatian[0].kunci === 'kendala' && st.perhatian[0].item[0].id === 'j2' && !JSON.stringify(st).includes('rahasia'));
T('yang belum absen diurutkan paling atas', st.baris[0].status === 'Belum absen' && st.baris[0].nama === 'Budi');
T('pesan terkirim dikelompokkan per grup dengan jumlah penerima', st.terkirim.length === 2 && st.terkirim.some((t) => t.judul === 'Jadwal' && t.jml === 2 && t.untuk === 'Semua siswa bimbingan'));
T('nomor WA tersimpan tampil di kolom', st.hp === '081234500000');
D.jurnal[0].cat = 'Ganti kampas'; T('kendala yang sudah dijawab (ada catatan) hilang dari Perlu perhatian', c.pkbStafData().ringkas.kendala === 0);

console.log('Hapus pesan');
const g = D.info.find((x) => x.judul === 'Jadwal').grup; uid_ = 'lain'; c.pkbHapusGrup(g); T('guru lain tidak bisa menghapus pesan orang lain', dihapus.length === 0);
uid_ = 'gr'; c.pkbHapusGrup(g); await new Promise((r) => setTimeout(r, 0)); T('pembuat menghapus semua dokumen grup (2)', dihapus.length === 2 && !D.info.some((x) => x.grup === g));
T('opsi penerima: Semua, per tempat, per siswa', (() => { const o = c.pkbOptUntuk(); return o[0].v === 'semua' && o.some((x) => x.g === 'Per siswa'); })());
console.log('\nUji Beranda PKL: ' + ok + ' lulus' + (process.exitCode ? ', ada yang gagal' : ''));

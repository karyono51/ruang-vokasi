// Pemeriksaan dan penyiapan data tombol Simpan formulir PKL. Penyimpanan, pesan, dan pembacaan tautan tetap JavaScript.
import { periksaPenempatan, periksaKoreksi } from './formulir';

/* eslint-disable @typescript-eslint/no-explicit-any -- dokumen formulir bentuknya mengikuti skema lama */
type Dok = any;

export type EnvSimpan = {
  me: { id: string; nama: string; kelas?: string };
  uid: () => string; hariIni: () => string; peran: () => string; staf: () => boolean; hanyaBimbingan: () => boolean;
  skema: (k: string) => { k: string; l: string; r?: unknown }[];
  fotoWajib: () => unknown; bolehJurnal: (tanggal: string) => string; bolehTempatkan: () => boolean;
  sidSaya: () => Record<string, unknown>;
  daftar: (nama: string) => Dok[]; cari: (nama: string, id: unknown) => Dok;
  user: (id: unknown) => Dok; tugasSiswa: (sid: string) => Dok; bolehKoreksi: (sid: string) => boolean;
  nama: (o: Dok) => string; kelas: (o: Dok) => string;
  lokTempel: (s: string) => unknown[] | null | undefined; lokPendek: (s: string) => unknown;
};

export type Siap =
  | { galat: string; info?: undefined; tautan?: undefined }
  | { info: Dok; galat?: undefined; tautan?: undefined }
  | { tautan: string; galat?: undefined; info?: undefined }
  | { dk: string; o: Dok; galat?: undefined; info?: undefined; tautan?: undefined };

/** Koordinat dan angka Tempat PKL; mengubah o. Mengembalikan galat atau tautan pendek yang harus dibaca dulu. */
function tempat(o: Dok, e: EnvSimpan): Siap | null {
  if (!o.dibuatOleh && !e.cari('tempat', o.id) && e.me && e.me.id) o.dibuatOleh = e.me.id;
  const bukan = [o.lat, o.lng].map((x) => String(x == null ? '' : x).trim()).filter((x) => x && isNaN(+x.replace(',', '.')))[0];
  if (bukan) {
    const ps = e.lokTempel(bukan);
    if (ps) { o.lat = ps[0]; o.lng = ps[1]; }
    else if (e.lokPendek(bukan)) return { tautan: bukan };
    else return { galat: 'Koordinat tidak terbaca. Contoh: -6.9175, 107.6191' };
  }
  if (+o.lat === 0 && +o.lng === 0) { o.lat = ''; o.lng = ''; }
  const nk = (x: Dok) => [x.nama, x.kota].map((v) => String(v || '').trim().toLowerCase().replace(/\s+/g, ' ')).join('|');
  const lama = e.cari('tempat', o.id);
  if ((!lama || nk(lama) !== nk(o)) && e.daftar('tempat').some((x) => x.id !== o.id && nk(x) === nk(o))) return { galat: 'Tempat PKL dengan nama dan kota ini sudah ada. Ubah data yang lama.' };
  let rusak = false;
  for (const x of ['lat', 'lng']) {
    if (o[x] !== '' && o[x] != null) {
      const n = +String(o[x]).replace(',', '.');
      if (isNaN(n)) rusak = true; else o[x] = n;
    } else delete o[x];
  }
  if (rusak) return { galat: 'Koordinat harus berupa angka.' };
  if (Math.abs(+(o.lat || 0)) > 90 || Math.abs(+(o.lng || 0)) > 180) return { galat: 'Koordinat di luar jangkauan: lintang -90 sampai 90, bujur -180 sampai 180.' };
  if (o.kuota !== '' && o.kuota != null) o.kuota = +o.kuota; else delete o.kuota;
  if (o.kuota !== undefined && !(Number.isInteger(o.kuota) && o.kuota >= 0 && o.kuota <= 1000)) return { galat: 'Kuota harus bilangan bulat 0 sampai 1000.' };
  o.radius = +o.radius || 200;
  if (o.radius < 0 || o.radius > 50000) return { galat: 'Radius harus lebih dari 0 (meter), paling banyak 50000.' };
  return null;
}

export function siapkanSimpan(k: string, f: Dok, e: EnvSimpan): Siap {
  const me = e.me;
  const dk = k === 'jurnalcat' ? 'jurnal' : k;
  const kurang = e.skema(k).filter((x) => x.r && !String(f[x.k] == null ? '' : f[x.k]).trim()).map((x) => x.l);
  if (kurang.length) return { galat: 'Lengkapi: ' + kurang.join(', ') };
  if (k === 'jurnal' && e.fotoWajib() && !f.foto) return { galat: 'Lampirkan foto kegiatan.' };
  if (k === 'jurnal' && !f.id && e.peran() === 'siswa') {
    const bj = e.bolehJurnal(f.tanggal || e.hariIni());
    if (bj) return { galat: bj };
  }
  if (k === 'tugas' && !e.bolehTempatkan()) return { galat: 'Penempatan hanya diatur Admin atau Wakasek Hubin.' };
  const o: Dok = { ...f };
  if (e.hanyaBimbingan() && k === 'nilai' && !e.sidSaya()[o.sid]) return { galat: 'Nilai hanya untuk siswa bimbingan Anda.' };
  if (k === 'info') return { info: o };
  if (!o.id) o.id = (k === 'nilai' ? '' : e.uid()) || e.uid();
  if (k === 'nilai') {
    for (let i = 1; i <= 4; i++) {
      let v = o['tp' + i];
      if (v === '' || v == null) { o['tp' + i] = ''; continue; }
      v = +v;
      if (isNaN(v) || v < 0 || v > 100) return { galat: 'Nilai TP harus 0 sampai 100.' };
      o['tp' + i] = v;
    }
    const ex = e.daftar('nilai').filter((x) => x.sid === o.sid && x.id !== o.id)[0];
    if (ex) o.id = ex.id;
  }
  if (k === 'tugas' || k === 'nilai') {
    const u = e.user(o.sid);
    if (u && k === 'nilai') { o.nama = u.nama; o.kelas = u.kelas || ''; }
    if (k === 'tugas') { delete o.nama; delete o.kelas; }
    const tg = e.tugasSiswa(o.sid);
    if (k === 'nilai' && tg) o.tempatId = tg.tempatId;
  }
  if (k === 'tugas') {
    const gu = o.guruId && e.user(o.guruId);
    o.guruNama = gu ? gu.nama : '';
    if (!o.instruktur) { const tp = e.cari('tempat', o.tempatId); o.instruktur = (tp && tp.instruktur) || ''; }
    const salah = periksaPenempatan(o, e.daftar('tugas'), e.cari('tempat', o.tempatId));
    if (salah) return { galat: salah };
  }
  if (k === 'tempat') {
    const h = tempat(o, e);
    if (h) return h;
  }
  if (k === 'jurnal') {
    o.sid = o.sid || me.id;
    if (!e.staf()) { o.nama = me.nama; o.kelas = me.kelas || ''; }
    const t = e.tugasSiswa(o.sid);
    o.tempatId = o.tempatId || (t && t.tempatId) || '';
  }
  if (k === 'jurnalcat') o.diberi = me.nama;
  if (k === 'kunjungan' && String(o.tanggal) > e.hariIni()) return { galat: 'Tanggal monitoring tidak boleh melewati hari ini.' };
  if (k === 'kunjungan') { const g = o.guruId && e.user(o.guruId); o.guruNama = g ? g.nama : ''; }
  delete o.__bad;
  if (k === 'koreksi') {
    const salah = periksaKoreksi(e.staf() && e.bolehKoreksi(o.sid), o.tanggal, e.hariIni());
    if (salah) return { galat: salah };
    o.id = 'kr_' + o.tanggal.replace(/-/g, '') + o.sid.slice(0, 24);
    o.nama = e.nama(o); o.kelas = e.kelas(o); o.oleh = me.nama;
  }
  return { dk, o };
}

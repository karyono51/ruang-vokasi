// Susunan layar guru absen selfie (tahap A): menghitung isi tiap bagian lalu menyerahkannya ke komponen React.
// Data, jaringan, dan DOM disuntik dari js/absen-selfie.js. Dipakai lewat PklInti.guruLayar.
import { barisLink, kepalaHari, linkSiswa, ringkasCatatan, selisihDaftar } from './guru';

type Catat = { id: string; sid: string; tanggal: string; jam?: string; tipe: string; rb?: string; nama?: string; foto?: unknown; fotoAda?: unknown };
type Rekap = { hari: number; per: Record<string, { H: number; T: number; I: number; S: number; A: number }> };
type Daftar = { aktif?: boolean; ids?: string[] };
type Form = { jamMasuk?: string; radius?: unknown; lat?: unknown; lng?: unknown; tolak?: string };
type Status = { id: string; nis: string; nama: string; kelas: string; status: string };

export type AlatLayar = {
  ubah: (k: string, v: string) => void;
  st: { bulan: string; tgl: string; lokMsg?: string; dirty?: unknown; buka: { set?: unknown; link?: unknown }; msg?: string; durasi: number; tautan: never[]; tautanMuat?: unknown; segarBusy?: unknown };
  info: string; rb: string; ops: { key: string; nama: string; ids: string[] }[]; daftar: Daftar | null | undefined; form: Form;
  admin: boolean; online: boolean; tampilContoh: boolean; bisaHapus(id: string): boolean; matriks(ids: string[], recs: Catat[]): { tanggal: string[]; sel(sid: string): string[] };
  idsRekap(ids: string[]): string[]; contoh(id: string): boolean; catatan(): Catat[];
  denganAbsensi(recs: Catat[], ids: string[]): Catat[];
  rekap(ids: string[], recs: Catat[]): Rekap;
  urut(ids: string[]): string[]; siswa(id: string): { nis?: unknown; nama?: unknown; kelas?: unknown }; nama(id: string): string;
  pkl(id: string): boolean; statusHari(ids: string[], recs: Catat[]): Status[];
  tandaWaktu(a: Catat): string; tipe(t: string): string; foto(a: Catat): string; ymd(ms?: number): string;
  ganda(recs: Catat[]): unknown; arsip(): unknown;
  bingkai(bk: unknown): void; gambar(nama: string, id: string, data: unknown): void;
};

export function susun(d: AlatLayar) {
  const { st, rb, ops, form: F, daftar: s } = d;
  const op = ops.find((x) => x.key === rb);
  const BK = {
    segar: !!st.segarBusy, info: d.info, isi: 'aktif', atur: { ringkas: '', buka: false },
    link: { jumlah: 0, buka: false }, ganda: null as unknown, arsip: null as unknown,
  };
  if (!ops.length) { BK.isi = 'tanpaRombel'; d.bingkai(BK); return; }
  const PG = {
    rombel: ops.map((x) => ({ key: String(x.key), nama: String(x.nama) })), rb: String(rb), jamMasuk: String(F.jamMasuk || ''),
    radius: String(F.radius), lat: String(F.lat), lng: String(F.lng), tolak: F.tolak === 'tolak' ? 'tolak' : 'tandai',
    pesan: st.lokMsg || '', jumlah: op ? op.ids.length : 0, ada: !!s, aktif: !s || s.aktif !== false,
  };
  if (!s) { BK.isi = 'belumAktif'; d.bingkai(BK); d.gambar('selfieAtur', 'aks-pg', PG); return; }
  BK.atur = {
    ringkas: `${s.aktif !== false ? 'Aktif' : 'Nonaktif'} · ${(s.ids || []).length} siswa · batas masuk ${F.jamMasuk || '-'}`,
    buka: !!(st.dirty || st.buka.set),
  };
  const asli = d.idsRekap(s.ids || []), anggota = d.idsRekap(op?.ids || []);
  // siswa contoh: tampil hanya untuk admin dan dihitung terpisah, agar absen uji tidak menambah hari kelas (alpa) siswa asli
  const semua = [...(s.ids || []), ...(op?.ids || [])];
  const contoh = d.admin && d.tampilContoh ? semua.filter((id, i) => semua.indexOf(id) === i && d.contoh(id)) : [];
  const ids = [...asli, ...contoh];
  const asliRecs = d.catatan().filter((x) => ids.includes(x.sid));
  const recs = d.denganAbsensi(asliRecs, ids);
  const R = d.rekap(asli, recs.filter((x) => asli.includes(x.sid)));
  if (contoh.length) Object.assign(R.per, d.rekap(contoh, recs.filter((x) => contoh.includes(x.sid))).per);
  // peringatan: daftar tersimpan beda dengan anggota rombel, atau ada absen dari siswa yang tidak ada di daftar
  const beda = selisihDaftar(asli, anggota);
  const luar = new Map<string, string>();
  for (const x of d.catatan()) {
    if (x.rb === rb && x.tanggal === st.tgl && !ids.includes(x.sid) && d.idsRekap([x.sid]).length) luar.set(x.sid, x.nama || x.sid);
  }
  const PR = { tersimpan: asli.length, anggota: anggota.length, baru: beda.baru, keluar: beda.keluar, luar: [...luar.values()].slice(0, 6).map(String), jumlahLuar: luar.size };
  const urut = d.urut(ids), kini = Date.now();
  const rk = urut.map((id) => {
    const p = R.per[id]!, lk = linkSiswa(st.tautan, rb, id, kini), I = d.siswa(id);
    return { id: String(id), nis: String(I.nis || '-'), nama: String(I.nama), kelas: String(I.kelas), H: p.H, T: p.T, I: p.I, S: p.S, A: p.A, link: lk ? String((lk as { id: unknown }).id) : '' };
  });
  const hr = recs.filter((x) => x.tanggal === st.tgl);
  const kh = kepalaHari(urut, hr, (id: string) => d.pkl(id));
  const hd = d.statusHari(urut, hr).map((x) => {
    const A = hr.filter((r) => r.sid === x.id).sort((a, b) => String(a.jam).localeCompare(String(b.jam)));
    return {
      id: x.id, nis: x.nis, nama: x.nama, kelas: x.kelas, status: x.status, info: ringkasCatatan(A),
      tanda: A.map((a) => d.tandaWaktu(a)).filter(Boolean)[0] || '',
      foto: A.filter((a) => a.foto || a.fotoAda).map((a) => ({ id: String(a.id), ket: `${d.tipe(a.tipe)} ${a.jam || ''}`, src: d.foto(a) || '' })),
      hapus: d.admin && d.online ? A.filter((a) => d.bisaHapus(String(a.id))).map((a) => ({ id: String(a.id), label: `${d.tipe(a.tipe)} ${a.jam || ''}`.trim() })) : [],
    };
  });
  const L = st.tautan.filter((x: { rb?: string }) => x.rb === rb);
  BK.ganda = d.ganda(asliRecs); BK.arsip = d.arsip();
  const LK = {
    durasi: st.durasi, pesan: st.msg || '',
    kosong: d.online ? (st.tautanMuat ? 'Belum ada link untuk rombel ini.' : 'Memuat…') : 'Link report butuh koneksi Appwrite.',
    baris: barisLink(st.tautan, rb, (id: string) => d.nama(id), (ms?: number) => d.ymd(ms), kini),
  };
  BK.link = { jumlah: L.length, buka: !!(st.msg || st.buka.link) };
  d.bingkai(BK);
  d.gambar('selfieAtur', 'aks-pg', PG);
  d.gambar('selfiePeriksa', 'aks-pr', PR);
  d.gambar('selfieKepalaHari', 'aks-kh', { tgl: st.tgl, sudah: kh.sudah, wajib: kh.wajib, pkl: kh.pkl, contoh: contoh.length > 0, cek: kh.cek, rombel: d.ops.map(o => ({ k: String(o.key), nama: String(o.nama) })), rb: String(d.rb), ubah: d.ubah });
  d.gambar('selfieKepalaBulan', 'aks-kb', { bulan: st.bulan, hari: R.hari, ubah: d.ubah });
  d.gambar('selfieHarian', 'aks-hr', { baris: hd, kunci: `${d.rb}|${st.tgl}` });
  const M = d.matriks(ids, recs);
  d.gambar('selfieRekap', 'aks-rk', { baris: rk, kunci: `${d.rb}|${st.bulan}`, matriks: { tanggal: M.tanggal, baris: urut.map((id) => ({ nama: String(d.siswa(id).nama), sel: M.sel(id) })) } });
  d.gambar('selfieLink', 'aks-lk', LK);
}

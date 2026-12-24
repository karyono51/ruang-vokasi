/** Padanan pkAbsenBuka, pilih jenis, dan pkAbsenKirim di js/pkl.js. Data, GPS, dan penyimpanan disuntik lewat A. */
import { periksaKirim, periksaLokasi } from './kirimAbsen';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Data = any;
export type Alat = {
  PK: Data; user(): Data; hariIni(): string; jam(): string; peran(): string; tugas(sid: string): Data; tempat(id: string): Data;
  wajib(tipe: string): unknown; tolak(): string; berkoordinat(tp: Data): boolean; kunci(sid: string): Data; malam(sid: string): Data;
  absen(): Data[]; nama: Record<string, string>; jarak(a: number, b: number, c: number, d: number): number;
  id(sid: string, tgl: string, tipe: string): string; simpan(o: Data): Promise<unknown>; muat(): void;
  gpsSegar(cb: () => void): void; gambar(): void; toast(m: string): void; tunggu(cb: () => void, ms: number): void;
};

export function kirim(A: Alat) {
  const PK = A.PK;
  if (PK.kirim) return;
  const f = PK.f || {}, me = A.user(), tg = A.tugas(me.id), hariIni = A.hariIni(), tipe: string = f.tipe;
  const H = periksaKirim({ f, sid: me.id, hariIni, peran: A.peran(), ditempatkan: !!tg, wajib: A.wajib(tipe), nama: A.nama[tipe] || '',
    belumDibuka: () => A.kunci(me.id).mulai, masukMalam: () => A.malam(me.id), absen: A.absen });
  if (H.pesan !== undefined) { if (H.hapusFoto) f.foto = ''; PK.msg = H.pesan; A.gambar(); return; }
  const t = H.tanggal as string, tp = A.tempat(tg.tempatId), ada = A.berkoordinat(tp);
  const cek = (tipe === 'masuk' || tipe === 'pulang') && ada && A.tolak() === 'tolak';
  // PK.kirim = penjaga ketukan ganda: terkunci sebelum cek lokasi yang bisa sampai 12 detik.
  const tok = Date.now(), gagal = (m: string) => { PK.kirim = 0; PK.msg = m; A.gambar(); };
  PK.kirim = tok; PK.msg = ''; A.gambar();
  A.tunggu(() => { if (PK.kirim === tok && PK.mode === 'absen') gagal('Pengiriman terlalu lama. Periksa koneksi, lalu coba lagi.'); }, 30000);
  const lanjut = () => {
    if (PK.kirim !== tok) return;
    const g = PK.gps, L = periksaLokasi(g, tp, ada, cek, A.nama[tipe], A.jarak);
    if (L.galat) { gagal(L.galat); return; }
    const o: Data = { id: A.id(me.id, t, tipe), sid: me.id, nama: me.nama, kelas: me.kelas || '', tanggal: t, jam: A.jam(), tipe, foto: f.foto || '',
      cat: String(f.cat || '').trim(), tempatId: tg.tempatId, lokasi: L.lok, lat: g ? +g.lat.toFixed(5) : null, lng: g ? +g.lng.toFixed(5) : null,
      acc: g ? g.acc : null, jarak: L.jarak };
    if (t !== hariIni) o.malam = 1;
    A.simpan(o).then((ok) => {
      if (PK.kirim !== tok) return;
      PK.kirim = 0; PK.mode = 'list'; PK.f = null; PK.msg = '';
      if (o.dup) { PK.loaded = true; setTimeout(A.muat, 0); }
      const nama = A.nama[tipe].toLowerCase();
      A.toast(o.dup ? 'Absen ' + nama + ' hari ini sudah tercatat sebelumnya.' : ok ? 'Absen ' + nama + ' tercatat.' : 'Absen tersimpan di perangkat, akan dikirim saat online.');
      A.gambar();
    }, () => { if (PK.kirim !== tok) return; PK.kirim = 0; A.toast('Absen gagal dikirim. Coba lagi.'); A.gambar(); });
  };
  if (cek && (!PK.gps || (PK.gps.t && Date.now() - PK.gps.t > 90000))) { A.gpsSegar(lanjut); return; }
  lanjut();
}

/** Buka layar absen dengan jenis yang sudah dipilihkan; pesan = tidak bisa dibuka. */
export function buka(PK: Data, A: { pesan?: string; tipe?: string }, toast: (m: string) => void, gps: () => void, gambar: () => void) {
  if (A.pesan !== undefined) { toast(A.pesan); return; }
  PK.mode = 'absen'; PK.msg = ''; PK.absenSesi = (PK.absenSesi || 0) + 1; PK.f = { tipe: A.tipe, cat: '', foto: '' };
  gps(); gambar();
}

export function pilihJenis(PK: Data, v: string, kunci: Data, toast: (m: string) => void, gambar: () => void) {
  if (kunci[v]) { toast(kunci[v]); return; }
  PK.f.tipe = v; PK.msg = ''; gambar();
}

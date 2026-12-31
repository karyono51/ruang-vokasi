// Rapikan catatan ganda (khusus admin): pilih yang dipertahankan dan hapus sisanya (tahap A). Dipakai lewat PklInti.guruGanda.
type Catat = { id: string; tanggal: string; r?: unknown };
type Kelompok = { key: string; recs: Catat[]; hapus: Catat[] };
type Alat = { keep: Record<string, string>; sibuk: boolean; hasil: string };

export function pilih(id: string, st: Alat, d: { admin: boolean; kelompok(): Kelompok[]; gambar(): void }) {
  if (!d.admin || st.sibuk) return;
  const k = d.kelompok().find((g) => g.recs.some((x) => x.id === id));
  if (!k) return;
  st.keep[k.key] = id;
  d.gambar();
}

export async function hapus(st: Alat, d: {
  admin: boolean; online: boolean; kelompok(): Kelompok[]; yakin(kunci: string, teks: string): boolean;
  buang(id: string): Promise<unknown>; lepas(id: string): boolean; simpanLokal(): void; senin(t: string): string;
  tandaiUbah(minggu: string): void; muatHari(t: string): Promise<unknown>;
  pesan(ok: number, gagal: number, sisa: number, minggu: string[]): string; toast(t: string): void; gambar(): void;
}) {
  if (!d.admin) { d.toast('Hanya admin yang boleh menghapus catatan ganda.'); return; }
  if (st.sibuk || !d.online) return;
  const G = d.kelompok(), n = G.reduce((j, k) => j + k.hapus.length, 0);
  if (!n) { d.toast('Tidak ada catatan ganda.'); return; }
  if (!d.yakin('aksghapus' + n + '-' + G.length, `Hapus ${n} catatan ganda (${G.length} kelompok)?\nSatu catatan per kelompok dipertahankan. Penghapusan dari Appwrite tidak bisa dibatalkan; foto selfie catatan yang dibuang ikut dihapus dari Drive.`)) return;
  st.sibuk = true; st.hasil = 'Menghapus…'; d.gambar();
  let ok = 0, gagal = 0;
  const tgl = new Set<string>(), arsip = new Set<string>();
  try {
    for (const k of G) for (const o of k.hapus) {
      if (o.r && !(await d.buang(o.id))) { gagal++; continue; }
      ok++; tgl.add(o.tanggal);
      // lepas() membuang dari data lokal; true bila catatan itu juga ada di arsip Drive yang terbaca
      if (d.lepas(o.id)) arsip.add(d.senin(o.tanggal));
    }
    d.simpanLokal();
    arsip.forEach(d.tandaiUbah);
    for (const t of tgl) await d.muatHari(t);
    st.hasil = d.pesan(ok, gagal, d.kelompok().length, [...arsip]);
    st.keep = {};
  } catch (e) {
    d.simpanLokal(); // yang sudah terhapus tidak tertinggal di salinan HP
    st.hasil = 'Hapus berhenti: ' + String((e as Error)?.message || e) + ' (' + ok + ' sudah terhapus).';
  }
  st.sibuk = false; d.gambar();
}

/** Hapus satu catatan selfie dari daftar harian (khusus admin). Alatnya sama dengan hapus catatan ganda. */
export async function satu(o: { id: string; r?: unknown; tanggal: string; label: string } | undefined, st: { sibuk?: boolean }, d: {
  admin: boolean; online: boolean; yakin(kunci: string, teks: string): boolean; buang(id: string): Promise<unknown>; lepas(id: string): boolean;
  simpanLokal(): void; senin(t: string): string; tandaiUbah(minggu: string): void; muatHari(t: string): Promise<unknown>; toast(t: string): void; gambar(): void;
}) {
  if (!d.admin) { d.toast('Hanya admin yang boleh menghapus absen.'); return; }
  if (!o || st.sibuk) return;
  if (!d.online) { d.toast('Hapus hanya bisa saat online.'); return; }
  if (!d.yakin('akshapus' + o.id, `Hapus absen ${o.label} tanggal ${o.tanggal}?\nTindakan ini tidak dapat dibatalkan. Foto selfie di Drive ikut dihapus.`)) return;
  st.sibuk = true;
  try {
    if (o.r && !(await d.buang(o.id))) d.toast('Absen belum terhapus. Coba lagi.');
    else {
      if (d.lepas(o.id)) d.tandaiUbah(d.senin(o.tanggal));
      d.simpanLokal();
      await d.muatHari(o.tanggal);
      d.toast('Absen dihapus.');
    }
  } catch (e) {
    d.toast('Hapus gagal: ' + String((e as Error)?.message || e));
  }
  st.sibuk = false; d.gambar();
}

/* eslint-disable @typescript-eslint/no-explicit-any -- global aplikasi lama (JavaScript) dan dokumen mentah belum bertipe */
// Potongan bersama arsip absen.

// Global aplikasi lama (JavaScript); bentuknya milik inti aplikasi.
declare const PklInti: any, abReact: any;
export type D = Record<string, any>;
export type Hitung = { d: number; s: number; lewat: number; gagal: number };

export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const senin = (t?: string): string => PklInti.senin(t || PklInti.tambahHari(ymd(new Date()), -7));
export const akhir = (s: string): string => PklInti.tambahHari(s, 6);
export const tglPanjang = (s: string) => {
  const d = new Date(s + 'T00:00:00');
  return isNaN(d.getTime()) ? String(s) : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};
export const petaId = (L: D[]) => Object.fromEntries(L.map(x => [x.id, x])) as D;
/** Wadah kartu di halaman lama; isinya digambar komponen React lewat abReact. */
export function wadah(id: string, metode: string, data: D): string {
  abReact(metode, id, data);
  return `<div id="${id}" style="display:contents"></div>`;
}
export const hitungKosong = (): Hitung => ({ d: 0, s: 0, lewat: 0, gagal: 0 });
/* d: dihapus sekarang, s: sudah terhapus sebelumnya, lewat: berubah, gagal: masih ada. Server lama tidak mengirim dihapus/sudah: dianggap semua dihapus. */
export function tambahHitung(t: Hitung, r: D): Hitung {
  t.d += r.dihapus != null ? r.dihapus : r.ids.length;
  t.s += r.sudah || 0; t.lewat += r.berubah || 0; t.gagal += r.gagal || 0;
  return t;
}
export function pesanHapus(sekolah: string, kata: string, t: Hitung): string {
  const p = [`${t.d} ${kata} ${sekolah} dihapus sekarang`];
  if (t.s) p.push(t.s + ' sudah terhapus sebelumnya');
  if (t.lewat) p.push(t.lewat + ' berubah (arsipkan ulang dulu)');
  if (t.gagal) p.push(t.gagal + ' GAGAL dihapus, masih ada di Appwrite (cek izin hapus akun admin)');
  return p.join(', ') + '.';
}

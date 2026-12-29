// GPS dan aturan foto absen selfie siswa (dulu di js/absen-selfie.js). Geolocation dan jam diberikan dari luar agar bisa diuji.
import { wajibHadir, type Titik } from './kirim';

type Posisi = { coords: { latitude: number; longitude: number; accuracy: number } };
export type Geo = { getCurrentPosition(ok: (p: Posisi) => void, gagal: () => void, opsi?: { enableHighAccuracy: boolean; timeout: number; maximumAge: number }): void };

/** Selalu memanggil selesai satu kali: titik, atau null bila ditolak/gagal. umurMaks 0 = wajib baca baru. */
export function bacaLokasi(geo: Geo, umurMaks: number, selesai: (t: Titik | null) => void, jam: () => number = Date.now) {
  geo.getCurrentPosition(
    (p) => selesai({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy), t: jam() }),
    () => selesai(null),
    { enableHighAccuracy: true, timeout: 12000, maximumAge: umurMaks },
  );
}

/** Saat mengirim ke zona wajib, titik yang belum ada atau lebih tua dari 90 detik dibaca ulang. */
export const perluBacaUlang = (t: Titik | null | undefined, sekarang: number) => !t || (!!t.t && sekarang - t.t > 90000);

/** Masuk/Pulang menolak berkas yang dibuat lebih dari 10 menit lalu; Izin/Sakit boleh memakai foto surat lama. */
export const fotoTerlaluLama = (tipe: string, dibuat: number | undefined, sekarang: number) =>
  wajibHadir(tipe) && Math.abs(sekarang - (dibuat || 0)) > 600000;

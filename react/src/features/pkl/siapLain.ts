// Penyiapan data pengaturan, koordinat, penempatan cepat, dan draf PKL. Penyimpanan dan pesan layar tetap JavaScript.
/* eslint-disable @typescript-eslint/no-explicit-any -- dokumen mengikuti skema lama */
type Dok = any;

export function setelan(cur: Dok, kode: () => string, p: Dok, foto: () => Dok): Dok {
  const o: Dok = cur ? { ...cur } : { id: 'setelan_' + String(kode() || 'x').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20) };
  if (p.foto) o.foto = { ...foto(), ...p.foto };
  for (const k of ['tolak', 'daftar', 'libur']) if (p[k] != null) o[k] = p[k];
  return o;
}

/** Mengisi lat/lng pada o bila teks terbaca. */
export function koordinat(o: Dok, v: string, tempel: (s: string) => any, pendek: (s: string) => unknown): { galat?: string; tautan?: boolean } {
  const tp = tempel(v);
  if (!tp) {
    return pendek(v) ? { tautan: true }
      : { galat: 'Koordinat tidak terbaca. Tempel angka seperti -6.9175, 107.6191 atau tautan Google Maps lengkap.' };
  }
  o.lat = +tp[0].toFixed(6);
  o.lng = +tp[1].toFixed(6);
  return {};
}

export function cepat(m: { boleh: boolean; tempat: Dok; mulai: string; selesai: string; ids: string[]; aktif: (sid: string) => unknown; terisi: (id: string) => number }): { galat: string; baru?: undefined } | { galat?: undefined; baru: string[] } {
  if (!m.boleh) return { galat: 'Penempatan hanya diatur Admin atau Wakasek Hubin.' };
  const tp = m.tempat;
  if (!tp || !m.mulai || !m.selesai) return { galat: 'Pilih bengkel, tanggal mulai, dan tanggal selesai.' };
  if (m.selesai < m.mulai) return { galat: 'Tanggal selesai lebih awal dari mulai.' };
  const baru = m.ids.filter((sid) => !m.aktif(sid));
  if (+tp.kuota && m.terisi(tp.id) + baru.length > +tp.kuota) return { galat: 'Melebihi kuota bengkel (' + tp.kuota + ').' };
  return { baru };
}

export const pesanCepat = (jumlah: number, nama: string, tunda: number): string =>
  jumlah + ' siswa ditempatkan di ' + nama + (tunda ? ' (' + tunda + ' menunggu kirim).' : '.');

/** Draf hanya berlaku untuk pemiliknya. */
export function drafSah(teks: string | null, uid: string | undefined): Dok {
  try {
    const d = JSON.parse(teks || 'null');
    return d && uid !== undefined && d.uid === uid && d.k && d.f ? d : null;
  } catch {
    return null;
  }
}

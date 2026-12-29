// Isi dokumen yang disimpan guru: pengaturan absen selfie satu rombel dan link report.
export type FormSetelan = { jamMasuk?: string; lat?: unknown; lng?: unknown; radius?: unknown; tolak?: string };

export const PESAN_TITIK = 'Lintang dan bujur harus berupa angka yang valid (mis. -6.9175 dan 107.6191), atau kosongkan keduanya.';

/** Koordinat boleh koma desimal; harus diisi berpasangan atau dikosongkan. Radius dijepit 30 sampai 1000 m. */
export function susunSetelan(f: FormSetelan) {
  const lat = String(f.lat ?? '').trim().replace(',', '.'), lng = String(f.lng ?? '').trim().replace(',', '.');
  if ((lat || lng) && (!lat || !lng || Number.isNaN(+lat) || Number.isNaN(+lng) || Math.abs(+lat) > 90 || Math.abs(+lng) > 180)) return { pesan: PESAN_TITIK } as const;
  return {
    isi: {
      jamMasuk: /^\d{2}:\d{2}$/.test(f.jamMasuk || '') ? f.jamMasuk! : '',
      lat: lat ? +lat : null, lng: lng ? +lng : null,
      radius: Math.max(30, Math.min(1000, Number(f.radius) || 150)),
      tolak: f.tolak === 'tolak' ? 'tolak' : 'tandai',
    },
  } as const;
}

export function susunTautan(o: {
  rb: string; rn?: string; sekolah?: string; jamMasuk?: string; sid?: string; ids: string[];
  nama: (id: string) => string; kini: number; durasiHari: number; oleh: string; tanggal: string;
}) {
  const sid = o.sid || '';
  const isi = {
    rb: o.rb, rn: o.rn, sid, exp: o.kini + o.durasiHari * 86400000, aktif: true,
    ids: (sid ? [sid] : o.ids).map((id) => ({ id, nama: o.nama(id) })), jamMasuk: o.jamMasuk || '',
  };
  return {
    jenis: 'tautan', sekolah: String(o.sekolah || '').slice(0, 8), nama: String(o.rn || '').slice(0, 200),
    ts: o.kini, oleh: o.oleh.slice(0, 64), sid, tanggal: o.tanggal, payload: JSON.stringify(isi),
  };
}

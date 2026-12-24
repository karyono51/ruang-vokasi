/** Data layar formulir absen siswa. Kamera, GPS, validasi, dan antrean tetap di js/pkl.js. */
export type Masukan = {
  sesi?: number; tanggal: string; jam: string;
  f: { tipe?: string; foto?: string; cat?: string };
  tempat?: { nama?: string; lat?: unknown; lng?: unknown; radius?: unknown } | null;
  wajib: unknown; tolak?: string; berkoordinat: unknown;
  gps?: { acc: number; lat: number; lng: number } | null; gpsPesan?: string;
  jenis: Record<string, string>; ikonKamera: string; pesan?: string; kirim?: unknown;
  kunci: Record<string, string | undefined> & { mulai?: unknown };
  jarak: (a: number, b: number, c: number, d: number) => number;
};

export function dataFormAbsen(m: Masukan) {
  const { f, gps: g, kunci: K, jenis } = m;
  const tipe = f.tipe || '', hadir = tipe === 'masuk' || tipe === 'pulang', ada = m.berkoordinat, tp = m.tempat;
  const nama = jenis[tipe] ?? '', alasan = K[tipe];
  const tombolKirim = m.kirim ? 'Mengirim…' : !alasan ? 'Kirim absen' : K.mulai ? 'Belum dibuka'
    : /lengkap/.test(alasan) ? 'Sudah lengkap' : /sudah/.test(alasan) ? nama + ' sudah tercatat' : nama + ' belum bisa';
  return {
    sesi: m.sesi || 0, tanggal: m.tanggal, jam: m.jam, tempat: tp ? tp.nama : '', tipe,
    jenis: Object.keys(jenis).map((k) => ({ k, l: jenis[k] })),
    foto: f.foto || '', kosong: m.wajib ? (hadir ? 'Selfie wajib' : 'Foto wajib') : 'Foto surat/bukti (opsional)',
    tombol: f.foto ? 'Ulangi foto' : hadir ? 'Ambil selfie' : 'Ambil foto', ikonKamera: m.ikonKamera,
    lokasi: g ? 'Lokasi terbaca (akurasi ±' + g.acc + ' m).' : m.gpsPesan || 'Lokasi belum terbaca.',
    jarak: g && ada && tp ? m.jarak(Number(tp.lat), Number(tp.lng), g.lat, g.lng) : null,
    zona: hadir && ada && tp && m.tolak === 'tolak' ? 'Absen ' + nama.toLowerCase() + ' hanya diterima di dalam zona tempat PKL (radius ' + (Number(tp.radius) || 200) + ' m).' : '',
    cat: f.cat || '', labelCat: 'Catatan' + (hadir ? ' (opsional)' : ' / keterangan *'),
    pesan: m.pesan || '', kirim: !!m.kirim, tombolKirim, kunci: K,
    kunciTeks: [...new Set(['masuk', 'pulang', 'izin', 'sakit'].map((k) => K[k]).filter(Boolean))],
  };
}

/** Satu baris absen harian per siswa: jam masuk/pulang, status, lokasi, dan catatan. */
type Tugas = { sid: string; tempatId?: string; mulai?: string; selesai?: string; stub?: boolean };
type Catatan = { sid?: string; tipe?: string; jam?: string; lokasi?: string; jarak?: number | null; cat?: string };
type Lingkungan<G> = {
  kelas: (g: G) => unknown; nama: (g: G) => unknown; nis: (sid: string) => unknown;
  sudahSelesai: (sid: string) => unknown; masukKerja: (tgl: string, tempatId?: string) => unknown;
};
export type SaringAbsen = { tempat?: string; kelas?: string; siswa?: string };

export function absenHarian<G extends Tugas>(L: Lingkungan<G>, daftar: G[], catatan: Catatan[], F: SaringAbsen, d: string) {
  return daftar
    .filter((g) => (!F.tempat || g.tempatId === F.tempat) && (!F.kelas || L.kelas(g) === F.kelas) && (!F.siswa || g.sid === F.siswa))
    .map((g) => {
      const milik = catatan.filter((x) => x.sid === g.sid), ambil = (tipe: string) => milik.find((x) => x.tipe === tipe) || null;
      const m = ambil('masuk'), p = ambil('pulang'), iz = ambil('izin'), sk = ambil('sakit');
      const selesai = g.stub && L.sudahSelesai(g.sid);
      let status: string;
      if (iz) status = 'Izin';
      else if (sk) status = 'Sakit';
      else if (m) status = 'Hadir';
      else if (selesai || (!g.stub && g.selesai && d > g.selesai)) status = 'Selesai';
      else if (!g.stub && g.mulai && d < g.mulai) status = 'Belum mulai';
      else status = L.masukKerja(d, g.tempatId) ? 'Belum absen' : 'Libur';
      let lokasi = '';
      if (m) lokasi = m.lokasi === 'ya' ? 'Di lokasi' : m.lokasi === 'tidak' ? 'Di luar lokasi' + (m.jarak != null ? ' ±' + m.jarak + ' m' : '') : 'Tidak diketahui';
      return { g, d, nis: L.nis(g.sid), nama: L.nama(g), kelas: L.kelas(g), masuk: m ? m.jam || '' : '', pulang: p ? p.jam || '' : '', status, lokasi,
        cat: [m, iz, sk].map((x) => x?.cat || '').filter(Boolean).join('; ') };
    });
}

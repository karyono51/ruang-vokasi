/** Data tab Peta, pengaturan PKL, dan pesan galat lokasi. Sama dengan pkl.js versi lama. */
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export function setelan(r: D, bawaanFoto: D) {
  return {
    libur: String(r.libur || ''), tolak: r.tolak === 'tandai' ? 'tandai' : 'tolak',
    daftar: ['selalu', 'belum', 'tidak'].indexOf(r.daftar) > -1 ? r.daftar : 'belum', foto: Object.assign({}, bawaanFoto, r.foto || {}),
  };
}
const FOTO = [['masuk', 'Absen masuk (selfie)'], ['pulang', 'Absen pulang (selfie)'], ['izin', 'Izin (foto surat/bukti)'], ['sakit', 'Sakit (foto surat/bukti)'], ['jurnal', 'Jurnal kegiatan (foto kegiatan)']];
export function dataSetelan(st: D) {
  return { tolak: st.tolak, daftar: st.daftar, libur: st.libur || '', foto: FOTO.map((x) => [x[0], x[1], !!st.foto[x[0]]]) };
}
export function galatLokasi(e: { code?: number } | null | undefined) {
  const c = e && e.code;
  return (c === 1 ? 'Izin lokasi ditolak. Izinkan lokasi untuk situs ini di pengaturan peramban.' : c === 3 ? 'Lokasi belum didapat. Pastikan GPS menyala, lalu coba lagi.' : 'GPS mati atau tidak tersedia. Nyalakan Lokasi di HP, lalu coba lagi.') + ' Bisa juga pilih di peta.';
}
export type AlatPetaData = {
  tanggal: string; bengkelSaya: D[] | null; absen: D[]; tempat: D[]; tugas: D[]; guruId(): string; tersembunyi(g: D): boolean;
  guru(id: string): D | null; nama(g: D): string; kelas(g: D): string; masukKerja(tempatId: string): boolean;
};
export function dataPeta(P: AlatPetaData) {
  const d = P.tanggal, sy = P.bengkelSaya, A: D = {}, T: D = {};
  const angka = (x: unknown) => (x === '' || x == null || isNaN(+x) ? null : +x);
  P.absen.forEach((a) => { if (a.tanggal === d && !a.uji) (A[a.sid] = A[a.sid] || {})[a.tipe] = a; });
  (sy || P.tempat).forEach((t) => { T[t.id] = { id: t.id, nama: t.nama || '', pembimbing: [], lat: angka(t.lat), lng: angka(t.lng), radius: +t.radius || 200, siswa: [] }; });
  P.tugas.forEach((g) => {
    const b = T[g.tempatId];
    if (!b || g.status !== 'aktif' || (sy && g.guruId !== P.guruId()) || P.tersembunyi(g)) return;
    const x = A[g.sid] || {}, m = x.masuk, gu = g.guruId && P.guru(g.guruId), nm = (gu && gu.nama) || g.guruNama || '';
    if (nm && b.pembimbing.indexOf(nm) < 0) b.pembimbing.push(nm);
    b.siswa.push({
      id: g.sid, nama: P.nama(g), kelas: P.kelas(g), status: x.izin ? 'izin' : x.sakit ? 'sakit' : m ? (m.lokasi === 'tidak' ? 'luar' : 'hadir') : P.masukKerja(g.tempatId) ? 'belum' : 'libur',
      masuk: m ? m.jam || '' : '', pulang: x.pulang ? x.pulang.jam || '' : '', lat: m ? angka(m.lat) : null, lng: m ? angka(m.lng) : null,
    });
  });
  return { tanggal: d, bengkel: Object.keys(T).map((k) => { const b = T[k]; b.pembimbing = b.pembimbing.join(', '); return b; }).sort((a, b) => a.nama.localeCompare(b.nama, 'id')) };
}

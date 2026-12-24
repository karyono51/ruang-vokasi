/** Excel lengkap PKL (semua lembar). Sama dengan pkXls di pkl.js versi lama; data disuntikkan lewat A. */
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type AlatBuku = {
  saya(k: string): D[]; rekap(): D[]; guru(id: string): D | null; nama(o: D): string; kelas(o: D): string; tempatNama(id: string): string;
  kunjunganAkhir(id: string): D | null | undefined; statusPks(t: D): string[]; nis(sid: string): string; tipe: D; selisih(a: D): number | null;
  cek: string[][]; cekOf(sid: string): D | null; tp: string[]; nilaiAkhir(n: D): number | null; predikat(v: number | null): string;
};
const namaGuru = (A: AlatBuku, o: D) => { const g = o.guruId && A.guru(o.guruId); return g ? g.nama : o.guruNama || ''; };
const perTanggal = (a: D, b: D) => String(a.tanggal).localeCompare(String(b.tanggal));

export function lembar(A: AlatBuku): [string, D[]][] {
  return [
    ['Tempat PKL', A.saya('tempat').map((t) => { const k = A.kunjunganAkhir(t.id); return { Nama: t.nama, Bidang: t.bidang || '', Alamat: t.alamat || '', Kota: t.kota || '', Lokasi: t.negeri === 'luar' ? 'Luar negeri' : 'Dalam negeri', Telepon: t.telp || '', Pimpinan: t.pimpinan || '', Instruktur: t.instruktur || '', 'Kontak instruktur': t.instrTelp || '', Kuota: t.kuota || '', 'Siswa aktif': A.saya('tugas').filter((x) => x.tempatId === t.id && x.status === 'aktif').length, 'Jam kerja': t.jam || '', 'No. PKS sekolah': t.pks || '', 'No. PKS mitra': t.pksMitra || '', 'PKS mulai': t.pksMulai || '', 'PKS selesai': t.pksSelesai || '', 'Status PKS': A.statusPks(t)[1], Fasilitas: t.fasilitas || '', 'Monitoring terakhir': k ? k.tanggal : '' }; })],
    ['Penempatan', A.saya('tugas').map((g) => ({ Siswa: A.nama(g), Kelas: A.kelas(g), Tempat: A.tempatNama(g.tempatId), 'Guru pembimbing': namaGuru(A, g), Instruktur: g.instruktur || '', Mulai: g.mulai || '', Selesai: g.selesai || '', Status: g.status || '' }))],
    ['Absensi', A.saya('absen').filter((x) => !x.uji).sort((a, b) => a.ts - b.ts).map((a, i) => ({ No: i + 1, NIS: A.nis(a.sid), 'Nama Lengkap': a.nama || A.nama(a), Kelas: a.kelas || A.kelas(a), Tanggal: a.tanggal, Jam: a.jam || '', Jenis: A.tipe[a.tipe] || a.tipe, Tempat: A.tempatNama(a.tempatId), Lokasi: a.lokasi === 'ya' ? 'Di lokasi' : a.lokasi === 'tidak' ? 'Di luar lokasi' : 'Tidak diketahui', 'Jarak (m)': a.jarak == null ? '' : a.jarak, Selfie: a.foto || a.fotoAda ? 'Ada' : 'Tidak', Catatan: a.cat || '', 'Selisih jam server (mnt)': A.selisih(a) === null ? '' : A.selisih(a) }))],
    ['Rekap kehadiran', A.rekap().map((x, i) => ({ No: i + 1, NIS: x.nis, 'Nama Lengkap': x.nama, Kelas: x.kelas, Tempat: x.g.stub ? '' : A.tempatNama(x.g.tempatId), Hadir: x.r.hadir, Izin: x.r.izin, Sakit: x.r.sakit, 'Tanpa keterangan': x.r.alpa, 'Masuk di luar lokasi': x.r.luar, Jurnal: x.jurnal, Kelengkapan: x.cek + '/' + A.cek.length, 'Nilai akhir': x.nilai == null ? '' : x.nilai, Guru: x.guru }))],
    ['Jurnal', A.saya('jurnal').sort(perTanggal).map((j) => ({ Tanggal: j.tanggal, Siswa: j.nama || '', Kelas: j.kelas || '', 'Unit kerja': j.unit || '', Uraian: j.uraian || '', Catatan: j.cat || '', 'Diketahui oleh': j.verif || '' }))],
    ['Monitoring', A.saya('kunjungan').sort(perTanggal).map((k) => ({ Tanggal: k.tanggal, Tempat: A.tempatNama(k.tempatId), Guru: namaGuru(A, k), Cara: k.mode === 'daring' ? 'Daring' : 'Langsung', Temuan: k.temuan || '', 'Tindak lanjut': k.tindak || '' }))],
    ['Nilai', A.saya('nilai').map((n) => { const o: D = { Siswa: n.nama || '', Kelas: n.kelas || '', Tempat: A.tempatNama(n.tempatId) }; [1, 2, 3, 4].forEach((i) => { o['TP' + i + ' ' + A.tp[i - 1]] = n['tp' + i] == null ? '' : n['tp' + i]; }); o['Nilai akhir'] = A.nilaiAkhir(n) == null ? '' : A.nilaiAkhir(n); o.Predikat = A.predikat(A.nilaiAkhir(n)); o['Catatan guru'] = n.catGuru || ''; o['Catatan instruktur'] = n.catInstr || ''; return o; })],
    ['Kelengkapan', A.saya('tugas').filter((x) => x.status !== 'dibatalkan').map((g) => { const c = A.cekOf(g.sid), o: D = { Siswa: A.nama(g), Tempat: A.tempatNama(g.tempatId) }; A.cek.forEach((x) => { o[x[1]] = c && c.items && c.items[x[0]] ? 'Ya' : 'Belum'; }); return o; })],
  ];
}

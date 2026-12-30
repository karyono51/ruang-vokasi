// Isi Excel mingguan: satu lembar per kelas, satu kolom per tanggal, lalu jumlahnya.
import { tambahHari } from '../../pkl/mingguan';

export type SiswaMinggu = { id: string; nis: string; nama: string; kelas: string };
export type Lembar = { nama: string; isi: unknown[][] };

/** Senin sampai Sabtu selalu tampil; Minggu hanya bila ada datanya. */
export function tanggalMinggu(senin: string, adaData: (t: string) => boolean): string[] {
  return [0, 1, 2, 3, 4, 5, 6].map((n) => tambahHari(senin, n)).filter((t, n) => n < 6 || adaData(t));
}

/** Urutan siswa mengikuti masukan (sudah urut NIS). Siswa tanpa data tetap ditulis. */
export function lembarMinggu(siswa: SiswaMinggu[], tanggal: string[], kode: (sid: string, t: string) => string,
  judul: (t: string) => string, alpa: boolean): Lembar[] {
  const jenis = alpa ? ['H', 'S', 'I', 'A'] : ['H', 'S', 'I'];
  const kepala = ['No', 'NIS', 'Nama Lengkap', 'Kelas', ...tanggal.map(judul), 'Hadir', 'Sakit', 'Izin', ...(alpa ? ['Alpa'] : [])];
  const kelas = [...new Set(siswa.map((s) => s.kelas))].sort((a, b) => a.localeCompare(b, 'id', { numeric: true }));
  const dipakai = new Set<string>();
  return kelas.map((k) => {
    const dasar = k.replace(/[[\]:*?/\\]/g, ' ').trim().slice(0, 28) || 'Kelas';
    let nama = dasar;
    for (let n = 2; dipakai.has(nama.toLowerCase()); n++) nama = `${dasar} ${n}`;
    dipakai.add(nama.toLowerCase());
    return {
      nama,
      isi: [kepala, ...siswa.filter((s) => s.kelas === k).map((s, i) => {
        const sel = tanggal.map((t) => kode(s.id, t));
        return [i + 1, s.nis, s.nama, s.kelas, ...sel, ...jenis.map((j) => sel.filter((x) => x === j).length)];
      })],
    };
  });
}

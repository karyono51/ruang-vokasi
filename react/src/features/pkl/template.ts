// Susunan lembar template impor PKL: baris contoh, data terisi, rujukan, dan petunjuk. Penulisan berkas XLSX tetap JavaScript.
export type Tab = 'tugas' | 'kunjungan' | 'nilai' | 'cek';
type Lembar = unknown[][];
export type Sheet = [string, Lembar, number[]];
type Obj = Record<string, unknown>;
type U = { id: string; nama: string; kelas?: string };
type Tempat = { id: string; nama: string; kota?: string; kuota?: number | string };
export type DataTemplate = {
  maks: number; tp: string[]; kolomCek: string[]; judulCek: string[];
  siswa: () => U[]; guru: () => U[]; tempat: () => Tempat[];
  nis: (u: U) => string; tempatNama: (id: unknown) => string; terisi: (id: string) => number;
  tugasSiswa: (sid: string) => unknown; tugasAktif: (sid: string) => Obj | null | undefined;
  penempatan: () => Obj[]; nilai: () => Obj[]; user: (id: unknown) => U | null | undefined;
  nama: (g: Obj) => string; kelas: (g: Obj) => string;
  nilaiAkhir: (n: Obj) => number | null; predikat: (v: number | null) => string;
  cek: (sid: unknown, kunci: string) => boolean;
};

export function petunjuk(tab: Tab, maks: number): Lembar {
 const umum=[['Sel kosong','Tidak menghapus isi yang sudah ada.'],['Baris contoh','Baris yang namanya diawali (CONTOH) dilewati otomatis.'],['Batas','Maksimal '+maks+' baris per impor. Hanya untuk Guru dan Admin. Ada pratinjau (baru, diperbarui, ditolak) sebelum diterapkan; baris yang salah tidak menggagalkan baris lain.']];
 const siswa=['Nama siswa, NIS/Username','Isi salah satunya. NIS/Username lebih pasti (angka boleh dengan atau tanpa titik dan nol di depan). Bila hanya nama: harus sama dengan nama akun; isi Kelas bila ada nama kembar.'];
 const A: Record<Tab, Lembar> = {
  tugas:[['Kolom','Aturan'],siswa,['Tempat PKL, Kota tempat','Wajib. Nama harus sama dengan yang ada di tab Tempat PKL; isi Kota bila ada nama kembar. Lihat lembar Rujukan.'],['Guru pembimbing','Boleh kosong. Nama harus sama dengan akun guru (lembar Rujukan Guru).'],['Instruktur','Kosong = ikut instruktur di data tempat.'],['Mulai, Selesai','Wajib untuk penempatan baru. yyyy-mm-dd, dd/mm/yyyy, atau sel tanggal Excel.'],['Status','Aktif, Selesai, atau Dibatalkan. Kosong pada penempatan baru = Aktif.'],['Pencocokan','Siswa + Tempat yang sudah ada = memperbarui penempatan itu (tanggal dan guru boleh diubah). Selain itu = penempatan baru.'],['Aturan','Satu penempatan aktif per siswa dan kuota tempat tetap dijaga. Memindahkan siswa: tulis baris tempat lama dengan Status Selesai, lalu baris tempat baru; baris Selesai diproses lebih dulu.'],['Peserta','Hanya siswa kelas XII atau yang sudah punya penempatan.']],
  kunjungan:[['Kolom','Aturan'],['Tanggal','Wajib. yyyy-mm-dd, dd/mm/yyyy, atau sel tanggal Excel.'],['Tempat PKL, Kota tempat','Wajib. Nama harus sama dengan tab Tempat PKL (lembar Rujukan Tempat).'],['Guru pembimbing','Kosong pada monitoring baru = guru pembimbing siswa aktif di tempat itu.'],['Cara','Kunjungan langsung atau Daring. Kosong pada monitoring baru = Kunjungan langsung.'],['Temuan, Tindak lanjut','Teks bebas.'],['Pencocokan','Tanggal + Tempat yang sama dengan data yang ada = memperbarui; selain itu = monitoring baru.']],
  nilai:[['Kolom','Aturan'],siswa,['TP1 sampai TP4','Angka 0-100 (desimal boleh). Nilai akhir dihitung otomatis dari TP yang terisi; kolom Nilai akhir dan Predikat di berkas ini hanya informasi.'],['Catatan guru, Catatan instruktur','Teks bebas.'],['Pencocokan','Satu nilai per siswa; yang sudah ada diperbarui. Baris tanpa TP dan catatan dilewati.'],['Berkas ini','Berisi siswa yang sudah ditempatkan beserta nilai saat ini, jadi tinggal diisi lalu diimpor.']],
  cek:[['Kolom','Aturan'],siswa,['11 kolom tahapan','Ya atau Belum (juga: Y, Sudah, V, 1 / Tidak, T, 0, -). Kosong = tidak diubah.'],['Pencocokan','Hanya siswa yang punya penempatan (selain Dibatalkan).'],['Berkas ini','Berisi kondisi saat ini, jadi tinggal diubah lalu diimpor.']]
 };
  return A[tab].concat(umum);
}

function rujukan(d: DataTemplate): Sheet[] {
  const sw = d.siswa().map((u) => {
    const tg = d.tugasSiswa(u.id);
    const a = d.tugasAktif(u.id);
    return [u.nama, d.nis(u), u.kelas || '', a ? 'Aktif di ' + d.tempatNama(a.tempatId) : tg ? 'Pernah ditempatkan' : 'Belum ditempatkan'];
  });
  const tm = d.tempat().map((t) => {
    const n = d.terisi(t.id);
    return [t.nama, t.kota || '', t.kuota || '', n, t.kuota ? Math.max(0, +t.kuota - n) : ''];
  });
  return [
    ['Rujukan Siswa', [['Nama siswa', 'NIS/Username', 'Kelas', 'Status'], ...sw], [28, 16, 10, 30]],
    ['Rujukan Tempat', [['Tempat PKL', 'Kota', 'Kuota', 'Terisi', 'Sisa'], ...tm], [32, 16, 8, 8, 8]],
    ['Rujukan Guru', [['Guru pembimbing'], ...d.guru().map((u) => [u.nama])], [30]],
  ];
}

/** Satu baris per siswa menurut urutan penempatan. */
function perSiswa(d: DataTemplate, isi: (g: Obj) => unknown[]): Lembar {
  const lihat = new Set<unknown>();
  const rows: Lembar = [];
  for (const g of d.penempatan()) {
    if (lihat.has(g.sid)) continue;
    lihat.add(g.sid);
    const u = d.user(g.sid);
    rows.push([d.nama(g), u ? d.nis(u) : '', d.kelas(g), d.tempatNama(g.tempatId), ...isi(g)]);
  }
  return rows;
}

const AWAL = ['Nama siswa', 'NIS/Username', 'Kelas', 'Tempat PKL'];

function utama(tab: Tab, sheet: string, d: DataTemplate): Sheet[] {
  if (tab === 'tugas') {
    return [[sheet, [['Nama siswa', 'NIS/Username', 'Kelas', 'Tempat PKL', 'Kota tempat', 'Guru pembimbing', 'Instruktur', 'Mulai', 'Selesai', 'Status'], ['(CONTOH) Ahmad Fauzi', '2603.0390', 'XII', 'PT Mitra Otomotif Sejahtera', 'Bandung', 'Bapak Guru', 'Bapak Dedi', '2026-07-01', '2027-06-30', 'Aktif']], [28, 16, 10, 30, 16, 24, 22, 12, 12, 12]], ...rujukan(d)];
  }
  if (tab === 'kunjungan') {
    return [[sheet, [['Tanggal', 'Tempat PKL', 'Kota tempat', 'Guru pembimbing', 'Cara', 'Temuan', 'Tindak lanjut'], ['2026-11-20', '(CONTOH) PT Mitra Otomotif Sejahtera', 'Bandung', 'Bapak Guru', 'Kunjungan langsung', 'Siswa mengerjakan servis berkala sesuai kompetensi.', 'Tambah variasi pekerjaan kelistrikan.']], [12, 34, 16, 24, 18, 60, 44]], ...rujukan(d).slice(1)];
  }
  if (tab === 'nilai') {
    const rows = perSiswa(d, (g) => {
      const n = d.nilai().find((x) => x.sid === g.sid) ?? {};
      const v = d.nilaiAkhir(n);
      const tp = [1, 2, 3, 4].map((i) => n['tp' + i] ?? '');
      return [...tp, v ?? '', d.predikat(v), n.catGuru || '', n.catInstr || ''];
    });
    const judul = [...AWAL, ...[1, 2, 3, 4].map((i) => 'TP' + i + ' ' + d.tp[i - 1]), 'Nilai akhir', 'Predikat', 'Catatan guru', 'Catatan instruktur'];
    return [[sheet, [judul, ...rows], [28, 16, 10, 30, 16, 16, 16, 16, 12, 16, 40, 40]]];
  }
  const rows = perSiswa(d, (g) => d.kolomCek.map((k) => (d.cek(g.sid, k) ? 'Ya' : 'Belum')));
  return [[sheet, [[...AWAL, ...d.judulCek], ...rows], [28, 16, 10, 30, ...d.judulCek.map(() => 14)]]];
}

export function susun(tab: Tab, sheet: string, d: DataTemplate): Sheet[] {
  return [...utama(tab, sheet, d), ['Petunjuk', petunjuk(tab, d.maks), [30, 110]]];
}

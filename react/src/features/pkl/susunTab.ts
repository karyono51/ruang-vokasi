/** Susunan baris tiap tab PKL untuk layar staf. Tanpa DOM dan data global; keluarannya sama dengan pkl.js versi lama. */
type Data = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type AlatTab = {
  nama(o: Data): string;
  kelas(o: Data): string;
  namaTempat(id: string): string;
  guru(id: string): { nama?: string } | null | undefined;
  tglRingkas(t: string): string;
  hari: string[][];
  cek: string[][];
  tipe: Record<string, string>;
  statusPks(t: Data): string[];
  aktifDi(tempatId: string): number;
  terisiJalan(tempatId: string): number;
  kunjunganAkhir(tempatId: string): { tanggal?: string } | null | undefined;
  hariSejak(tanggal: string | undefined): number | null;
  esc(v: string): string;
  aksi(jenis: string, id: string): string;
  thumb(o: Data): string;
  tanda(o: Data): string;
  periode(g: Data): string;
  nilaiAkhir(n: Data): number | null;
  predikat(v: number): string;
  rekap(sid: string): { sakit: number; izin: number; alpa: number };
  cekSiswa(sid: string): { items?: Data } | null | undefined;
};

const namaGuru = (A: AlatTab, o: Data): string => {
  const g = o.guruId && A.guru(o.guruId);
  return (g ? g.nama : o.guruNama || '-') as string;
};
const DIKETAHUI: Record<string, string> = { instruktur: 'instruktur', guru: 'guru pembimbing', keduanya: 'instruktur dan guru' };

export function tempat(A: AlatTab, L: Data[], bolehIsi: boolean, koordIsian: Data) {
  return L.map((t) => {
    const n = A.aktifDi(t.id), nj = A.terisiJalan(t.id), k = A.kunjunganAkhir(t.id), h = k ? A.hariSejak(k.tanggal) : null;
    return {
      id: t.id, nama: t.nama || '', bidang: t.bidang || '', alamat: [t.alamat, t.kota].filter(Boolean).join(', '),
      instruktur: t.instruktur || '', instrTelp: String(t.instrTelp || ''), jam: t.jam || '',
      hari: (A.hari.find((x) => x[0] === (t.hari || '12345')) || A.hari[0])[1], pks: A.statusPks(t),
      jumlah: n + (t.kuota ? '/' + t.kuota : '') + ' siswa',
      info: [t.pks && 'PKS sekolah: ' + t.pks, t.pksMitra && 'PKS mitra: ' + t.pksMitra, t.pksSelesai && 'berlaku s.d. ' + t.pksSelesai].filter(Boolean).join(' · '),
      fasilitas: t.fasilitas || '',
      monitor: k ? 'Monitoring terakhir ' + A.tglRingkas(k.tanggal as string) + ' (' + h + ' hari lalu)' : 'Belum pernah dimonitor',
      perluMonitor: !!(nj && (h == null || h > 30)), koord: !!(t.lat && t.lng), bolehIsi, isi: koordIsian[t.id] || '',
      surat: !!t.pksFile, aksi: A.aksi('tempat', t.id),
    };
  });
}

export function tugas(A: AlatTab, L: Data[], hariIni: string, bolehUbah: boolean) {
  return L.map((g) => ({
    id: g.id, nama: A.nama(g) || '', kelas: A.kelas(g) || '', tempat: A.namaTempat(g.tempatId), pembimbing: namaGuru(A, g),
    instruktur: g.instruktur || '', periode: A.periode(g) + (g.mulai && g.mulai > hariIni ? ' (belum mulai)' : ''),
    status: g.status || 'aktif', aksi: bolehUbah ? A.aksi('tugas', g.id) : '',
  }));
}

export function absen(A: AlatTab, L: { A: Data[]; blm: Data[]; total: number; aktif?: unknown }, H: Data[], staf: boolean, admin: boolean) {
  return {
    harian: H.map((r, i) => ({
      no: i + 1, nis: String(r.nis || '-'), nama: r.nama || '', kelas: r.kelas || '', tempat: r.g.stub ? '-' : A.namaTempat(r.g.tempatId),
      status: r.status, masuk: r.masuk || '-', pulang: r.pulang || '-', lokasi: r.lokasi || '-',
    })),
    ringkas: L.A.length + (L.aktif ? ' dari ' + L.total : '') + ' catatan · ' + L.blm.length + ' siswa belum absen'
      + (L.blm.length ? ': ' + L.blm.map((g) => A.nama(g)).join(', ') : ''),
    kosong: L.total ? 'Tidak ada catatan yang cocok dengan saringan.' : 'Belum ada absen pada tanggal ini.',
    catatan: L.A.map((a) => ({
      id: a.id, foto: A.thumb(a), tipe: A.tipe[a.tipe] || a.tipe, tanggal: a.tanggal || '', jam: a.jam || '',
      nama: a.nama && staf ? a.nama + (a.kelas ? ' (' + a.kelas + ')' : '') : '',
      lokasi: a.lokasi === 'ya' ? ['ok', 'Di lokasi'] : a.lokasi === 'tidak' ? ['warn', 'Di luar lokasi' + (a.jarak != null ? ' ±' + a.jarak + ' m' : '')] : null,
      cat: a.cat || '', terkirim: !!a.r, ...(a.arsip ? { arsip: true } : {}), tanda: A.tanda(a), hapus: admin && !a.koreksi,
    })),
  };
}

export function jurnal(A: AlatTab, L: Data[]) {
  return L.map((j) => ({
    id: j.id, tanggal: j.tanggal ? A.tglRingkas(j.tanggal) : '', unit: j.unit || '', nama: j.nama || '', uraian: j.uraian || '',
    kendala: j.kendala || '', cat: j.cat || '', diketahui: j.verif ? DIKETAHUI[j.verif] || j.verif : '', terkirim: !!j.r, foto: A.thumb(j),
  }));
}

export function kunjungan(A: AlatTab, L: Data[]) {
  return L.map((k) => ({
    id: k.id, tanggal: k.tanggal ? A.tglRingkas(k.tanggal) : '', tempat: A.namaTempat(k.tempatId), daring: k.mode === 'daring',
    guru: namaGuru(A, k), temuan: k.temuan || '', tindak: k.tindak || '', aksi: A.aksi('kunjungan', k.id),
  }));
}

export function nilai(A: AlatTab, L: Data[]) {
  return L.map((n) => {
    const v = A.nilaiAkhir(n), r = A.rekap(n.sid);
    return {
      id: n.id, nama: n.nama || '', kelas: n.kelas || '', tempat: A.namaTempat(n.tempatId),
      tp: [1, 2, 3, 4].map((i) => 'TP' + i + ': ' + (n['tp' + i] === '' || n['tp' + i] == null ? '-' : n['tp' + i])).join(' · '),
      akhir: v == null ? null : v, predikat: v == null ? '' : A.predikat(v),
      hadir: 'Kehadiran: sakit ' + r.sakit + ', izin ' + r.izin + ', tanpa keterangan ' + r.alpa,
      catGuru: n.catGuru || '', catInstr: n.catInstr || '',
      aksi: A.aksi('nilai', n.id).replace('</div>', () => '<button type="button" class="btn small" data-act="pkl-pdf-nilai" data-v="' + A.esc(n.sid) + '">PDF</button></div>'),
    };
  });
}
export function cek(A: AlatTab, L: Data[]) {
  return L.map((g) => {
    const c = A.cekSiswa(g.sid) || { items: {} };
    return { sid: g.sid, nama: A.nama(g), tempat: A.namaTempat(g.tempatId), items: A.cek.map((x) => !!(c.items && c.items[x[0]])) };
  });
}

export function rekap(A: AlatTab, L: Data[]) {
  return L.map((x) => ({
    sid: x.g.sid, nis: String(x.nis || '-'), nama: x.nama || '', kelas: x.kelas || '', tempat: x.g.stub ? '-' : A.namaTempat(x.g.tempatId), stub: !!x.g.stub,
    angka: [x.r.hadir, x.r.izin, x.r.sakit, x.r.alpa, x.r.luar, x.jurnal, x.cek + '/' + A.cek.length, x.nilai == null ? '-' : x.nilai],
  }));
}

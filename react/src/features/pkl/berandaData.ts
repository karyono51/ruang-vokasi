/** Data Beranda PKL untuk pembimbing: status siswa hari ini, hal yang perlu perhatian, dan pesan terkirim. */
type Data = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type AlatBeranda = {
  nama(o: Data): string;
  kelas(g: Data): string;
  namaTempat(id: string): string;
  /** [label status, nada warna] untuk hari ini. */
  status(g: Data, absen: Data[]): string[];
  kunjunganAkhir(tempatId: string): { tanggal?: string } | null | undefined;
  hariSejak(tanggal: string | undefined): number | null;
  tgl(t: string): string;
};
type Isian = { tugas: Data[]; absen: Data[]; jurnal: Data[]; tempat: Data[]; info: Data[] };

export function potong(s: unknown, n: number) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
}

const URUT: Record<string, number> = { 'Belum absen': 0, Izin: 1, Sakit: 1, Hadir: 2 };
const urutan = (status: string) => (URUT[status] == null ? 3 : URUT[status]);

export function staf(D: Isian, hariIni: string, A: AlatBeranda) {
  const menunggu = D.jurnal.filter((j) => !j.verif && !j.cat);
  const kendala = menunggu.filter((j) => String(j.kendala || '').trim());
  const baris = D.tugas.map((g) => {
    const st = A.status(g, D.absen.filter((x) => x.sid === g.sid));
    const terisi = D.jurnal.some((j) => j.sid === g.sid && j.tanggal === hariIni);
    return {
      sid: g.sid, nama: A.nama(g), kelas: A.kelas(g), tempat: A.namaTempat(g.tempatId), status: st[0], tone: st[1],
      jurnal: st[0] === 'Hadir' ? (terisi ? 'Jurnal terisi' : 'Jurnal belum') : '', menunggu: menunggu.filter((j) => j.sid === g.sid).length,
    };
  }).sort((a, b) => urutan(a.status) - urutan(b.status) || a.nama.localeCompare(b.nama, 'id'));
  const belum = baris.filter((r) => r.status === 'Belum absen');
  const telat = D.tempat.filter((t) => {
    if (!D.tugas.some((g) => g.tempatId === t.id && !((g.mulai && g.mulai > hariIni) || (g.selesai && g.selesai < hariIni)))) return false;
    const k = A.kunjunganAkhir(t.id);
    return (k ? (A.hariSejak(k.tanggal) as number) : 999) > 30;
  });

  const perhatian: Data[] = [];
  if (kendala.length) {
    perhatian.push({
      kunci: 'kendala', teks: kendala.length + ' siswa menulis kendala/pertanyaan yang belum dijawab',
      item: [...kendala].sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal))).slice(0, 5)
        .map((j) => ({ id: j.id, sid: j.sid, nama: A.nama(j), ket: potong(j.kendala, 140) })),
    });
  }
  if (belum.length) perhatian.push({ kunci: 'belum', teks: belum.length + ' siswa belum absen hari ini', item: belum.slice(0, 6).map((r) => ({ sid: r.sid, nama: r.nama, ket: r.tempat })) });
  if (menunggu.length) perhatian.push({ kunci: 'jurnal', teks: menunggu.length + ' jurnal menunggu catatan', tab: 'jurnal' });
  if (telat.length) perhatian.push({ kunci: 'monitor', teks: telat.length + ' tempat PKL perlu dimonitor (lebih dari 30 hari)', tab: 'kunjungan' });

  // Satu pesan ke banyak siswa tersimpan per penerima; di sini digabung per kelompok kirim.
  const grup: Record<string, Data> = {};
  D.info.forEach((x) => {
    const k = x.grup || x.id;
    const e = grup[k] || (grup[k] = { grup: k, judul: x.judul || '', untuk: x.untuk || '', tanggal: A.tgl(x.tanggal), penting: !!x.penting, jml: 0, ts: x.ts || 0 });
    e.jml++;
    if ((x.ts || 0) > e.ts) e.ts = x.ts || 0;
  });

  return {
    ringkas: { siswa: baris.length, hadir: baris.filter((r) => r.status === 'Hadir').length, belum: belum.length, menunggu: menunggu.length, kendala: kendala.length },
    perhatian, baris,
    terkirim: Object.keys(grup).map((k) => grup[k]).sort((a, b) => b.ts - a.ts).slice(0, 8),
  };
}

/** Beranda siswa: 10 pesan terbaru dan 3 catatan jurnal terbaru. `pesan` sudah urut terbaru; `dibaca` = waktu pesan terakhir yang dibaca. */
export function siswa(ditempatkan: boolean, ringkas: string[], pesan: Data[], jurnal: Data[], dibaca: number, tgl: (t: string) => string) {
  const baru = (x: Data) => (x.ts || 0) > dibaca;
  const catatan = jurnal.filter((x) => x.cat).sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)) || (b.ts || 0) - (a.ts || 0)).slice(0, 3);
  return {
    peran: 'siswa', ditempatkan, ringkas: ditempatkan ? ringkas.filter(Boolean).join(' · ') : '',
    pesan: pesan.slice(0, 10).map((x) => ({
      id: x.id, judul: x.judul || '', isi: x.isi || '', dari: x.dariNama || 'Pembimbing', tanggal: tgl(x.tanggal), penting: !!x.penting, baru: baru(x),
    })),
    baru: pesan.filter(baru).length,
    catatan: catatan.map((j) => ({ tanggal: tgl(j.tanggal), cat: j.cat || '', dari: j.diberi || '' })),
  };
}

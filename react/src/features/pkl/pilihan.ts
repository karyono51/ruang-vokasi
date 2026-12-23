/** Isi lembar pilihan tempat PKL: dikelompokkan untuk penempatan atau kunjungan. */
type Tempat = { id: string; nama?: unknown; kota?: unknown; kuota?: unknown };
type Keadaan = { n: number; jalan: number; pks: string[]; kunjungan: boolean; hari: number | null };
type Butir = { v: string; l: unknown; ket: string; off?: boolean };

export function pilihanTempat(ctx: string, tempat: Tempat[], keadaan: (t: Tempat) => Keadaan): { judul: string; isi: Butir[] }[] {
  const A: Butir[] = [], B: Butir[] = [], C: Butir[] = [];
  for (const t of tempat.slice().sort((a, b) => String(a.nama).localeCompare(String(b.nama), 'id'))) {
    const s = keadaan(t), kuota = Number(t.kuota) || 0, isi = s.n + (kuota ? '/' + kuota : '') + ' siswa';
    if (ctx === 'tugas') {
      const penuh = !!kuota && s.n >= kuota;
      (penuh ? B : A).push({ v: t.id, l: t.nama, ket: [t.kota, isi, s.pks[0] === 'bad' ? s.pks[1] : ''].filter(Boolean).join(' · '), off: penuh });
    } else {
      const pantau = s.kunjungan ? 'Terakhir dimonitor ' + s.hari + ' hari lalu' : 'Belum pernah dimonitor';
      (s.jalan ? (s.hari == null || s.hari > 30 ? A : B) : C).push({ v: t.id, l: t.nama, ket: [t.kota, isi, pantau].filter(Boolean).join(' · ') });
    }
  }
  return ctx === 'tugas'
    ? [{ judul: 'Masih ada kuota', isi: A }, { judul: 'Kuota penuh', isi: B }]
    : [{ judul: 'Perlu monitoring (lebih dari 30 hari)', isi: A }, { judul: 'Sudah dipantau', isi: B }, { judul: 'Belum ada siswa aktif', isi: C }];
}

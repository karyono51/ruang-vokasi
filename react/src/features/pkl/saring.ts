/** Saringan daftar PKL: nilai tiap atribut, pilihan beserta jumlahnya, dan daftar tersaring. Tanpa DOM dan data global. */
type Data = Record<string, unknown>;
export type AlatSaring = {
  kelas(o: Data): string;
  namaSiswa(o: Data): string;
  namaTempat(id: string): string;
  guru(id: string): { nama?: string } | null;
  berkoordinat(o: Data): unknown;
  statusPks(o: Data): string[];
  kunjunganAkhir(tempatId: unknown): { tanggal?: string } | null;
  hariSejak(tanggal: string | undefined): number | null;
  terisiJalan(tempatId: unknown): number;
};
export type Opsi = { v: string; l: string; ket: string };
export type ButirSaring = { kunci: string; label: string; judul: string; cur: string; opsi: Opsi[] };
export type Aturan = {
  atribut: string[];
  label: Record<string, string[]>;
  tetap: Record<string, Record<string, string> | undefined>;
  satuan: string;
};

const teks = (v: unknown) => String(v || '').trim();

export function nilaiAtribut(A: AlatSaring, a: string, o: Data): string {
  switch (a) {
    case 'tempat': return (o.tempatId || '') as string;
    case 'kelas': return A.kelas(o) || '';
    case 'siswa': return (o.sid || '') as string;
    case 'guru': return (o.guruId || '') as string;
    case 'status': return (o.status || 'aktif') as string;
    case 'tipe': return (o.tipe || '') as string;
    case 'verif': return o.verif || o.cat ? 'sudah' : 'belum';
    case 'koord': return A.berkoordinat(o) ? 'ada' : 'belum';
    case 'mode': return o.mode === 'daring' ? 'daring' : 'luring';
    case 'kota':
    case 'bidang': return teks(o[a]).toLowerCase();
    case 'pks': return A.statusPks(o)[1];
    case 'monitor': {
      const k = A.kunjunganAkhir(o.id), h = k ? A.hariSejak(k.tanggal) : null;
      return A.terisiJalan(o.id) && (h == null || h > 30) ? 'perlu' : 'aman';
    }
    default: return '';
  }
}

function labelAtribut(A: AlatSaring, tetap: Aturan['tetap'], a: string, v: string, o: Data): string {
  if (a === 'tempat') return A.namaTempat(v);
  if (a === 'siswa') return A.namaSiswa(o);
  if (a === 'guru') {
    const g = A.guru(v);
    return (g ? g.nama : o.guruNama || v) as string;
  }
  const t = tetap[a];
  if (t) return t[v] || v;
  if (a === 'kota' || a === 'bidang') return teks(o[a]);
  return v;
}

/** `pilihan` (keadaan saringan tab) diubah di tempat: nilai yang sudah tidak ada dikosongkan. */
export function saring<R>(A: AlatSaring, aturan: Aturan, pilihan: Record<string, string>, recs: R[], get: (r: R) => object = (r) => r as object) {
  const data = (r: R) => get(r) as Data;
  const item: ButirSaring[] = [];
  let aktif = 0, list = recs;
  for (const a of recs.length ? aturan.atribut : []) {
    const jumlah: Record<string, number> = {}, lab: Record<string, string> = {}, tetap = aturan.tetap[a];
    for (const r of recs) {
      const o = data(r), v = nilaiAtribut(A, a, o);
      if (v === '' || v == null) continue;
      jumlah[v] = (jumlah[v] || 0) + 1;
      if (lab[v] === undefined) lab[v] = labelAtribut(A, aturan.tetap, a, v, o);
    }
    if (tetap) {
      for (const v of Object.keys(tetap)) {
        if (jumlah[v] === undefined) jumlah[v] = 0;
        lab[v] = tetap[v];
      }
    }
    const kunci = Object.keys(lab);
    if (!tetap) kunci.sort((x, y) => String(lab[x]).localeCompare(String(lab[y]), 'id'));
    if (!kunci.length) continue;
    let cur = pilihan[a] || '';
    if (cur && kunci.indexOf(cur) < 0) {
      cur = '';
      pilihan[a] = '';
    }
    if (cur) {
      aktif++;
      list = list.filter((r) => nilaiAtribut(A, a, data(r)) === cur);
    }
    const [label, semua] = aturan.label[a];
    item.push({
      kunci: a, label, judul: 'Saring: ' + label, cur,
      opsi: [{ v: '', l: semua, ket: '' }, ...kunci.map((v) => ({ v, l: String(lab[v]), ket: jumlah[v] + ' ' + aturan.satuan }))],
    });
  }
  return { list, aktif, item };
}

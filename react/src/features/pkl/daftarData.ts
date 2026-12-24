/** Data daftar, rekap, dan penerima pesan Beranda PKL. Tanpa DOM dan data global; keluarannya sama dengan pkl.js dan pkl-beranda.js versi lama. */
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Teks = (o: D) => string;
const banding = (a: unknown, b: unknown) => String(a).localeCompare(String(b), 'id');

/* ---------- Urutan tiap tab (mengurutkan larik yang diberikan, seperti kode lama) ---------- */
export const urut = {
  tempat: (L: D[]) => L.sort((a, b) => banding(a.nama, b.nama)),
  tugas: (L: D[], tempat: (id: string) => string, nama: Teks) =>
    L.sort((a, b) => tempat(a.tempatId).localeCompare(tempat(b.tempatId), 'id') || nama(a).localeCompare(nama(b), 'id')),
  jurnal: (L: D[]) => L.sort((a, b) => (a.verif ? 1 : 0) - (b.verif ? 1 : 0) || String(b.tanggal).localeCompare(String(a.tanggal))),
  kunjungan: (L: D[]) => L.sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal))),
  nilai: (L: D[]) => L.sort((a, b) => banding(a.nama, b.nama)),
  nama: (L: D[], nama: Teks) => L.sort((a, b) => nama(a).localeCompare(nama(b), 'id')),
};

/* ---------- Lingkup guru pembimbing ---------- */
/** Bengkel yang dibimbing, dikunjungi, atau ditambahkan sendiri. */
export function tempatGuru(id: string, tugas: D[], kunjungan: D[], tempat: D[]) {
  const ada: D = {};
  tugas.forEach((g) => { if (g.guruId === id && g.status !== 'dibatalkan') ada[g.tempatId] = 1; });
  kunjungan.forEach((k) => { if (k.guruId === id) ada[k.tempatId] = 1; });
  return tempat.filter((t) => ada[t.id] || t.dibuatOleh === id);
}
export function sidGuru(id: string, tugas: D[]) {
  const s: D = {};
  tugas.forEach((g) => { if (g.guruId === id && g.status !== 'dibatalkan') s[g.sid] = 1; });
  return s;
}
/** Saring daftar jenis k untuk guru biasa; peran lain tidak lewat sini. */
export function lingkupGuru(k: string, L: D[], id: string, A: { tempat(): D[] | null; sid(): D | null }) {
  if (k === 'tugas') return L.filter((g) => g.guruId === id);
  if (k === 'tempat' || k === 'kunjungan') {
    const m: D = {};
    (A.tempat() || []).forEach((t) => { m[t.id] = 1; });
    return L.filter((x) => (k === 'tempat' ? m[x.id] : m[x.tempatId] || x.guruId === id));
  }
  if (k === 'absen' || k === 'jurnal' || k === 'nilai') { const s = A.sid() as D; return L.filter((x) => s[x.sid]); }
  if (k === 'info') return L.filter((x) => x.dari === id);
  return L;
}

/* ---------- Rekap per siswa ---------- */
export type AlatRekap = {
  tugas: D[]; nilai: D[]; jurnal: D[]; cek: string[][]; hanyaBimbingan: boolean; guruId: string;
  tampil(nama: string): boolean; nama: Teks; kelas: Teks; roster(): D[]; rekap(sid: string): D; cekSiswa(sid: string): D | null;
  nilaiAkhir(n: D): number | null; guru(id: string): D | null; nis(sid: string): string; banding(a: D, b: D): number;
};
export function rekapBaris(A: AlatRekap) {
  const T = A.tugas.filter((x) => x.status !== 'dibatalkan'), ada: D = {}, kt = A.hanyaBimbingan;
  T.forEach((g) => { ada[g.sid] = 1; });
  const G = T.filter((g) => A.tampil(A.nama(g)) && (!kt || g.guruId === A.guruId));
  /* siswa kelas yang belum ditempatkan tetap muncul (baris tanpa tempat), kecuali bagi guru biasa */
  if (!kt) A.roster().forEach((u) => { if (!ada[u.id]) G.push({ sid: u.id, nama: u.nama, kelas: u.kelas, sekolah: u.sekolah || '', tempatId: '', status: '', stub: true }); });
  return G.map((g) => {
    const r = A.rekap(g.sid), n = A.nilai.filter((x) => x.sid === g.sid)[0], c = A.cekSiswa(g.sid),
      nc = c ? A.cek.filter((x) => c.items && c.items[x[0]]).length : 0, gu = g.guruId && A.guru(g.guruId);
    return {
      g, r, nis: A.nis(g.sid), nama: A.nama(g), kelas: A.kelas(g), nilai: n ? A.nilaiAkhir(n) : null,
      jurnal: A.jurnal.filter((x) => x.sid === g.sid).length, cek: nc, guru: gu ? gu.nama : g.guruNama || '',
    };
  }).sort(A.banding);
}

/* ---------- Pesan Beranda: penerima ---------- */
type Opsi = (v: string, l: string, ket?: string) => { l: string };
export function opsiPenerima(G: D[], A: { opsi: Opsi; grup(g: string, o: unknown[]): unknown; nama: Teks; namaTempat(id: string): string }) {
  const tm: Record<string, number> = {}, opt: unknown[] = [A.opsi('semua', 'Semua siswa bimbingan (' + G.length + ')')];
  G.forEach((g) => { tm[g.tempatId] = (tm[g.tempatId] || 0) + 1; });
  const T = Object.keys(tm).map((id) => A.opsi('t:' + id, A.namaTempat(id), tm[id] + ' siswa')).sort((a, b) => a.l.localeCompare(b.l, 'id'));
  if (T.length > 1) opt.push(A.grup('Per tempat PKL', T));
  opt.push(A.grup('Per siswa', G.map((g) => A.opsi(g.sid, A.nama(g), A.namaTempat(g.tempatId)))));
  return opt;
}
export function penerima(G: D[], untuk: unknown) {
  const u = String(untuk || '');
  return u === 'semua' ? G : u.indexOf('t:') === 0 ? G.filter((g) => g.tempatId === u.slice(2)) : G.filter((g) => g.sid === u);
}
export function untukTeks(untuk: unknown, R: D[], nama: Teks, namaTempat: (id: string) => string) {
  const u = String(untuk || '');
  if (u === 'semua') return 'Semua siswa bimbingan';
  if (u.indexOf('t:') === 0) return 'Siswa di ' + namaTempat(u.slice(2));
  return R.length ? nama(R[0]) : 'Siswa';
}

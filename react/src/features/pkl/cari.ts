/** Pencocokan baris impor PKL dengan akun dan tempat yang ada. */
type Akun = { nama?: unknown; kelas?: unknown; username?: unknown; email?: unknown };
type Norm = (s: unknown) => string;
type Alat = { teks: Norm; norm: Norm; no: Norm; nis: (u: Akun) => unknown };

export function cariSiswa<U extends Akun>(A: Alat, r: { nis?: unknown; nama?: unknown; kelas?: unknown }, pool: U[]): { u: U } | { err: string } {
  const nis = A.teks(r.nis), nama = A.teks(r.nama), kelas = A.teks(r.kelas);
  if (nis) {
    const k = A.no(nis);
    const L = pool.filter((u) => A.no(A.nis(u)) === k || A.no(u.username) === k || A.no(String(u.email || '').split('@')[0]) === k);
    if (L.length === 1) return { u: L[0] };
    return { err: L.length ? 'NIS/Username "' + nis + '" cocok dengan ' + L.length + ' akun' : 'NIS/Username tidak ditemukan: ' + nis };
  }
  if (!nama) return { err: 'Nama siswa atau NIS/Username wajib diisi' };
  let L = pool.filter((u) => A.norm(u.nama) === A.norm(nama));
  if (kelas && L.length > 1) L = L.filter((u) => A.norm(u.kelas) === A.norm(kelas));
  if (L.length === 1) return { u: L[0] };
  return { err: L.length ? 'Ada ' + L.length + ' siswa bernama "' + nama + '". Isi NIS/Username.' : 'Siswa tidak ditemukan: ' + nama + ' (nama harus sama dengan akun, atau isi NIS/Username)' };
}

export function cariTempat<T extends { nama?: unknown; kota?: unknown }>(norm: Norm, semua: T[], nama: string, kota?: string): { t: T } | { err: string } {
  const n = norm(nama), k = norm(kota);
  const L = semua.filter((t) => norm(t.nama) === n && (!k || norm(t.kota) === k));
  if (L.length === 1) return { t: L[0] };
  return { err: L.length ? 'Ada ' + L.length + ' tempat bernama "' + nama + '". Isi kolom Kota tempat.' : 'Tempat PKL tidak ditemukan: ' + nama + (kota ? ' (' + kota + ')' : '') + '. Tambahkan dulu di tab Tempat PKL.' };
}

export function cariGuru<G extends Akun>(norm: Norm, semua: G[], nama: string): { g: G } | { err: string } {
  const L = semua.filter((u) => norm(u.nama) === norm(nama));
  if (L.length === 1) return { g: L[0] };
  return { err: L.length ? 'Ada ' + L.length + ' guru bernama "' + nama + '"' : 'Guru pembimbing tidak ditemukan: ' + nama + ' (nama harus sama dengan akun guru)' };
}

export function ringkasImpor(h: { ok: { baru?: unknown }[]; same?: number; err: unknown[] }, satuan: string): string {
  const baru = h.ok.filter((x) => x.baru).length, ubah = h.ok.length - baru;
  return [baru && baru + ' ' + satuan + ' baru', ubah && ubah + ' diperbarui', h.same && h.same + ' tidak berubah', h.err.length && h.err.length + ' ditolak']
    .filter(Boolean).join(', ');
}

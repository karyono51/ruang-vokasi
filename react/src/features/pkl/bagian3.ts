// Padanan pkBandingNis, pkAbsId, pkSlug, pkJam, pkHariSejak, pkOptSiswa, pkOptGuru, dan baris identitas di js/pkl.js. Tanpa DOM dan database.
export type U = { id: string; nama: string; kelas?: string; nis?: string };
export type Tugas = { tempatId?: string; guruId?: string; guruNama?: string; instruktur?: string; mulai?: string; selesai?: string };
const dua = (n: number) => ('0' + n).slice(-2);

export function bandingNis(a: U, b: U): number {
  const k = String(a.kelas || '').localeCompare(String(b.kelas || ''));
  if (k) return k;
  const x = String(a.nis || '').replace(/\D/g, ''), y = String(b.nis || '').replace(/\D/g, '');
  if (x && !y) return -1;
  if (!x && y) return 1;
  if (x !== y) return x.length - y.length || (x < y ? -1 : 1);
  return String(a.nama).localeCompare(String(b.nama), 'id');
}
/** ID tetap absen: kirim ulang tidak menggandakan catatan. */
export function absId(sid: unknown, tgl: unknown, tipe: string, acak: () => string): string {
  const c = ({ masuk: 'm', pulang: 'p', izin: 'i', sakit: 's' } as Record<string, string>)[tipe], x = String(sid || '');
  return c && /^[A-Za-z0-9_-]{1,25}$/.test(x) && /^\d{4}-\d{2}-\d{2}$/.test(String(tgl)) ? 'p_' + String(tgl).replace(/-/g, '') + c + x : acak();
}
export const slug = (x: unknown, n: number): string =>
  String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, n);
export function jam(ts?: number): string {
  const d = new Date(ts || Date.now());
  return dua(d.getHours()) + ':' + dua(d.getMinutes());
}
export const hariSejak = (tgl: string | undefined, kini: string): number | null =>
  tgl ? Math.floor((Date.parse(kini) - Date.parse(tgl)) / 86400000) : null;

const label = (u: U) => u.nama + (u.kelas ? ' (' + u.kelas + ')' : '');

export function optSiswa<O, G>(p: {
  ctx?: string; id?: string; sid?: string; bimbingan: Record<string, unknown> | null | undefined;
  siswa: U[]; peserta: (u: U) => boolean; nilai: (sid: string) => object | undefined; akhir: (n: object) => number | null;
  tugas: (sid: string) => Tugas | null | undefined; aktif: (sid: string, kecuali: string) => Tugas | null | undefined;
  tempat: (id?: string) => string; user: (id: string) => U | null | undefined;
  o: (v: string, l: string, ket: string, off?: boolean) => O; g: (judul: string, isi: O[]) => G;
}): (O | G)[] {
  const A: O[] = [], B: O[] = [], C: O[] = [], sy = p.bimbingan, menilai = p.ctx === 'nilai';
  p.siswa.filter(p.peserta).forEach(u => {
    if (sy && menilai && !sy[u.id]) return;
    if (menilai) {
      const n = p.nilai(u.id), tt = p.tugas(u.id), tn = tt ? p.tempat(tt.tempatId) : '';
      if (n) B.push(p.o(u.id, label(u), 'Nilai akhir ' + (p.akhir(n) ?? '-') + (tn ? ' · ' + tn : '')));
      else if (tt) A.push(p.o(u.id, label(u), tn));
      else C.push(p.o(u.id, label(u), 'Belum ditempatkan'));
    } else {
      const tg = p.aktif(u.id, p.id || '');
      if (tg && sy && !sy[u.id]) return;
      if (tg) B.push(p.o(u.id, label(u), 'Sudah aktif di ' + p.tempat(tg.tempatId), true));
      else A.push(p.o(u.id, label(u), ''));
    }
  });
  const cur = p.sid || '';
  if (cur && !p.siswa.some(u => u.id === cur)) {
    const u = p.user(cur);
    A.unshift(p.o(cur, u ? label(u) : '(siswa tidak ditemukan)', 'Akun tidak aktif'));
  }
  const semua: (O | G)[] = [p.o('', '(pilih siswa)', undefined as unknown as string)];
  if (menilai) semua.push(p.g('Belum dinilai', A), p.g('Sudah dinilai', B), p.g('Belum ditempatkan', C));
  else semua.push(p.g('Belum ditempatkan', A), p.g('Sudah punya penempatan aktif', B));
  return semua;
}

export const ketBimbing = (n: number): string => (n ? n + ' siswa bimbingan aktif' : 'Belum membimbing siswa');

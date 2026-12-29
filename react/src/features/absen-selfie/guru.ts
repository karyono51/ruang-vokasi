// Data layar guru untuk absen selfie kelas: status harian, ringkasan catatan, tanda waktu,
// selisih daftar siswa, link report, dan catatan ganda. Semua murni, tanpa DOM dan jaringan.
export type Catatan = {
  id: string; sid: string; tanggal: string; tipe: string; jam?: string; ts?: number; telat?: boolean; cat?: string;
  lokasi?: string; manual?: boolean; uji?: unknown; dibuat?: string; arsip?: unknown; r?: unknown; d?: unknown;
};

export const TIPE: Record<string, string> = { alpa: 'Alpa', masuk: 'Masuk', pulang: 'Pulang', izin: 'Izin', sakit: 'Sakit' };

/** Status satu siswa dari catatannya pada satu tanggal. Alpa > Izin > Sakit > Masuk > PKL > Belum absen. */
export function statusHari(catatan: Catatan[], pkl: boolean) {
  const pilih = (t: string) => catatan.find((x) => x.tipe === t);
  const m = pilih('masuk'), p = pilih('pulang');
  const status = pilih('alpa') ? 'Alpa' : pilih('izin') ? 'Izin' : pilih('sakit') ? 'Sakit'
    : m ? (m.telat ? 'Terlambat' : 'Hadir') : pkl ? 'PKL' : 'Belum absen';
  return { status, masuk: String(m?.jam || '-'), pulang: String(p?.jam || '-') };
}

/** Satu baris keterangan, urut jam. Masuk atau Pulang kedua dan seterusnya diberi "(ganda)". */
export function ringkasCatatan(catatan: Catatan[]): string {
  const n: Record<string, number> = {};
  return [...catatan].sort((a, b) => String(a.jam).localeCompare(String(b.jam))).map((a) => {
    const ganda = (a.tipe === 'masuk' || a.tipe === 'pulang') && (n[a.tipe] = (n[a.tipe] || 0) + 1) > 1;
    return (TIPE[a.tipe] || a.tipe) + ' ' + (a.jam || '') + (ganda ? ' (ganda)' : '') + (a.telat ? ' (terlambat)' : '')
      + (a.lokasi === 'tidak' ? ' (di luar lokasi)' : '') + (a.cat ? ' · ' + a.cat : '');
  }).join(' · ');
}

/** Jam dan tanggal absen berasal dari HP siswa: bandingkan dengan waktu terima server (WIB). Kosong = cocok. */
export function periksaWaktu(a?: Catatan | null): string {
  if (!a || a.manual || !a.dibuat || a.uji) return '';
  const t = Date.parse(a.dibuat);
  if (Number.isNaN(t)) return '';
  const w = new Date(t + 7 * 3600000).toISOString(), tg = w.slice(0, 10), jm = w.slice(11, 16);
  if (tg !== a.tanggal) return `Periksa tanggal: diterima server ${tg} ${jm} (offline atau jam HP tidak sesuai)`;
  if (!/^\d{2}:\d{2}$/.test(a.jam || '')) return '';
  const menit = (x: string) => { const [j, m] = x.split(':'); return Number(j) * 60 + Number(m); };
  return Math.abs(menit(jm) - menit(a.jam!)) > 15
    ? `Periksa jam: tercatat ${a.jam}, diterima server ${jm} (offline atau jam HP tidak sesuai)` : '';
}

/** Jumlah anggota rombel yang belum ada di daftar tersimpan, dan sebaliknya. */
export const selisihDaftar = (tersimpan: string[], anggota: string[]) => ({
  baru: anggota.filter((i) => !tersimpan.includes(i)).length,
  keluar: tersimpan.filter((i) => !anggota.includes(i)).length,
});

/** Angka di kepala daftar harian. Siswa PKL tanpa catatan tidak dihitung wajib absen. */
export function kepalaHari(urut: string[], hari: Catatan[], pkl: (sid: string) => boolean) {
  const punya = new Set(hari.map((x) => x.sid));
  const sudah = urut.filter((id) => punya.has(id));
  const diPkl = urut.filter((id) => !punya.has(id) && pkl(id));
  const cek = sudah.filter((id) => hari.some((x) => x.sid === id && periksaWaktu(x))).length;
  return { sudah: sudah.length, pkl: diPkl.length, wajib: urut.length - diPkl.length, cek };
}

export type Tautan = { id: string; rb?: string; sid?: string; rn?: string; ts: number; exp?: number };

/** Link ortu terbaru yang masih berlaku untuk satu siswa. */
export const linkSiswa = (tautan: Tautan[], rb: string, sid: string, kini: number) =>
  tautan.filter((x) => x.rb === rb && x.sid === sid && !(x.exp && x.exp < kini)).sort((a, b) => b.ts - a.ts)[0];

export function barisLink(tautan: Tautan[], rb: string, nama: (sid: string) => string, tanggal: (ms?: number) => string, kini: number) {
  return tautan.filter((x) => x.rb === rb).sort((a, b) => b.ts - a.ts).map((x) => {
    const mati = !!(x.exp && x.exp < kini);
    return {
      id: String(x.id), kelas: !x.sid, judul: x.sid ? 'Ortu · ' + nama(x.sid) : 'Kelas · ' + (x.rn || ''),
      dibuat: String(tanggal(x.ts)), sampai: mati ? '' : String(tanggal(x.exp)), mati,
    };
  });
}

/** Kelompok catatan ganda (siswa, tanggal, jenis sama). Bawaan yang dipertahankan: paling awal. */
export function kelompokGanda<T extends Catatan>(recs: T[], cocok: (x: T) => boolean, pilihan: Record<string, string>, nama: (sid: string) => string) {
  const g = new Map<string, T[]>();
  for (const x of recs) {
    if (!x || x.arsip || !x.sid || !/^\d{4}-\d{2}-\d{2}$/.test(String(x.tanggal || '')) || !TIPE[x.tipe] || !cocok(x)) continue;
    const k = `${x.sid}|${x.tanggal}|${x.tipe}`;
    const L = g.get(k);
    if (L) L.push(x); else g.set(k, [x]);
  }
  return [...g.entries()].filter(([, L]) => L.length > 1).map(([key, isi]) => {
    const L = [...isi].sort((a, b) => String(a.jam || '').localeCompare(String(b.jam || '')) || (a.ts || 0) - (b.ts || 0) || String(a.id).localeCompare(String(b.id)));
    const tetap = L.find((x) => x.id === pilihan[key]) || L[0]!;
    return { key, sid: L[0]!.sid, tanggal: L[0]!.tanggal, tipe: L[0]!.tipe, recs: L, keep: tetap.id, hapus: L.filter((x) => x.id !== tetap.id) };
  }).sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)) || nama(a.sid).localeCompare(nama(b.sid), 'id'));
}

/** Gabungkan catatan satu tanggal dari server ke salinan HP. Catatan lokal yang belum terkirim (tanpa r, atau d) dipertahankan. */
export function gabungHari<T extends Catatan>(lokal: T[], server: T[], tgl: string): T[] {
  const ada = new Set(server.map((x) => x.id));
  const sisa = lokal.filter((x) => !(x.tanggal === tgl && x.r && !x.d && !ada.has(x.id))).filter((x) => !ada.has(x.id) || !x.r || x.d);
  const idSisa = new Set(sisa.map((x) => x.id));
  return sisa.concat(server.filter((x) => !idSisa.has(x.id)));
}

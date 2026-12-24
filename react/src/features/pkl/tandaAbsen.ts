/** Peringatan pada catatan absen PKL: [label, keterangan] atau null bila wajar. */
type Data = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** Waktu server dikurangi waktu tombol ditekan, dalam menit. null bila belum terkirim. */
export function selisihMenit(a: Data | null | undefined) {
  if (!a || !a.dibuat || !a.ts) return null;
  const server = Date.parse(a.dibuat);
  return isNaN(server) ? null : Math.round((server - a.ts) / 60000);
}

export function fmtMenit(menit: number) {
  const m = Math.abs(menit);
  return m >= 60 ? Math.floor(m / 60) + ' j ' + (m % 60) + ' mnt' : m + ' mnt';
}

export function peringatan(a: Data): [string, string] | null {
  if (a.koreksi) return ['Koreksi guru', String(a.olehNama || '')];
  if (a.malam) return null;
  if (a.uji) return ['Data uji coba admin', 'tidak dihitung di rekap'];
  if (!a.dibuat) return null;
  // Tanggal server menurut WIB.
  const tanggalServer = new Date(Date.parse(a.dibuat) + 7 * 3600000).toISOString().slice(0, 10);
  if (tanggalServer !== a.tanggal) return ['Periksa tanggal', 'diterima server ' + tanggalServer + ' (offline atau jam HP tidak sesuai)'];
  // Toleransi: maju 5 menit (selisih jam kecil), terlambat 15 menit (unggah selfie di sinyal lemah).
  const m = selisihMenit(a);
  if (m === null) return null;
  if (m < -5) return ['Jam HP maju', '±' + fmtMenit(m) + ' lebih awal dari jam server (jam HP tidak sesuai)'];
  if (m > 15) return ['Terkirim terlambat', '±' + fmtMenit(m) + ' setelah absen ditekan (offline, atau jam HP dimundurkan)'];
  return null;
}

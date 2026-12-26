// Koreksi absen oleh guru dan berkas kalender pengingat jurnal (padanan fungsi lama di js/pkl.js).
type Catatan = { id?: string; sid?: string; nama?: string; kelas?: string; sekolah?: string; tanggal?: string; tipe?: string; cat?: string; oleh?: string; ts?: number; r?: number };

/** Koreksi menggantikan seluruh absen siswa pada tanggal itu; 'alpa' hanya membatalkan. */
export function terapkanKoreksi(A: Catatan[], K: Catatan[]) {
  const ganti = new Set(K.map(k => k.sid + '|' + k.tanggal));
  return [...A.filter(a => !ganti.has(a.sid + '|' + a.tanggal)), ...K.filter(k => k.tipe !== 'alpa').map(k => (
    { id: k.id, sid: k.sid, nama: k.nama, kelas: k.kelas, sekolah: k.sekolah, tanggal: k.tanggal, tipe: k.tipe, cat: k.cat, olehNama: k.oleh, jam: '', ts: k.ts, lokasi: '?', koreksi: 1, r: k.r }))];
}

/** Salinan koreksi yang boleh dibaca siswa: tanpa nama dan alasan (koleksi pkl terbaca semua akun login). */
export function salinanKoreksi(k: Catatan) {
  return { id: k.id, sid: k.sid, tanggal: k.tanggal, tipe: k.tipe, sekolah: k.sekolah };
}

/** Koreksi yang salinannya belum ada atau sudah berbeda. */
export function koreksiBelumDisalin(K: Catatan[], S: Catatan[]) {
  const ada = new Set(S.filter(x => x.r).map(x => x.id + '|' + x.tipe + '|' + x.tanggal + '|' + x.sid));
  return K.filter(k => !ada.has(k.id + '|' + k.tipe + '|' + k.tanggal + '|' + k.sid));
}

/** Kelompokkan tanggal tanpa keterangan per tanggal, terbaru dulu. */
export function alpaPerTanggal(L: { sid: string; nama: string; tanggal: string[] }[]) {
  const m = new Map<string, { sid: string; nama: string }[]>();
  L.forEach(x => x.tanggal.forEach(t => { const a = m.get(t) || []; a.push({ sid: x.sid, nama: x.nama }); m.set(t, a); }));
  return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]))
    .map(([tanggal, siswa]) => ({ tanggal, siswa: siswa.sort((a, b) => a.nama.localeCompare(b.nama, 'id')) }));
}

/** Jam di akhir teks jam kerja bengkel; bawaan 16:00. */
export function jamPulang(tp?: { jam?: unknown } | null): string {
  const m = /(\d{1,2})[.:](\d{2})\s*$/.exec(String((tp && tp.jam) || ''));
  return m && +m[1] < 24 && +m[2] < 60 ? ('0' + m[1]).slice(-2) + ':' + m[2] : '16:00';
}

const dua = (n: number) => String(n).padStart(2, '0');

export function ics(g: { id?: string; mulai?: string; selesai?: string }, tp: { jam?: unknown } | null | undefined, jadwal: string, hariIni: string, kini: Date): string {
  const [hari, teksLibur = ''] = jadwal.split('|'), libur = teksLibur.split(',').filter(Boolean);
  const jam = jamPulang(tp).replace(':', '') + '00', d = new Date((g.mulai && g.mulai > hariIni ? g.mulai : hariIni) + 'T00:00:00');
  while (!hari.includes(String(d.getDay()))) d.setDate(d.getDate() + 1);
  const by = hari.split('').map(x => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][+x]).join(',');
  const tgl = d.getFullYear() + dua(d.getMonth() + 1) + dua(d.getDate());
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ruang Vokasi//PKL//ID', 'BEGIN:VEVENT', 'UID:jurnal-' + g.id + '@ruang-vokasi',
    'DTSTAMP:' + kini.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), 'DTSTART:' + tgl + 'T' + jam, 'DURATION:PT15M',
    'RRULE:FREQ=WEEKLY;BYDAY=' + by + (g.selesai ? ';UNTIL=' + g.selesai.replace(/-/g, '') + 'T235959' : ''),
    ...(libur.length ? ['EXDATE:' + libur.map(x => x.replace(/-/g, '') + 'T' + jam).join(',')] : []),
    'SUMMARY:Isi jurnal PKL', 'DESCRIPTION:Buka Ruang Vokasi\\, menu PKL\\, Tulis jurnal.', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Isi jurnal PKL', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}

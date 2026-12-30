// Aturan layar guru absen selfie (tahap B): rekap bulanan, form pengaturan, pilihan rombel, tanggal Senin,
// dan isi kartu catatan ganda. Semua murni. Dipakai js/absen-selfie.js lewat PklInti.guruAturan.
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export const norm = (s: unknown) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const JAM = /^\d{2}:\d{2}$/;
export const telat = (jam?: string, batas?: string) => !!(batas && JAM.test(batas) && JAM.test(jam || '') && jam! > batas);

/** Rekap satu bulan. Hari kelas = hari yang ada absen Masuk; `libur` (mis. sedang PKL) tidak dihitung alpa. */
export function rekap(ids: string[], recs: D[], bulan: string, libur?: (id: string, tgl: string) => unknown) {
  const per: Record<string, { H: number; T: number; I: number; S: number; A: number }> = {};
  for (const i of ids) per[i] = { H: 0, T: 0, I: 0, S: 0, A: 0 };
  const urutan: Record<string, number> = { masuk: 3, izin: 2, sakit: 1 };
  const st = new Map<string, { sid: string; tipe: string; telat: boolean }>(), hari = new Set<string>();
  for (const r of recs) {
    if (!per[r.sid] || String(r.tanggal).slice(0, 7) !== bulan || !urutan[r.tipe]) continue;
    const k = r.sid + '|' + r.tanggal, c = st.get(k);
    if (!c || urutan[r.tipe]! > urutan[c.tipe]! || (r.tipe === 'masuk' && c.tipe === 'masuk' && r.telat && !c.telat)) {
      st.set(k, { sid: r.sid, tipe: r.tipe, telat: !!r.telat });
    }
    if (r.tipe === 'masuk') hari.add(r.tanggal);
  }
  for (const c of st.values()) {
    const p = per[c.sid]!;
    if (c.tipe === 'masuk') { p.H++; if (c.telat) p.T++; } else if (c.tipe === 'izin') p.I++; else p.S++;
  }
  for (const i of ids) {
    let n = 0;
    for (const t of hari) if (libur?.(i, t) || st.has(i + '|' + t)) n++;
    per[i]!.A = hari.size - n;
  }
  return { hari: hari.size, per };
}

export function formBawaan(s: D) {
  return { jamMasuk: s.jamMasuk || '07:00', lat: s.lat == null ? '' : s.lat, lng: s.lng == null ? '' : s.lng, radius: s.radius || 150, tolak: s.tolak || 'tandai' };
}
/** Isian yang sedang diketik dipertahankan; isian dibuat ulang bila pengaturan di server berubah. */
export function formSinkron(st: { dirty?: unknown; formSig?: string; form?: D | null }, rb: string, s: D | null) {
  const tanda = rb + '|' + (s ? [s.ts, s.lat, s.lng, s.radius, s.jamMasuk, s.tolak].join('|') : '');
  if (!st.dirty && st.formSig !== tanda) st.form = null;
  st.formSig = tanda;
  return st.form || (st.form = formBawaan(s || {}));
}

export function rombelAktif(ops: { key: string; nama: string }[], kini: string | undefined, bawaan: string) {
  if (kini && ops.some((o) => o.key === kini)) return kini;
  return (ops.find((o) => norm(o.nama) === bawaan) || ops[0])?.key || '';
}

/** Senin pada minggu tanggal `t`; `lalu` = minggu sebelumnya. */
export function senin(t: string, lalu?: boolean) {
  const d = new Date(t + 'T00:00:00');
  if (lalu) d.setDate(d.getDate() - 7);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

type Kelompok = { key: string; sid: string; tipe: string; tanggal: string; keep: string; recs: D[]; hapus: unknown[] };
export function kartuGanda(G: Kelompok[], o: {
  alat: { sibuk?: unknown; hasil?: unknown }; buka: { ganda?: unknown }; nama: (sid: string) => unknown;
  tipe: (t: string) => string; tanggal: (t: string) => string; foto: (x: D) => unknown;
}) {
  if (!G.length && !o.alat.hasil) return null;
  if (G.length && o.buka.ganda === undefined) o.buka.ganda = true;
  const n = G.reduce((j, k) => j + k.hapus.length, 0);
  return {
    buka: !!o.buka.ganda, ringkas: G.length ? `${G.length} kelompok · ${n} akan dihapus` : 'tidak ada', jumlah: n,
    sibuk: !!o.alat.sibuk, hasil: String(o.alat.hasil || ''), lebih: Math.max(0, G.length - 30),
    kelompok: G.slice(0, 30).map((k) => ({
      key: k.key, nama: String(o.nama(k.sid)), info: `${o.tipe(k.tipe)} · ${o.tanggal(k.tanggal)}`,
      baris: k.recs.map((x) => {
        const foto = !!(x.foto || x.fotoAda);
        return { id: String(x.id), teks: (x.jam || '-') + (x.cat ? ' · ' + x.cat : ''), foto, src: foto ? String(o.foto(x) || '') : '', tetap: x.id === k.keep };
      }),
    })),
  };
}

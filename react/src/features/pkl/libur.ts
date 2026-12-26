/** Baca dan ubah teks hari libur. Format tetap sama dengan aturan.tglLibur: satu baris = "tanggal [tanggal] [keterangan]". */
import { iso, tglLibur } from './aturan';

export type Butir = { dari: string; sampai: string; ket: string; teks: string };
export const MAKS_HARI = 62;

const hari = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 864e5;
export const geser = (tgl: string, n: number) => { const d = new Date(`${tgl}T00:00:00`); d.setDate(d.getDate() + n); return iso(d); };

export function urai(teks: string): { butir: Butir[]; salah: string[] } {
  const butir: Butir[] = [], salah: string[] = [];
  teks.split(/\n|;/).map(b => b.trim()).filter(Boolean).forEach(b => {
    const m = b.match(/\d{4}-\d{2}-\d{2}/g);
    const dari = m?.[0] ?? '', sampai = m?.[1] ?? dari;
    const n = hari(dari, sampai);
    if (!(n >= 0 && n < MAKS_HARI)) { salah.push(b); return; }
    const ket = b.replace(/\d{4}-\d{2}-\d{2}/g, ' ').replace(/\s(sampai|s\.d\.|s\/d|-)\s/gi, ' ').replace(/\s+/g, ' ').trim();
    butir.push({ dari, sampai, ket, teks: b });
  });
  return { butir, salah };
}

const baris = (dari: string, sampai: string, ket: string) => [dari, sampai !== dari ? sampai : '', ket].filter(Boolean).join(' ');
const gabung = (butir: string[], salah: string[]) => [...butir, ...salah].join('\n');
/** Keterangan tidak boleh memuat pemisah baris atau tanggal, agar tidak terbaca sebagai libur lain. */
const bersih = (ket: string) => ket.replace(/\d{4}-\d{2}-\d{2}/g, '').replace(/[;\n]+/g, ' ').replace(/\s+/g, ' ').trim();

export function tambah(teks: string, a: string, b: string, ket = ''): { teks: string; pesan: string } {
  const [dari, sampai] = a <= b ? [a, b] : [b, a];
  if (hari(dari, sampai) >= MAKS_HARI) return { teks, pesan: `Satu rentang paling panjang ${MAKS_HARI} hari.` };
  const ada = new Set(tglLibur(teks));
  let t = dari; while (t <= sampai && ada.has(t)) t = geser(t, 1);
  if (t > sampai) return { teks, pesan: 'Tanggal itu sudah tercatat libur.' };
  const { butir, salah } = urai(teks);
  return { teks: gabung([...butir.map(x => x.teks), baris(dari, sampai, bersih(ket))], salah), pesan: '' };
}

export function hapusButir(teks: string, i: number): string {
  const { butir, salah } = urai(teks);
  return gabung(butir.filter((_, j) => j !== i).map(x => x.teks), salah);
}

/** Membatalkan satu hari: rentang yang memuatnya dipecah, keterangan dipertahankan. */
export function hapusHari(teks: string, tgl: string): string {
  const { butir, salah } = urai(teks);
  return gabung(butir.flatMap(x => {
    if (tgl < x.dari || tgl > x.sampai) return [x.teks];
    const sisa: string[] = [];
    if (x.dari < tgl) sisa.push(baris(x.dari, geser(tgl, -1), x.ket));
    if (tgl < x.sampai) sisa.push(baris(geser(tgl, 1), x.sampai, x.ket));
    return sisa;
  }), salah);
}

/** Kotak kalender satu bulan, mulai Senin; '' = kotak kosong sebelum tanggal 1. `bulan` = "tttt-bb". */
export function kotakBulan(bulan: string): string[] {
  const awal = new Date(`${bulan}-01T00:00:00`);
  const out: string[] = Array<string>((awal.getDay() + 6) % 7).fill('');
  for (const d = new Date(awal); d.getMonth() === awal.getMonth(); d.setDate(d.getDate() + 1)) out.push(iso(d));
  return out;
}
export const geserBulan = (bulan: string, n: number) => { const d = new Date(`${bulan}-01T00:00:00`); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7); };

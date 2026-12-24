// Pembacaan baris berkas impor PKL: pengenalan judul kolom dan pemeriksaan berkas. XLSX dan penyimpanan tetap JavaScript.
import { hdr, kosong } from './tempatXls';
import type { Baris, Sel } from './impor';

export type SpecBerkas = {
  judul: string;
  kol: [string, string, string[]?][];
  wajib: string[];
  data?: string[];
  res?: (judulBaku: string) => string;
  map: Record<string, string>;
};

export function petaKolom(kol: SpecBerkas['kol']): Record<string, string> {
  const map: Record<string, string> = Object.create(null);
  for (const [kunci, label, alias = []] of kol) {
    for (const a of [hdr(label), hdr(kunci), ...alias.map(hdr)]) if (a && !map[a]) map[a] = kunci;
  }
  return map;
}

function kunciJudul(sp: SpecBerkas, judul: string): string {
  const h = hdr(judul);
  return sp.map[h] || (sp.res ? sp.res(h) : '');
}

/** Baris tanpa isian dilewati; baris berisi identitas saja dihitung "kosong" bila jenisnya punya kolom data. */
export function baris(raw: Sel[], sp: SpecBerkas): Baris[] & { kosong: number } {
  const out: Baris[] = [];
  let lewat = 0;
  raw.forEach((r0, i) => {
    const r: Sel = {};
    let ada = false;
    let data = false;
    for (const judul of Object.keys(r0)) {
      const k = kunciJudul(sp, judul);
      if (!k || kosong(r0[judul])) continue;
      if (kosong(r[k])) r[k] = r0[judul];
      ada = true;
      if (!sp.data || sp.data.includes(k)) data = true;
    }
    if (!ada) return;
    if (sp.data && !data) lewat++;
    else out.push({ line: i + 2, r });
  });
  return Object.assign(out, { kosong: lewat });
}

/** Pesan penolakan berkas, atau '' bila berkas boleh diproses. */
export function periksa(raw: Sel[], sp: SpecBerkas, maks: number): string {
  if (!raw.length) return 'Berkas kosong atau judul kolom tidak terbaca. Pakai tombol Template.';
  const kenal = Object.keys(raw[0]).map((j) => kunciJudul(sp, j));
  if (!sp.wajib.some((k) => kenal.includes(k))) return `Judul kolom tidak dikenali (${sp.judul}). Pakai tombol Template.`;
  return raw.length > maks ? `Maksimal ${maks} baris per impor.` : '';
}

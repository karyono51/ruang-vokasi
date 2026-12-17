import { pasang } from './pasang';
import Daftar from '../features/alumni/Daftar';
import Dasbor from '../features/alumni/Dasbor';
import Formulir, { type DataForm } from '../features/alumni/Formulir';
import { ringkasDasbor, saring, type Alumni, type Saringan } from '../features/alumni/inti';

// Bundel Alumni: dimuat malas oleh js/alumni.js (muatMalas) saat menu Alumni dibuka.
// Penyaringan dan perhitungan dasbor dikerjakan di sini (inti.ts); js/alumni.js hanya memberi data mentah.
export type DataDaftar = { rows: Alumni[]; f: Saringan; boleh: boolean };
export type DataDasbor = { rows: Alumni[]; th: string };

(window as unknown as { AlumniReact: object }).AlumniReact = {
  daftar: (el: Element, d: DataDaftar) => pasang(el, <Daftar semua={d.rows} tampil={saring(d.rows, d.f)} boleh={d.boleh} />),
  dasbor: (el: Element, d: DataDasbor) => pasang(el, <Dasbor d={ringkasDasbor(d.rows, d.th)} />),
  form: (el: Element, d: DataForm) => pasang(el, <Formulir d={d} />),
};

import { pasang } from './pasang';
import Isi, { type DataIsi } from '../features/absensi/Isi';
import Rekap, { type Baris } from '../features/absensi/Rekap';

// Bundel Absensi: dimuat malas oleh js/absensi.js saat tab Isi absen atau Rekap dibuka. Hitungan tetap dari js/absensi.js.
(window as unknown as { AbsensiReact: object }).AbsensiReact = {
  isi: (el: Element, d: DataIsi) => pasang(el, <Isi {...d} />),
  rekap: (el: Element, d: { baris: Baris[]; hadir: boolean }) => pasang(el, <Rekap {...d} />),
};

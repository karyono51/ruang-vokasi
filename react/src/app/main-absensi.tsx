import { pasang } from './pasang';
import Rekap, { type Baris } from '../features/absensi/Rekap';

// Bundel Absensi: dimuat malas oleh js/absensi.js saat tab Rekap dibuka. Hitungan tetap dari js/absensi.js.
(window as unknown as { AbsensiReact: object }).AbsensiReact = {
  rekap: (el: Element, d: { baris: Baris[]; hadir: boolean }) => pasang(el, <Rekap {...d} />),
};

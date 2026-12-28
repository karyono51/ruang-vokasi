import { pasang } from './pasang';
import Atas, { type DataAtas } from '../features/absensi/Atas';
import Bilah, { type DataBilah } from '../features/absensi/Bilah';
import Isi, { type DataIsi } from '../features/absensi/Isi';
import { Massal, Saring, type DataSaring } from '../features/absensi/Saring';
import Rekap, { type Baris } from '../features/absensi/Rekap';

// Bundel Absensi: dimuat malas oleh js/absensi.js saat tab Isi absen atau Rekap dibuka. Hitungan tetap dari js/absensi.js.
(window as unknown as { AbsensiReact: object }).AbsensiReact = {
  atas: (el: Element, d: DataAtas) => pasang(el, <Atas {...d} />),
  bilah: (el: Element, d: DataBilah) => pasang(el, <Bilah {...d} />),
  isi: (el: Element, d: DataIsi) => pasang(el, <Isi {...d} />),
  saring: (el: Element, d: DataSaring) => pasang(el, <Saring {...d} />),
  massal: (el: Element, d: { belum: number }) => pasang(el, <Massal {...d} />),
  rekap: (el: Element, d: { baris: Baris[]; hadir: boolean }) => pasang(el, <Rekap {...d} />),
};

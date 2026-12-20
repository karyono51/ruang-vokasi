import { pasang } from './pasang';
import { DaftarKartuLkpd, type DataDaftarLkpd } from '../features/lkpd/DaftarKartu';

// Bundel LKPD: dimuat malas oleh js/lkpd-mode.js (muatMalas) saat daftar LKPD per kelas dibuka.
// js/lkpd-mode.js memberi data mentah (lkmReactData); kartu dan penanda dihitung di features/lkpd/daftar.ts.
(window as unknown as { LkpdReact: object }).LkpdReact = {
  daftar: (el: Element, d: DataDaftarLkpd) => pasang(el, <DaftarKartuLkpd {...d} />),
};

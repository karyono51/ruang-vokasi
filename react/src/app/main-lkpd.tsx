import { pasang } from './pasang';
import { DaftarKartuLkpd, type DataDaftarLkpd } from '../features/lkpd/DaftarKartu';
import { Pemeriksaan, type DataPemeriksaan } from '../features/lkpd/Pemeriksaan';
import { Analisa, Langkah, type DataAnalisa, type DataLangkah } from '../features/lkpd/Analisa';
import { PanelPengaturanLkpd, type DataPanelLkpd } from '../features/lkpd/PanelPengaturan';

// Bundel LKPD: dimuat malas oleh js/lkpd-mode.js (muatMalas) saat daftar LKPD per kelas dibuka.
// js/lkpd-mode.js memberi data mentah (lkmReactData untuk kartu, lkmPanelReactData untuk panel Pengaturan); kartu dan penanda dihitung di features/lkpd/daftar.ts.
(window as unknown as { LkpdReact: object }).LkpdReact = {
  daftar: (el: Element, d: DataDaftarLkpd) => pasang(el, <DaftarKartuLkpd {...d} />),
  panel: (el: Element, d: DataPanelLkpd) => pasang(el, <PanelPengaturanLkpd {...d} />),
  // E4: kartu Pemeriksaan di Lembar Kerja (js/lkpd-v2.js, lk2ReactCek)
  cek: (el: Element, d: DataPemeriksaan) => pasang(el, <Pemeriksaan {...d} />),
  // E5: kartu Analisa dan baris langkah di Lembar Kerja (js/lkpd-v2.js, lk2ReactCek)
  ana: (el: Element, d: DataAnalisa) => pasang(el, <Analisa {...d} />),
  langkah: (el: Element, d: DataLangkah) => pasang(el, <Langkah {...d} />),
};

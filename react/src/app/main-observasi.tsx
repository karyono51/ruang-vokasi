import { pasang } from './pasang';
import { AspekDetail, type GrupDetailUkk } from '../features/observasi/DetailUkk';
import { BarisRekap, type BarisRekapUkk } from '../features/observasi/RekapUkk';
import { AspekUkk, IdentitasUkk, type DataFormUkk } from '../features/observasi/FormulirUkk';
import { KartuObservasi, StatistikObservasi, type DataDaftarObservasi } from '../features/observasi/Daftar';
import { KartuUkk, StatistikUkk, type DataDaftarUkk } from '../features/observasi/DaftarUkk';

// Bundel Observasi: dimuat malas oleh js/observasi.js (daftar Observasi guru atau LKPD Praktik) dan js/observasi-ukk.js (daftar Observasi UKK).
(window as unknown as { ObservasiReact: object }).ObservasiReact = {
  daftar: (statistik: Element, kartu: Element, d: DataDaftarObservasi, sesudah?: () => void) => {
    pasang(statistik, <StatistikObservasi {...d} />);
    pasang(kartu, <KartuObservasi {...d} sesudah={sesudah} />);
  },
  formulir: (identitas: Element, butir: Element, d: DataFormUkk) => {
    pasang(identitas, <IdentitasUkk {...d.identitas} />);
    pasang(butir, <AspekUkk {...d.butir} />);
  },
  rekap: (tbody: Element, baris: BarisRekapUkk[]) => pasang(tbody, <BarisRekap baris={baris} />),
  detail: (el: Element, grup: GrupDetailUkk[]) => pasang(el, <AspekDetail grup={grup} />),
  ukk: (statistik: Element, kartu: Element, d: DataDaftarUkk, sesudah?: () => void) => {
    pasang(statistik, <StatistikUkk {...d} />);
    pasang(kartu, <KartuUkk {...d} sesudah={sesudah} />);
  },
};

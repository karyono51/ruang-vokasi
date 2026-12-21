import { pasang } from './pasang';
import { KartuObservasi, StatistikObservasi, type DataDaftarObservasi } from '../features/observasi/Daftar';

// Bundel Observasi: dimuat malas oleh js/observasi.js saat daftar Observasi guru atau LKPD Praktik dibuka.
(window as unknown as { ObservasiReact: object }).ObservasiReact = {
  daftar: (statistik: Element, kartu: Element, d: DataDaftarObservasi, sesudah?: () => void) => {
    pasang(statistik, <StatistikObservasi {...d} />);
    pasang(kartu, <KartuObservasi {...d} sesudah={sesudah} />);
  },
};

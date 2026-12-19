import { pasang } from './pasang';
import { DaftarGuru, DasborGuru, type DataDaftarGuru, type DataDasborGuru } from '../features/akademik/Guru';
import { DaftarRombel, DasborRombel, type DataDaftarRombel, type DataDasborRombel } from '../features/akademik/Rombel';

// Bundel Akademik: dimuat malas oleh js/akademik.js (muatMalas) saat menu Akademik dibuka.
// js/akademik.js memberi data mentah; kartu dan angka ringkasan dihitung di features/akademik/inti.ts.
(window as unknown as { AkademikReact: object }).AkademikReact = {
  dasborGuru: (el: Element, d: DataDasborGuru) => pasang(el, <DasborGuru {...d} />),
  daftarGuru: (el: Element, d: DataDaftarGuru) => pasang(el, <DaftarGuru {...d} />),
  dasborRombel: (el: Element, d: DataDasborRombel) => pasang(el, <DasborRombel {...d} />),
  daftarRombel: (el: Element, d: DataDaftarRombel) => pasang(el, <DaftarRombel {...d} />),
};

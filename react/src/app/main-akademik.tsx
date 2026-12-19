import { pasang } from './pasang';
import { DaftarGuru, DasborGuru, type DataDaftarGuru, type DataDasborGuru } from '../features/akademik/Guru';
import { IsianRombel, IsianProfil, PanelTugas, type DataIsianRombel, type DataPanelTugas } from '../features/akademik/Formulir';
import type { Rekaman } from '../features/akademik/inti';
import { DaftarRombel, DasborRombel, type DataDaftarRombel, type DataDasborRombel } from '../features/akademik/Rombel';

// Bundel Akademik: dimuat malas oleh js/akademik.js (muatMalas) saat menu Akademik dibuka.
// js/akademik.js memberi data mentah; kartu dan angka ringkasan dihitung di features/akademik/inti.ts.
(window as unknown as { AkademikReact: object }).AkademikReact = {
  dasborGuru: (el: Element, d: DataDasborGuru) => pasang(el, <DasborGuru {...d} />),
  daftarGuru: (el: Element, d: DataDaftarGuru) => pasang(el, <DaftarGuru {...d} />),
  dasborRombel: (el: Element, d: DataDasborRombel) => pasang(el, <DasborRombel {...d} />),
  daftarRombel: (el: Element, d: DataDaftarRombel) => pasang(el, <DaftarRombel {...d} />),
  // E3: isian formulir dan panel tugas mengajar (simpan dan validasi tetap di js/akademik.js).
  isianRombel: (el: Element, d: DataIsianRombel) => pasang(el, <IsianRombel {...d} />),
  isianProfil: (el: Element, d: { o: Rekaman }) => pasang(el, <IsianProfil {...d} />),
  panelTugas: (el: Element, d: DataPanelTugas) => pasang(el, <PanelTugas {...d} />),
};

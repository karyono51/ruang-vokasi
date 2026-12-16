import { pasang } from './pasang';
import { Judul, Ingat, type DataJudul, type DataIngat } from '../features/pkl/Rangka';
import Siswa, { type DataSiswa } from '../features/pkl/Siswa';
import AbsenForm, { type DataAbsenForm } from '../features/pkl/AbsenForm';

// Bundel khusus siswa (tanpa Leaflet): layar siswa dan formulir absen dimuat malas oleh js/pkl.js (pkReactMod).
(window as unknown as { PklSiswa: object }).PklSiswa = {
  judul: (el: Element, d: DataJudul) => pasang(el, <Judul {...d} />),
  ingat: (el: Element, d: DataIngat) => pasang(el, <Ingat {...d} />),
  siswa: (el: Element, d: DataSiswa) => pasang(el, <Siswa {...d} />),
  absenform: (el: Element, d: DataAbsenForm) => pasang(el, <AbsenForm {...d} />),
};

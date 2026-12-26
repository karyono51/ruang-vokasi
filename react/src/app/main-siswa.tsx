import { pasang } from './pasang';
import { Judul, Menu, type DataMenu, Ingat, Draf, type DataJudul, type DataIngat, type DataDraf } from '../features/pkl/Rangka';
import Siswa, { type DataSiswa } from '../features/pkl/Siswa';
import Beranda, { type DataBeranda } from '../features/pkl/Beranda';
import AbsenForm, { type DataAbsenForm } from '../features/pkl/AbsenForm';

// Bundel khusus siswa (tanpa Leaflet): layar siswa dan formulir absen dimuat malas oleh js/pkl.js (pkReactMod).
(window as unknown as { PklSiswa: object }).PklSiswa = {
  judul: (el: Element, d: DataJudul) => pasang(el, <Judul {...d} />),
  menu: (el: Element, d: DataMenu) => pasang(el, <Menu {...d} />),
  draf: (el: Element, d: DataDraf) => pasang(el, <Draf {...d} />),
  ingat: (el: Element, d: DataIngat) => pasang(el, <Ingat {...d} />),
  siswa: (el: Element, d: DataSiswa) => pasang(el, <Siswa {...d} />),
  beranda: (el: Element, d: DataBeranda) => pasang(el, <Beranda {...d} />),
  absenform: (el: Element, d: DataAbsenForm) => pasang(el, <AbsenForm {...d} />),
};

import { pasang } from './pasang';
import Siswa, { type DataSiswa } from '../features/pkl/Siswa';
import AbsenForm, { type DataAbsenForm } from '../features/pkl/AbsenForm';

// Bundel khusus siswa (tanpa Leaflet): layar siswa dan formulir absen dimuat malas oleh js/pkl.js (pkReactMod).
(window as unknown as { PklSiswa: object }).PklSiswa = {
  siswa: (el: Element, d: DataSiswa) => pasang(el, <Siswa {...d} />),
  absenform: (el: Element, d: DataAbsenForm) => pasang(el, <AbsenForm {...d} />),
};

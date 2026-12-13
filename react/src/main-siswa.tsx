import type React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import Siswa, { type DataSiswa } from './Siswa';
import AbsenForm, { type DataAbsenForm } from './AbsenForm';

// Bundel khusus siswa (tanpa Leaflet): layar siswa dan formulir absen dimuat malas oleh js/pkl.js (pkReactMod).
const akar = new WeakMap<Element, Root>();
function pasang(el: Element, isi: React.ReactNode) {
  let r = akar.get(el);
  if (!r) akar.set(el, (r = createRoot(el)));
  r.render(isi);
}
(window as unknown as { PklSiswa: object }).PklSiswa = {
  siswa: (el: Element, d: DataSiswa) => pasang(el, <Siswa {...d} />),
  absenform: (el: Element, d: DataAbsenForm) => pasang(el, <AbsenForm {...d} />),
};

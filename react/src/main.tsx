import type React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import leafletCss from 'leaflet/dist/leaflet.css?inline';
import css from './peta.css?inline';
import Peta from './Peta';
import Tempat, { type DataTempat } from './Tempat';
import Tugas, { type DataTugas } from './Tugas';
import Kunjungan, { type DataKunjungan } from './Kunjungan';
import Nilai, { type DataNilai } from './Nilai';
import Jurnal, { type DataJurnal } from './Jurnal';
import Cek, { type DataCek } from './Cek';
import RekapSiswa, { type DataRekapSiswa } from './RekapSiswa';
import Absen, { type DataAbsen } from './Absen';
import Rekap, { type DataRekap } from './Rekap';
import Formulir, { type DataFormulir } from './Formulir';
import Saring, { type DataSaring } from './Saring';
import Tempatkan, { type DataTempatkan } from './Tempatkan';
import Ringkas, { type DataRingkas } from './Ringkas';
import Setelan, { type DataSetelan } from './Setelan';
import Koreksi, { type DataKoreksi } from './Koreksi';
import type { DataPeta } from './tipe';

const akar = new WeakMap<Element, Root>();
const style = document.createElement('style');
style.textContent = leafletCss + css;
document.head.appendChild(style);

function pasang(el: Element, isi: React.ReactNode) {
  let r = akar.get(el);
  if (!r) akar.set(el, (r = createRoot(el)));
  r.render(isi);
}
(window as unknown as { PklPeta: object }).PklPeta = {
  render: (el: Element, d: DataPeta) => pasang(el, <Peta {...d} />),
  tempat: (el: Element, d: DataTempat) => pasang(el, <Tempat {...d} />),
  tugas: (el: Element, d: DataTugas) => pasang(el, <Tugas {...d} />),
  kunjungan: (el: Element, d: DataKunjungan) => pasang(el, <Kunjungan {...d} />),
  nilai: (el: Element, d: DataNilai) => pasang(el, <Nilai {...d} />),
  jurnal: (el: Element, d: DataJurnal) => pasang(el, <Jurnal {...d} />),
  cek: (el: Element, d: DataCek) => pasang(el, <Cek {...d} />),
  rekapsiswa: (el: Element, d: DataRekapSiswa) => pasang(el, <RekapSiswa {...d} />),
  absen: (el: Element, d: DataAbsen) => pasang(el, <Absen {...d} />),
  rekap: (el: Element, d: DataRekap) => pasang(el, <Rekap {...d} />),
  formulir: (el: Element, d: DataFormulir) => pasang(el, <Formulir {...d} />),
  saring: (el: Element, d: DataSaring) => pasang(el, <Saring {...d} />),
  ringkas: (el: Element, d: DataRingkas) => pasang(el, <Ringkas {...d} />),
  setelan: (el: Element, d: DataSetelan) => pasang(el, <Setelan {...d} />),
  koreksi: (el: Element, d: DataKoreksi) => pasang(el, <Koreksi {...d} />),
  tempatkan: (el: Element, d: DataTempatkan) => pasang(el, <Tempatkan {...d} />),
};

import leafletCss from 'leaflet/dist/leaflet.css?inline';
import css from '../styles/peta.css?inline';
import Peta from '../features/pkl/Peta';
import Tempat, { type DataTempat } from '../features/pkl/Tempat';
import Tugas, { type DataTugas } from '../features/pkl/Tugas';
import Kunjungan, { type DataKunjungan } from '../features/pkl/Kunjungan';
import Nilai, { type DataNilai } from '../features/pkl/Nilai';
import Jurnal, { type DataJurnal } from '../features/pkl/Jurnal';
import Cek, { type DataCek } from '../features/pkl/Cek';
import RekapSiswa, { type DataRekapSiswa } from '../features/pkl/RekapSiswa';
import Absen, { type DataAbsen } from '../features/pkl/Absen';
import Rekap, { type DataRekap } from '../features/pkl/Rekap';
import Formulir, { type DataFormulir } from '../features/pkl/Formulir';
import Saring, { type DataSaring } from '../features/pkl/Saring';
import Tempatkan, { type DataTempatkan } from '../features/pkl/Tempatkan';
import Ringkas, { type DataRingkas } from '../features/pkl/Ringkas';
import Setelan, { type DataSetelan } from '../features/pkl/Setelan';
import TabJurnal, { type DataTabJurnal } from '../features/pkl/TabJurnal';
import TabPeta, { type DataTabPeta } from '../features/pkl/TabPeta';
import { TabCek, TabKunjungan, TabNilai, type DataTabCek, type DataTabKunjungan, type DataTabNilai } from '../features/pkl/TabDaftar';
import { TabRekap, TabTempat, TabTugas, type DataTabRekap, type DataTabTempat, type DataTabTugas } from '../features/pkl/TabUtama';
import TabAbsen, { type DataTabAbsen } from '../features/pkl/TabAbsen';
import Koreksi, { type DataKoreksi } from '../features/pkl/Koreksi';
import Beranda, { type DataBeranda } from '../features/pkl/Beranda';
import { pasang } from './pasang';
import { Judul, Menu, Tombol, Draf, type DataJudul, type DataMenu, type DataTombol, type DataDraf } from '../features/pkl/Rangka';
import type { DataPeta } from '../types/tipe';

const style = document.createElement('style');
style.textContent = leafletCss + css;
document.head.appendChild(style);

(window as unknown as { PklPeta: object }).PklPeta = {
  judul: (el: Element, d: DataJudul) => pasang(el, <Judul {...d} />),
  tombol: (el: Element, d: DataTombol) => pasang(el, <Tombol {...d} />),
  draf: (el: Element, d: DataDraf) => pasang(el, <Draf {...d} />),
  menu: (el: Element, d: DataMenu) => pasang(el, <Menu {...d} />),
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
  beranda: (el: Element, d: DataBeranda) => pasang(el, <Beranda {...d} />),
  tabjurnal: (el: Element, d: DataTabJurnal) => pasang(el, <TabJurnal {...d} />),
  tabpeta: (el: Element, d: DataTabPeta) => pasang(el, <TabPeta {...d} />),
  tabkunjungan: (el: Element, d: DataTabKunjungan) => pasang(el, <TabKunjungan {...d} />),
  tabnilai: (el: Element, d: DataTabNilai) => pasang(el, <TabNilai {...d} />),
  tabcek: (el: Element, d: DataTabCek) => pasang(el, <TabCek {...d} />),
  tabtempat: (el: Element, d: DataTabTempat) => pasang(el, <TabTempat {...d} />),
  tabtugas: (el: Element, d: DataTabTugas) => pasang(el, <TabTugas {...d} />),
  tabrekap: (el: Element, d: DataTabRekap) => pasang(el, <TabRekap {...d} />),
  tababsen: (el: Element, d: DataTabAbsen) => pasang(el, <TabAbsen {...d} />),
  koreksi: (el: Element, d: DataKoreksi) => pasang(el, <Koreksi {...d} />),
  tempatkan: (el: Element, d: DataTempatkan) => pasang(el, <Tempatkan {...d} />),
};

import TombolAksi from '../../components/ui/TombolAksi';
import Absen, { type DataAbsen } from './Absen';
import AlpaKoreksi, { type DataAlpa } from './AlpaKoreksi';
import Koreksi, { type DataKoreksi } from './Koreksi';
import { BarisEkspor, KotakSaring, type DataKotakSaring, type Tombol } from './Bingkai';

export type DataTabAbsen = {
  /** null bila bukan admin */
  uji: { siswa: { sid: string; nama: string }[]; hari: string } | null;
  tanggal: string;
  koreksi: DataKoreksi;
  alpa?: DataAlpa;
  tombol: Tombol[];
  saring: DataKotakSaring;
  absen: DataAbsen;
};

// Semua aksi tetap ditangani penangan global di js/pkl.js lewat data-act, data-pkft, data-pksar, dan id pkuji-*.
function UjiCoba({ siswa, hari }: NonNullable<DataTabAbsen['uji']>) {
  return <details className="card">
    <summary><b>Uji coba absen (khusus admin)</b></summary>
    <div className="note">Data bertanda uji, tanpa selfie, tidak dihitung di rekap. Hapus setelah selesai menguji.</div>
    <label className="f">Siswa<select id="pkuji-sid">{siswa.map(s => <option key={s.sid} value={s.sid}>{s.nama}</option>)}</select></label>
    <label className="f">Tanggal<input key={hari} type="date" id="pkuji-tgl" max={hari} defaultValue={hari} /></label>
    <TombolAksi kecil nada="utama" data-act="pkl-uji" disabled={!siswa.length}>Buat data uji (Masuk)</TombolAksi>
  </details>;
}

export default function TabAbsen({ uji, tanggal, koreksi, alpa, tombol, saring, absen }: DataTabAbsen) {
  return <div className="stack" style={{ paddingTop: 0 }}>
    {uji && <UjiCoba {...uji} />}
    <Koreksi {...koreksi} />
    {alpa && <AlpaKoreksi {...alpa} />}
    <div className="card">
      <b>Absensi harian</b>
      <label className="f">Tanggal<input key={tanggal} type="date" data-pkft="" defaultValue={tanggal} /></label>
      <BarisEkspor tombol={tombol} />
      <KotakSaring tab="absen" {...saring} />
      <Absen {...absen} />
    </div>
  </div>;
}

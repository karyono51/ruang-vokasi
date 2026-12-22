import KelompokTombol from '../../components/ui/KelompokTombol';
import TombolAksi from '../../components/ui/TombolAksi';
import Absen, { type DataAbsen } from './Absen';
import Koreksi, { type DataKoreksi } from './Koreksi';
import Saring, { type ItemSaring } from './Saring';

export type DataTabAbsen = {
  /** null bila bukan admin */
  uji: { siswa: { sid: string; nama: string }[]; hari: string } | null;
  tanggal: string;
  koreksi: DataKoreksi;
  tombol: { act: string; v: string; label: string }[];
  saring: { item: ItemSaring[]; buka: boolean; aktif: number; tampil: number; total: number; satuan: string };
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

export default function TabAbsen({ uji, tanggal, koreksi, tombol, saring, absen }: DataTabAbsen) {
  return <div className="stack" style={{ paddingTop: 0 }}>
    {uji && <UjiCoba {...uji} />}
    <Koreksi {...koreksi} />
    <div className="card">
      <b>Absensi harian</b>
      <label className="f">Tanggal<input key={tanggal} type="date" data-pkft="" defaultValue={tanggal} /></label>
      {tombol.length > 0 && <KelompokTombol>
        {tombol.map(t => <TombolAksi key={t.act} kecil data-act={t.act} data-v={t.v}>{t.label}</TombolAksi>)}
      </KelompokTombol>}
      {saring.item.length > 0 && <>
        <details className="pk-sar" data-pksar="absen" open={saring.buka}>
          <summary>Saring{saring.aktif > 0 && <span className="pk-sar-n">{saring.aktif} aktif</span>}</summary>
          <Saring tab="absen" item={saring.item} />
        </details>
        {saring.aktif > 0 && <div className="note">Menampilkan {saring.tampil} dari {saring.total} {saring.satuan}. <TombolAksi kecil data-act="pkl-flt-reset" data-v="absen">Setel ulang saringan</TombolAksi></div>}
      </>}
      <Absen {...absen} />
    </div>
  </div>;
}

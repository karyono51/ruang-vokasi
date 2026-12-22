import KelompokTombol from '../../components/ui/KelompokTombol';
import TombolAksi from '../../components/ui/TombolAksi';
import { BarisEkspor, KotakSaring, type DataKotakSaring, type Tombol } from './Bingkai';
import Rekap, { type DataRekap } from './Rekap';
import RekapSiswa, { type DataRekapSiswa } from './RekapSiswa';
import Tempat, { type DataTempat } from './Tempat';
import Tempatkan, { type DataTempatkan } from './Tempatkan';
import Tugas, { type DataTugas } from './Tugas';

export type DataTabTempat = {
  judul: string; bimbingan: boolean; tombol: Tombol[]; saring: DataKotakSaring; daftar: DataTempat;
  /** tempat tanpa koordinat; null bila semua lengkap atau peran hanya melihat */
  koord: { jumlah: number; total: number; saringAktif: boolean } | null;
};
export type DataTabTugas = {
  judul: string; tombol: Tombol[]; saring: DataKotakSaring; daftar: DataTugas;
  /** null bila peran tidak boleh mengatur penempatan */
  cepat: DataTempatkan | null;
  belum: { jumlah: number; nama: string } | null;
};
export type DataTabRekap = { judul: string; catatan: string; tombol: Tombol[]; saring: DataKotakSaring; bulanan: DataRekap; daftar: DataRekapSiswa };

const Tambah = ({ k, label }: { k: string; label: string }) =>
  <KelompokTombol><TombolAksi kecil nada="utama" data-act="pkl-new" data-k={k}>{`+ ${label}`}</TombolAksi></KelompokTombol>;

export function TabTempat({ judul, bimbingan, tombol, koord, saring, daftar }: DataTabTempat) {
  return <div className="card">
    <b>{judul}</b>
    {bimbingan && <div className="note">Hanya bengkel tempat siswa bimbingan Anda.</div>}
    <Tambah k="tempat" label="Tempat PKL baru" />
    <BarisEkspor tombol={tombol} />
    {koord && <div className="note">
      <b>{`${koord.jumlah} dari ${koord.total} tempat belum berkoordinat.`}</b> Absen di tempat itu tidak bisa dicek lokasinya.{' '}
      {!koord.saringAktif && <TombolAksi kecil data-act="pkl-koord-belum">Tampilkan yang belum</TombolAksi>}
    </div>}
    <KotakSaring tab="tempat" {...saring} />
    <Tempat {...daftar} />
  </div>;
}

export function TabTugas({ judul, cepat, tombol, saring, belum, daftar }: DataTabTugas) {
  return <div className="card">
    <b>{judul}</b>
    {cepat
      ? <><Tambah k="tugas" label="Penempatan baru" /><Tempatkan {...cepat} /></>
      : <div className="note">Penempatan diatur oleh Admin atau Wakasek Hubin.</div>}
    <BarisEkspor tombol={tombol} />
    <KotakSaring tab="tugas" {...saring} />
    {belum && <details><summary className="note">{`${belum.jumlah} siswa belum ditempatkan`}</summary><div className="note">{belum.nama}</div></details>}
    <Tugas {...daftar} />
  </div>;
}

export function TabRekap({ judul, catatan, tombol, saring, bulanan, daftar }: DataTabRekap) {
  return <div className="stack" style={{ paddingTop: 0 }}>
    <div className="card"><b>Kehadiran bulanan</b><Rekap {...bulanan} /></div>
    <div className="card">
      <b>{judul}</b>
      <KelompokTombol><TombolAksi kecil nada="utama" data-act="pkl-xls">Unduh Excel</TombolAksi></KelompokTombol>
      <BarisEkspor tombol={tombol} />
      <KotakSaring tab="rekap" {...saring} />
      <div className="note">{catatan}</div>
      <RekapSiswa {...daftar} />
    </div>
  </div>;
}

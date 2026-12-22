import { BarisEkspor, KotakSaring, type DataKotakSaring, type Tombol } from './Bingkai';
import Jurnal, { type DataJurnal } from './Jurnal';

export type DataTabJurnal = { jumlah: string; tombol: Tombol[]; saring: DataKotakSaring; daftar: DataJurnal };

export default function TabJurnal({ jumlah, tombol, saring, daftar }: DataTabJurnal) {
  return <div className="card">
    <b>{`Jurnal kegiatan siswa (${jumlah})`}</b>
    <div className="note">Yang belum diberi catatan tampil lebih dulu. Maksimal 60 terbaru di layar; Excel dan PDF memuat semua yang tampil sesuai saringan.</div>
    <BarisEkspor tombol={tombol} />
    <KotakSaring tab="jurnal" {...saring} />
    <Jurnal {...daftar} />
  </div>;
}

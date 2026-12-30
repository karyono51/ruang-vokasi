import { Geser, Pilih } from './Saringan';
import type { Aksi } from './Atas';
import { geserBulan, namaBulan } from './saring';

export type DataRekapAtas = {
  aksi: Aksi;
  rombel: { k: string; nama: string }[];
  rb: string;
  bulan: string;
  jenis: 'h' | 'p';
  praktik: boolean;
  sesi: number;
  siswa: number;
};

// Isian tidak dikendalikan React (defaultValue): perubahan dibaca pendengar pusat di js/absensi.js lewat data-ab.
export default function RekapAtas({ rombel, rb, bulan, jenis, praktik, sesi, siswa, aksi }: DataRekapAtas) {
  return <div className="abs-top">
    <h2 className="abs-sr">Rekap absensi</h2>
    <Pilih rombel={rombel} rb={rb} onRombel={v => aksi.ubah('rrombel', v)} jenis={jenis} praktik={praktik} onJenis={v => aksi.klik('abrj', v)} />
    <Geser tipe="month" nilai={bulan} teks={namaBulan(bulan)} onGeser={n => aksi.ubah('rbulan', geserBulan(bulan, n))} onPilih={v => aksi.ubah('rbulan', v)} />
    <div className="row">
      <span className="pill plain">{sesi} sesi</span><span className="pill plain">{siswa} siswa</span>
      <button type="button" className="btn small primary" data-act="abxls" disabled={!sesi}>Ekspor Excel</button>
    </div>
  </div>;
}

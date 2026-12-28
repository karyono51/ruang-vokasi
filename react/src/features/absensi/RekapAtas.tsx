export type DataRekapAtas = {
  rombel: { k: string; nama: string }[];
  rb: string;
  bulan: string;
  jenis: 'h' | 'p';
  praktik: boolean;
  sesi: number;
  siswa: number;
};

// Isian tidak dikendalikan React (defaultValue): perubahan dibaca pendengar pusat di js/absensi.js lewat data-ab.
export default function RekapAtas({ rombel, rb, bulan, jenis, praktik, sesi, siswa }: DataRekapAtas) {
  return <>
    <h2 className="abs-sr">Rekap absensi</h2>
    <div className="abs-two abs-rk">
      <label className="f">Rombel
        <select data-ab="rrombel" key={rb} defaultValue={rb}>{rombel.map(o => <option value={o.k} key={o.k}>{o.nama}</option>)}</select>
      </label>
      <label className="f">Bulan<input type="month" data-ab="rbulan" key={bulan} defaultValue={bulan} /></label>
    </div>
    <div className="chips" role="group">
      <button type="button" data-act="abrj" data-v="h" aria-pressed={jenis === 'h'}>Kehadiran</button>
      {praktik && <button type="button" data-act="abrj" data-v="p" aria-pressed={jenis === 'p'}>Praktik</button>}
    </div>
    <div className="row">
      <span className="pill plain">{sesi} sesi</span><span className="pill plain">{siswa} siswa</span>
      <button type="button" className="btn small primary" data-act="abxls" disabled={!sesi}>Ekspor Excel</button>
    </div>
  </>;
}

import { daftarKelola, type Tgl } from './kelolaData';
import { namaBulan } from './saring';

export type DataKelola = { rombel: string; bulan: string; sesi: Tgl[]; selfie: Tgl[]; tanggal: (t: string) => string; hapus: (t: string) => void };

export default function Kelola({ rombel, bulan, sesi, selfie, tanggal, hapus }: DataKelola) {
  const L = daftarKelola(bulan, sesi, selfie);
  return (
    <details className="card abk">
      <summary><b>Hapus data absensi</b><span className="note">{rombel} · {namaBulan(bulan)} · {L.length ? `${L.length} tanggal` : 'belum ada data'}</span></summary>
      {L.map(b => (
        <div className="abk-r" key={b.tgl}>
          <div><b>{tanggal(b.tgl)}</b><div className="note">{[b.sesi && 'Isi absen', b.selfie && `${b.selfie} catatan selfie`].filter(Boolean).join(' dan ')}</div></div>
          <button type="button" className="btn small danger" onClick={() => hapus(b.tgl)} aria-label={`Hapus absensi ${tanggal(b.tgl)}`}>Hapus</button>
        </div>
      ))}
    </details>
  );
}

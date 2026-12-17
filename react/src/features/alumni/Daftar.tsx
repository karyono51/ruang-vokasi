import Pill from '../../components/ui/Pill';
import TombolAksi from '../../components/ui/TombolAksi';
import { KeadaanKosong } from '../../components/ui/Keadaan';
import { DUDI, STATUS, label, sudah, type Alumni } from './inti';

const BATAS = 200;

function Baris({ r, boleh }: { r: Alumni; boleh: boolean }) {
  const st = r.status ? label(STATUS, r.status) : 'Belum diisi';
  const nada = r.status === 'bekerja' || r.status === 'wirausaha' || r.status === 'kuliah' ? 'ok' : r.status ? 'warn' : 'dasar';
  return (
    <div className="card row sb" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <div style={{ minWidth: 0 }}>
        <b>{r.nama}</b><br /><small className="muted">NISN {r.nisn} · {r.prodi || '-'} · lulus {r.tahun || '-'}</small><br />
        <Pill nada={nada}>{st}</Pill> {sudah(r) ? <Pill nada="ok">Tracer terisi</Pill> : <Pill nada="dasar">Tracer belum</Pill>}
        {r.dudiStatus && <> <Pill nada="dasar">{label(DUDI, r.dudiStatus)}</Pill></>}
      </div>
      <div className="row" style={{ gap: 6, flex: 'none' }}>
        <TombolAksi kecil data-act="al-edit" data-id={r.id}>{boleh ? 'Buka' : 'Lihat'}</TombolAksi>
      </div>
    </div>
  );
}

export type DataDaftar = { semua: Alumni[]; tampil: Alumni[]; boleh: boolean };

/** Daftar alumni sesudah disaring. `tampil` sudah disaring dan diurutkan oleh `saring()`. */
export default function Daftar({ semua, tampil, boleh }: DataDaftar) {
  if (!semua.length) return <section className="card"><KeadaanKosong>Belum ada data alumni. Tambahkan satu per satu atau impor dari Excel.</KeadaanKosong></section>;
  if (!tampil.length) return <section className="card"><KeadaanKosong>Tidak ada alumni yang cocok dengan filter.</KeadaanKosong></section>;
  return <>
    <p className="note" aria-live="polite">{tampil.length} dari {semua.length} alumni</p>
    {tampil.slice(0, BATAS).map((r) => <Baris key={r.id} r={r} boleh={boleh} />)}
    {tampil.length > BATAS && <p className="note">Menampilkan {BATAS} pertama. Persempit dengan pencarian atau filter.</p>}
  </>;
}

import { KeadaanKosong } from '../../components/ui/Keadaan';
export type BarisTugas = { id: string; nama: string; kelas: string; tempat: string; pembimbing: string; instruktur: string; periode: string; status: string; aksi: string };
export type DataTugas = { tugas: BarisTugas[]; kosong: string };

export default function Tugas({ tugas, kosong }: DataTugas) {
  if (!tugas.length) return <KeadaanKosong>{kosong}</KeadaanKosong>;
  return <>{tugas.map(g => (
    <div key={g.id} style={{ padding: '8px 0', borderTop: '1px solid var(--line)' }}>
      <div className="note">
        <b>{g.nama}</b>{g.kelas && ` (${g.kelas})`} · {g.tempat}<br />
        Pembimbing: {g.pembimbing}{g.instruktur && ` · Instruktur: ${g.instruktur}`}<br />
        {g.periode} <span className={'pill ' + (g.status === 'aktif' ? 'ok' : 'plain')}>{g.status}</span>
      </div>
      <div dangerouslySetInnerHTML={{ __html: g.aksi }} />
    </div>
  ))}</>;
}

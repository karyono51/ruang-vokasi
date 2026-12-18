import Pill from '../../components/ui/Pill';
import BarisDaftar from '../../components/ui/BarisDaftar';
import { KeadaanKosong } from '../../components/ui/Keadaan';
export type BarisTugas = { id: string; nama: string; kelas: string; tempat: string; pembimbing: string; instruktur: string; periode: string; status: string; aksi: string };
export type DataTugas = { tugas: BarisTugas[]; kosong: string };

export default function Tugas({ tugas, kosong }: DataTugas) {
  if (!tugas.length) return <KeadaanKosong>{kosong}</KeadaanKosong>;
  return <>{tugas.map(g => (
    <BarisDaftar key={g.id}>
      <div className="note">
        <b>{g.nama}</b>{g.kelas && ` (${g.kelas})`} · {g.tempat}<br />
        Pembimbing: {g.pembimbing}{g.instruktur && ` · Instruktur: ${g.instruktur}`}<br />
        {g.periode} <Pill nada={g.status === 'aktif' ? 'ok' : 'plain'}>{g.status}</Pill>
      </div>
      <div dangerouslySetInnerHTML={{ __html: g.aksi }} />
    </BarisDaftar>
  ))}</>;
}

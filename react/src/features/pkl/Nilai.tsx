import Pill from '../../components/ui/Pill';
import BarisDaftar from '../../components/ui/BarisDaftar';
import { KeadaanKosong } from '../../components/ui/Keadaan';
export type BarisNilai = { id: string; nama: string; kelas: string; tempat: string; tp: string; akhir: number | null; predikat: string; hadir: string; catGuru: string; catInstr: string; aksi: string };
export type DataNilai = { nilai: BarisNilai[]; kosong: string };

export default function Nilai({ nilai, kosong }: DataNilai) {
  if (!nilai.length) return <KeadaanKosong>{kosong}</KeadaanKosong>;
  return <>{nilai.map(n => (
    <BarisDaftar key={n.id}>
      <div className="note">
        <b>{n.nama}</b>{n.kelas && ` (${n.kelas})`} · {n.tempat}<br />{n.tp}<br />
        Nilai akhir: <b>{n.akhir ?? '-'}</b> {n.akhir != null && <Pill nada={n.akhir >= 75 ? 'ok' : 'warn'}>{n.predikat}</Pill>}<br />{n.hadir}
        {n.catGuru && <><br />Guru: {n.catGuru}</>}{n.catInstr && <><br />Instruktur: {n.catInstr}</>}
      </div>
      <div dangerouslySetInnerHTML={{ __html: n.aksi }} />
    </BarisDaftar>
  ))}</>;
}

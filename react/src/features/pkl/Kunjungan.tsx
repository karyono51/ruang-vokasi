import BarisDaftar from '../../components/ui/BarisDaftar';
import { KeadaanKosong } from '../../components/ui/Keadaan';
export type BarisKunjungan = { id: string; tanggal: string; tempat: string; daring: boolean; guru: string; temuan: string; tindak: string; aksi: string };
export type DataKunjungan = { kunjungan: BarisKunjungan[]; kosong: string };

export default function Kunjungan({ kunjungan, kosong }: DataKunjungan) {
  if (!kunjungan.length) return <KeadaanKosong>{kosong}</KeadaanKosong>;
  return <>{kunjungan.map(k => (
    <BarisDaftar key={k.id}>
      <div className="note">
        <b>{k.tanggal}</b> · {k.tempat} · {k.daring ? 'daring' : 'langsung'} · {k.guru}
        {k.temuan && <><br />Temuan: {k.temuan}</>}
        {k.tindak && <><br />Tindak lanjut: {k.tindak}</>}
      </div>
      <div dangerouslySetInnerHTML={{ __html: k.aksi }} />
    </BarisDaftar>
  ))}</>;
}

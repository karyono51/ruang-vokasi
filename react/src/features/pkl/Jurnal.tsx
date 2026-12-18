import BarisDaftar from '../../components/ui/BarisDaftar';
import KelompokTombol from '../../components/ui/KelompokTombol';
import Pill from '../../components/ui/Pill';
import { KeadaanKosong } from '../../components/ui/Keadaan';
import TombolAksi from '../../components/ui/TombolAksi';
export type BarisJurnal = { id: string; tanggal: string; unit: string; nama: string; uraian: string; kendala: string; cat: string; diketahui: string; terkirim: boolean; foto: string };
export type DataJurnal = { jurnal: BarisJurnal[]; kosong: string };

// Tombol memakai data-act, jadi tetap ditangani penangan klik di pkl.js
export default function Jurnal({ jurnal, kosong }: DataJurnal) {
  if (!jurnal.length) return <KeadaanKosong>{kosong}</KeadaanKosong>;
  return <>{jurnal.map(j => (
    <BarisDaftar key={j.id} rapat>
      <div className="pk-row">
        <span dangerouslySetInnerHTML={{ __html: j.foto }} />
        <div className="note grow">
          <b>{j.tanggal}</b> · {j.unit}{j.nama && ` · ${j.nama}`}<br />{j.uraian}
          {j.kendala && <><br /><Pill nada="warn">Kendala/pertanyaan siswa</Pill> {j.kendala}</>}
          {j.cat && <><br /><i>Catatan: {j.cat}</i></>}
          {j.diketahui ? <><br /><Pill nada="ok">Diketahui: {j.diketahui}</Pill></> : !j.cat && <><br /><Pill nada="warn">Menunggu catatan</Pill></>}
          {!j.terkirim && <> <Pill nada="warn">Belum terkirim</Pill></>}
        </div>
      </div>
      <KelompokTombol>
        <TombolAksi kecil data-act="pkl-edit" data-k="jurnalcat" data-v={j.id}>Beri catatan</TombolAksi>
        <TombolAksi kecil nada="bahaya" data-act="pkl-del" data-k="jurnal" data-v={j.id}>Hapus</TombolAksi>
      </KelompokTombol>
    </BarisDaftar>
  ))}</>;
}

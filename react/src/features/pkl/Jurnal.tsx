import { KeadaanKosong } from '../../components/ui/Keadaan';
import TombolAksi from '../../components/ui/TombolAksi';
export type BarisJurnal = { id: string; tanggal: string; unit: string; nama: string; uraian: string; kendala: string; cat: string; diketahui: string; terkirim: boolean; foto: string };
export type DataJurnal = { jurnal: BarisJurnal[]; kosong: string };

// Tombol memakai data-act, jadi tetap ditangani penangan klik di pkl.js
export default function Jurnal({ jurnal, kosong }: DataJurnal) {
  if (!jurnal.length) return <KeadaanKosong>{kosong}</KeadaanKosong>;
  return <>{jurnal.map(j => (
    <div key={j.id} style={{ padding: '6px 0', borderTop: '1px solid var(--line)' }}>
      <div className="pk-row">
        <span dangerouslySetInnerHTML={{ __html: j.foto }} />
        <div className="note" style={{ flex: 1 }}>
          <b>{j.tanggal}</b> · {j.unit}{j.nama && ` · ${j.nama}`}<br />{j.uraian}
          {j.kendala && <><br /><span className="pill warn">Kendala/pertanyaan siswa</span> {j.kendala}</>}
          {j.cat && <><br /><i>Catatan: {j.cat}</i></>}
          {j.diketahui ? <><br /><span className="pill ok">Diketahui: {j.diketahui}</span></> : !j.cat && <><br /><span className="pill warn">Menunggu catatan</span></>}
          {!j.terkirim && <> <span className="pill warn">Belum terkirim</span></>}
        </div>
      </div>
      <div className="row" style={{ gap: 6 }}>
        <TombolAksi kecil data-act="pkl-edit" data-k="jurnalcat" data-v={j.id}>Beri catatan</TombolAksi>
        <TombolAksi kecil nada="bahaya" data-act="pkl-del" data-k="jurnal" data-v={j.id}>Hapus</TombolAksi>
      </div>
    </div>
  ))}</>;
}

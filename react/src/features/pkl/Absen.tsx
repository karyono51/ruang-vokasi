import { KeadaanKosong } from '../../components/ui/Keadaan';
import Pill from '../../components/ui/Pill';
import TombolAksi from '../../components/ui/TombolAksi';
export type Hari = { no: number; nis: string; nama: string; kelas: string; tempat: string; status: string; masuk: string; pulang: string; lokasi: string };
export type Catatan = { id: string; foto: string; tipe: string; tanggal: string; jam: string; nama: string; lokasi: [string, string] | null; cat: string; terkirim: boolean; arsip?: boolean; tanda: string; hapus: boolean };
export type DataAbsen = { harian: Hari[]; ringkas: string; catatan: Catatan[]; kosong: string };
const KOLOM = ['No', 'NIS', 'Nama Lengkap', 'Kelas', 'Tempat', 'Status', 'Masuk', 'Pulang', 'Lokasi'];
const NETRAL = ['Belum absen', 'Belum mulai', 'Selesai'];
const nadaStatus = (s: string) => s === 'Hadir' ? 'ok' : NETRAL.includes(s) ? 'plain' : 'warn';

export default function Absen({ harian, ringkas, catatan, kosong }: DataAbsen) {
  return <>
    {harian.length > 0 && <div className="akd-twrap"><table className="akd-tbl akd-tbl-l akd-kunci-nama">
      <thead><tr>{KOLOM.map(k => <th key={k}>{k}</th>)}</tr></thead>
      <tbody>{harian.map(r => (
        <tr key={r.no}><td>{r.no}</td><td>{r.nis}</td><td>{r.nama}</td><td>{r.kelas}</td><td>{r.tempat}</td>
          <td><Pill nada={nadaStatus(r.status)}>{r.status}</Pill></td>
          <td>{r.masuk}</td><td>{r.pulang}</td><td>{r.lokasi}</td></tr>
      ))}</tbody>
    </table></div>}
    <KeadaanKosong>{ringkas}</KeadaanKosong>
    {!catatan.length && <KeadaanKosong>{kosong}</KeadaanKosong>}
    {catatan.map(a => (
      <div key={a.id}>
        <div className="pk-row dv rapat">
          <span dangerouslySetInnerHTML={{ __html: a.foto }} />
          <div className="note grow">
            <b>{a.tipe}</b> · {a.tanggal} {a.jam}{a.nama && ` · ${a.nama}`} {a.lokasi && <span className={'pill ' + a.lokasi[0]}>{a.lokasi[1]}</span>}
            {a.cat && <><br />{a.cat}</>}
            {a.arsip && <><br /><Pill nada="warn">Arsip Drive</Pill></>}
            {!a.terkirim && <><br /><Pill nada="warn">Belum terkirim</Pill></>}
          </div>
        </div>
        <div dangerouslySetInnerHTML={{ __html: a.tanda }} />
        {a.hapus && <div className="row"><TombolAksi kecil nada="bahaya" data-act="pkl-del" data-k="absen" data-v={a.id}>Hapus</TombolAksi></div>}
      </div>
    ))}
  </>;
}

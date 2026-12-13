export type Hari = { no: number; nis: string; nama: string; kelas: string; tempat: string; status: string; masuk: string; pulang: string; lokasi: string };
export type Catatan = { id: string; foto: string; tipe: string; tanggal: string; jam: string; nama: string; lokasi: [string, string] | null; cat: string; terkirim: boolean; tanda: string; hapus: boolean };
export type DataAbsen = { harian: Hari[]; ringkas: string; catatan: Catatan[]; kosong: string };
const KOLOM = ['No', 'NIS', 'Nama Lengkap', 'Kelas', 'Tempat', 'Status', 'Masuk', 'Pulang', 'Lokasi'];

export default function Absen({ harian, ringkas, catatan, kosong }: DataAbsen) {
  return <>
    {harian.length > 0 && <div className="akd-twrap"><table className="akd-tbl akd-tbl-l">
      <thead><tr>{KOLOM.map(k => <th key={k}>{k}</th>)}</tr></thead>
      <tbody>{harian.map(r => (
        <tr key={r.no}><td>{r.no}</td><td>{r.nis}</td><td>{r.nama}</td><td>{r.kelas}</td><td>{r.tempat}</td>
          <td><span className={'pill ' + (r.status === 'Hadir' ? 'ok' : r.status === 'Belum absen' ? 'plain' : 'warn')}>{r.status}</span></td>
          <td>{r.masuk}</td><td>{r.pulang}</td><td>{r.lokasi}</td></tr>
      ))}</tbody>
    </table></div>}
    <div className="note">{ringkas}</div>
    {!catatan.length && <div className="note">{kosong}</div>}
    {catatan.map(a => (
      <div key={a.id}>
        <div className="pk-row" style={{ padding: '6px 0', borderTop: '1px solid var(--line)' }}>
          <span dangerouslySetInnerHTML={{ __html: a.foto }} />
          <div className="note" style={{ flex: 1 }}>
            <b>{a.tipe}</b> · {a.tanggal} {a.jam}{a.nama && ` · ${a.nama}`} {a.lokasi && <span className={'pill ' + a.lokasi[0]}>{a.lokasi[1]}</span>}
            {a.cat && <><br />{a.cat}</>}
            {!a.terkirim && <><br /><span className="pill warn">Belum terkirim</span></>}
          </div>
        </div>
        <div dangerouslySetInnerHTML={{ __html: a.tanda }} />
        {a.hapus && <div className="row"><button type="button" className="btn small danger" data-act="pkl-del" data-k="absen" data-v={a.id}>Hapus</button></div>}
      </div>
    ))}
  </>;
}

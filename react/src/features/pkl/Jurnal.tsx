export type BarisJurnal = { id: string; tanggal: string; unit: string; nama: string; uraian: string; cat: string; diketahui: string; terkirim: boolean; foto: string };
export type DataJurnal = { jurnal: BarisJurnal[]; kosong: string };

// Tombol memakai data-act, jadi tetap ditangani penangan klik di pkl.js
export default function Jurnal({ jurnal, kosong }: DataJurnal) {
  if (!jurnal.length) return <div className="note">{kosong}</div>;
  return <>{jurnal.map(j => (
    <div key={j.id} style={{ padding: '6px 0', borderTop: '1px solid var(--line)' }}>
      <div className="pk-row">
        <span dangerouslySetInnerHTML={{ __html: j.foto }} />
        <div className="note" style={{ flex: 1 }}>
          <b>{j.tanggal}</b> · {j.unit}{j.nama && ` · ${j.nama}`}<br />{j.uraian}
          {j.cat && <><br /><i>Catatan: {j.cat}</i></>}
          {j.diketahui ? <><br /><span className="pill ok">Diketahui: {j.diketahui}</span></> : !j.cat && <><br /><span className="pill warn">Menunggu catatan</span></>}
          {!j.terkirim && <> <span className="pill warn">Belum terkirim</span></>}
        </div>
      </div>
      <div className="row" style={{ gap: 6 }}>
        <button type="button" className="btn small" data-act="pkl-edit" data-k="jurnalcat" data-v={j.id}>Beri catatan</button>
        <button type="button" className="btn small danger" data-act="pkl-del" data-k="jurnal" data-v={j.id}>Hapus</button>
      </div>
    </div>
  ))}</>;
}

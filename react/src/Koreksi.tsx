export type DataKoreksi = { boleh: boolean; baris: { id: string; nama: string; jenis: string; cat: string }[] };

// Tombol memakai data-act yang sama, jadi penangan di pkl.js tidak berubah
export default function Koreksi({ boleh, baris }: DataKoreksi) {
  return (
    <div className="card">
      <b>Koreksi absen</b><div className="note">Untuk siswa sakit tanpa HP, lupa absen, atau absen yang keliru.</div>
      {boleh && <div className="row"><button type="button" className="btn small primary" data-act="pkl-new" data-k="koreksi">+ Koreksi absen</button></div>}
      {!baris.length && <div className="note">Belum ada koreksi pada tanggal ini.</div>}
      {baris.map(k => (
        <div key={k.id} style={{ padding: '6px 0', borderTop: '1px solid var(--line)' }}>
          <div className="note"><b>{k.nama}</b> · {k.jenis}<br />{k.cat}</div>
          {boleh && <div className="row" style={{ gap: 6 }}>
            <button type="button" className="btn small" data-act="pkl-edit" data-k="koreksi" data-v={k.id}>Ubah</button>
            <button type="button" className="btn small danger" data-act="pkl-del" data-k="koreksi" data-v={k.id}>Hapus</button>
          </div>}
        </div>
      ))}
    </div>
  );
}

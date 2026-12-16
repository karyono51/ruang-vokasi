import { KeadaanKosong } from '../../components/ui/Keadaan';
import TombolAksi from '../../components/ui/TombolAksi';
export type DataKoreksi = { boleh: boolean; baris: { id: string; nama: string; jenis: string; cat: string }[] };

// Tombol memakai data-act yang sama, jadi penangan di pkl.js tidak berubah
export default function Koreksi({ boleh, baris }: DataKoreksi) {
  return (
    <div className="card">
      <b>Koreksi absen</b><div className="note">Untuk siswa sakit tanpa HP, lupa absen, atau absen yang keliru.</div>
      {boleh && <div className="row"><TombolAksi kecil nada="utama" data-act="pkl-new" data-k="koreksi">+ Koreksi absen</TombolAksi></div>}
      {!baris.length && <KeadaanKosong>Belum ada koreksi pada tanggal ini.</KeadaanKosong>}
      {baris.map(k => (
        <div key={k.id} style={{ padding: '6px 0', borderTop: '1px solid var(--line)' }}>
          <div className="note"><b>{k.nama}</b> · {k.jenis}<br />{k.cat}</div>
          {boleh && <div className="row" style={{ gap: 6 }}>
            <TombolAksi kecil data-act="pkl-edit" data-k="koreksi" data-v={k.id}>Ubah</TombolAksi>
            <TombolAksi kecil nada="bahaya" data-act="pkl-del" data-k="koreksi" data-v={k.id}>Hapus</TombolAksi>
          </div>}
        </div>
      ))}
    </div>
  );
}

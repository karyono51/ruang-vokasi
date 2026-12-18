import BarisDaftar from '../../components/ui/BarisDaftar';
import KelompokTombol from '../../components/ui/KelompokTombol';
import Kartu from '../../components/ui/Kartu';
import { KeadaanKosong } from '../../components/ui/Keadaan';
import TombolAksi from '../../components/ui/TombolAksi';
export type DataKoreksi = { boleh: boolean; baris: { id: string; nama: string; jenis: string; cat: string }[] };

// Tombol memakai data-act yang sama, jadi penangan di pkl.js tidak berubah
export default function Koreksi({ boleh, baris }: DataKoreksi) {
  return (
    <Kartu judul="Koreksi absen">
      <div className="note">Untuk siswa sakit tanpa HP, lupa absen, atau absen yang keliru.</div>
      {boleh && <KelompokTombol><TombolAksi kecil nada="utama" data-act="pkl-new" data-k="koreksi">+ Koreksi absen</TombolAksi></KelompokTombol>}
      {!baris.length && <KeadaanKosong>Belum ada koreksi pada tanggal ini.</KeadaanKosong>}
      {baris.map(k => (
        <BarisDaftar key={k.id} rapat>
          <div className="note"><b>{k.nama}</b> · {k.jenis}<br />{k.cat}</div>
          {boleh && <KelompokTombol>
            <TombolAksi kecil data-act="pkl-edit" data-k="koreksi" data-v={k.id}>Ubah</TombolAksi>
            <TombolAksi kecil nada="bahaya" data-act="pkl-del" data-k="koreksi" data-v={k.id}>Hapus</TombolAksi>
          </KelompokTombol>}
        </BarisDaftar>
      ))}
    </Kartu>
  );
}

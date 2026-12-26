import Kartu from '../../components/ui/Kartu';
import { KeadaanKosong } from '../../components/ui/Keadaan';
import TombolAksi from '../../components/ui/TombolAksi';

export type DataAlpa = { boleh: boolean; hari: { tanggal: string; siswa: { sid: string; nama: string }[] }[] };

const panjang = (s: string) => new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });

// Isian dibaca penangan data-act="pkl-alpa" dari <details> tempat tombolnya berada
export default function AlpaKoreksi({ boleh, hari }: DataAlpa) {
  return (
    <Kartu judul="Tanpa keterangan">
      <div className="note">Ketuk tanggal untuk melihat siswanya. Bila ada kegiatan di sekolah, catat mereka sekaligus.</div>
      {!hari.length && <KeadaanKosong>Tidak ada siswa tanpa keterangan.</KeadaanKosong>}
      {hari.map(h => (
        <details key={h.tanggal + h.siswa.map(s => s.sid).join()}>
          <summary><b>{panjang(h.tanggal)}</b> · {h.siswa.length} siswa</summary>
          <div className="stack">
            {h.siswa.map(s => <label key={s.sid} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              {boleh && <input type="checkbox" value={s.sid} defaultChecked style={{ width: 'auto' }} />}<span>{s.nama}</span>
            </label>)}
            {boleh && <>
              <label className="f">Catat sebagai<select defaultValue="masuk">
                <option value="masuk">Hadir</option><option value="izin">Izin</option><option value="sakit">Sakit</option>
              </select></label>
              <label className="f">Alasan / keterangan<input type="text" maxLength={200} defaultValue="Kegiatan di sekolah" /></label>
              <TombolAksi nada="utama" data-act="pkl-alpa" data-v={h.tanggal}>Simpan koreksi</TombolAksi>
            </>}
          </div>
        </details>
      ))}
    </Kartu>
  );
}

import Kartu from '../../components/ui/Kartu';
import KalenderLibur from './KalenderLibur';
type Opsi = [string, string];
export type DataSetelan = { tolak: string; daftar: string; libur: string; foto: [string, string, boolean][] };

const TOLAK: Opsi[] = [['tolak', 'Tolak (siswa tidak bisa mengirim)'], ['tandai', 'Terima, tandai "Di luar lokasi"']];
const DAFTAR: Opsi[] = [['belum', 'Hanya sebelum siswa ditempatkan'], ['selalu', 'Selalu tampil'], ['tidak', 'Disembunyikan']];

// Perubahan disimpan oleh penangan 'change' di pkl.js lewat data-pkset / data-pksetf
function Pilih({ label, kunci, nilai, opsi }: { label: string; kunci: string; nilai: string; opsi: Opsi[] }) {
  return (
    <div className="f" role="radiogroup" aria-label={label}>{label}
      {opsi.map(([v, t]) => (
        <label key={v + String(v === nilai)} className="opsi">
          <input type="radio" name={'pk-' + kunci} value={v} data-pkset={kunci} defaultChecked={v === nilai} /> <span>{t}</span>
        </label>
      ))}
    </div>
  );
}

export default function Setelan({ tolak, daftar, libur, foto }: DataSetelan) {
  return (
    <Kartu judul="Pengaturan PKL">
      <div className="note">Berlaku untuk semua siswa di sekolah ini. Pilihan langsung tersimpan; libur disimpan lewat tombol Simpan libur.</div>
      <Pilih label="Absen masuk/pulang di luar zona tempat PKL" kunci="tolak" nilai={tolak} opsi={TOLAK} />
      <div className="note">Zona = radius dari titik koordinat tempat PKL (isi di Tempat PKL). Tempat tanpa koordinat tidak bisa dicek, absen tetap diterima. GPS belum terbaca atau akurasi lebih buruk dari 500 m ditolak. Izin dan sakit tidak dibatasi lokasi.</div>
      <div className="f">Foto wajib per item
        {foto.map(([k, t, on]) => (
          <label key={k} className="opsi">
            <input key={String(on)} type="checkbox" data-pksetf={k} defaultChecked={on} /> <span>{t}</span>
          </label>
        ))}
      </div>
      <Pilih label="Daftar tempat PKL di halaman siswa" kunci="daftar" nilai={daftar} opsi={DAFTAR} />
      <KalenderLibur judul="Libur nasional dan sekolah (tidak dihitung alpa)" atribut="data-pkset" nilai={libur} />
    </Kartu>
  );
}

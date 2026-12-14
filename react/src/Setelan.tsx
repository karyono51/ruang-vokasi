type Opsi = [string, string];
export type DataSetelan = { tolak: string; daftar: string; libur: string; foto: [string, string, boolean][] };

const TOLAK: Opsi[] = [['tolak', 'Tolak (siswa tidak bisa mengirim)'], ['tandai', 'Terima, tandai "Di luar lokasi"']];
const DAFTAR: Opsi[] = [['belum', 'Hanya sebelum siswa ditempatkan'], ['selalu', 'Selalu tampil'], ['tidak', 'Disembunyikan']];

// Perubahan disimpan oleh penangan 'change' di pkl.js lewat data-pkset / data-pksetf
function Pilih({ label, kunci, nilai, opsi }: { label: string; kunci: string; nilai: string; opsi: Opsi[] }) {
  return (
    <label className="f">{label}
      <select key={nilai} data-pkset={kunci} defaultValue={nilai}>{opsi.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    </label>
  );
}

export default function Setelan({ tolak, daftar, libur, foto }: DataSetelan) {
  return (
    <div className="card">
      <b>Pengaturan PKL</b><div className="note">Berlaku untuk semua siswa di sekolah ini. Perubahan langsung tersimpan.</div>
      <Pilih label="Absen masuk/pulang di luar zona tempat PKL" kunci="tolak" nilai={tolak} opsi={TOLAK} />
      <div className="note">Zona = radius dari titik koordinat tempat PKL (isi di Tempat PKL). Tempat tanpa koordinat tidak bisa dicek, absen tetap diterima. GPS belum terbaca atau akurasi lebih buruk dari 500 m ditolak. Izin dan sakit tidak dibatasi lokasi.</div>
      <div className="f">Foto wajib per item
        {foto.map(([k, t, on]) => (
          <label key={k} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '6px 0' }}>
            <input key={String(on)} type="checkbox" data-pksetf={k} defaultChecked={on} /> <span>{t}</span>
          </label>
        ))}
      </div>
      <Pilih label="Daftar tempat PKL di halaman siswa" kunci="daftar" nilai={daftar} opsi={DAFTAR} />
      <label className="f">Libur nasional dan sekolah (tidak dihitung alpa)
        <textarea key={libur} rows={5} data-pkset="libur" defaultValue={libur} placeholder={'2027-01-01 Tahun Baru\n2027-03-08 2027-03-12 Libur sekolah'} />
      </label>
      <div className="note">Satu per baris, format tahun-bulan-tanggal. Dua tanggal dalam satu baris berarti rentang.</div>
    </div>
  );
}

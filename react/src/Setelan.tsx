import { useState } from 'react';
type Opsi = [string, string];
export type DataSetelan = { tolak: string; daftar: string; libur: string; foto: [string, string, boolean][] };

const TOLAK: Opsi[] = [['tolak', 'Tolak (siswa tidak bisa mengirim)'], ['tandai', 'Terima, tandai "Di luar lokasi"']];
const DAFTAR: Opsi[] = [['belum', 'Hanya sebelum siswa ditempatkan'], ['selalu', 'Selalu tampil'], ['tidak', 'Disembunyikan']];

const baris = { display: 'flex', gap: 12, alignItems: 'center', minHeight: 48, cursor: 'pointer' } as const;

// Perubahan disimpan oleh penangan 'change' di pkl.js lewat data-pkset / data-pksetf
function Pilih({ label, kunci, nilai, opsi }: { label: string; kunci: string; nilai: string; opsi: Opsi[] }) {
  return (
    <div className="f" role="radiogroup" aria-label={label}>{label}
      {opsi.map(([v, t]) => (
        <label key={v + String(v === nilai)} style={baris}>
          <input type="radio" name={'pk-' + kunci} value={v} data-pkset={kunci} defaultChecked={v === nilai} /> <span>{t}</span>
        </label>
      ))}
    </div>
  );
}

// Aturan baca sama dengan pkTglLibur di pkl.js: pisah baris atau ';', rentang paling panjang 62 hari
function periksaLibur(teks: string) {
  let dikenali = 0;
  const salah: string[] = [];
  teks.split(/\n|;/).map(b => b.trim()).filter(Boolean).forEach(b => {
    const m = b.match(/\d{4}-\d{2}-\d{2}/g);
    const hari = m ? (Date.parse(m[1] || m[0]) - Date.parse(m[0])) / 864e5 : NaN;
    if (hari >= 0 && hari < 62) dikenali++; else salah.push(b);
  });
  return { dikenali, salah };
}

export default function Setelan({ tolak, daftar, libur, foto }: DataSetelan) {
  const [teks, setTeks] = useState<string | null>(null);
  const cek = periksaLibur(teks ?? libur);
  return (
    <div className="card">
      <b>Pengaturan PKL</b><div className="note">Berlaku untuk semua siswa di sekolah ini. Perubahan langsung tersimpan.</div>
      <Pilih label="Absen masuk/pulang di luar zona tempat PKL" kunci="tolak" nilai={tolak} opsi={TOLAK} />
      <div className="note">Zona = radius dari titik koordinat tempat PKL (isi di Tempat PKL). Tempat tanpa koordinat tidak bisa dicek, absen tetap diterima. GPS belum terbaca atau akurasi lebih buruk dari 500 m ditolak. Izin dan sakit tidak dibatasi lokasi.</div>
      <div className="f">Foto wajib per item
        {foto.map(([k, t, on]) => (
          <label key={k} style={baris}>
            <input key={String(on)} type="checkbox" data-pksetf={k} defaultChecked={on} /> <span>{t}</span>
          </label>
        ))}
      </div>
      <Pilih label="Daftar tempat PKL di halaman siswa" kunci="daftar" nilai={daftar} opsi={DAFTAR} />
      <label className="f">Libur nasional dan sekolah (tidak dihitung alpa)
        <textarea key={libur} rows={5} data-pkset="libur" defaultValue={libur} onInput={e => setTeks(e.currentTarget.value)} placeholder={'2027-01-01 Tahun Baru\n2027-03-08 2027-03-12 Libur sekolah'} />
      </label>
      <div className="note">Satu per baris, format tahun-bulan-tanggal. Dua tanggal dalam satu baris berarti rentang. Tersimpan saat Anda keluar dari kotak.</div>
      <div className="note" role="status">{cek.dikenali} baris tanggal dikenali.{cek.salah.length > 0 && <b> Belum dikenali: {cek.salah.join('; ')}</b>}</div>
    </div>
  );
}

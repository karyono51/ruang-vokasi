import { useState } from 'react';
import { daftarKelola, type Tgl } from './kelolaData';
import { namaBulan } from './saring';

export type DataKelola = { rombel: string; bulan: string; sesi: Tgl[]; selfie: Tgl[]; tanggal: (t: string) => string; hapus: (t: string[]) => void };

// Satu alur hapus: centang tanggal, lalu satu tombol (satu kali konfirmasi). Tidak tampil bila bulan itu kosong.
export default function Kelola({ rombel, bulan, sesi, selfie, tanggal, hapus }: DataKelola) {
  const [dipilih, setDipilih] = useState<string[]>([]);
  const L = daftarKelola(bulan, sesi, selfie);
  if (!L.length) return null;
  const pilih = L.map(b => b.tgl).filter(t => dipilih.includes(t));
  const semua = pilih.length === L.length;
  return (
    <details className="card abk">
      <summary><b>Hapus data absensi</b><span className="note">{rombel} · {namaBulan(bulan)} · {L.length} tanggal</span></summary>
      <label className="abk-r abk-semua"><input type="checkbox" checked={semua} onChange={() => setDipilih(semua ? [] : L.map(b => b.tgl))} /><b>Pilih semua</b></label>
      {L.map(b => (
        <label className="abk-r" key={b.tgl}>
          <input type="checkbox" checked={pilih.includes(b.tgl)} onChange={() => setDipilih(pilih.includes(b.tgl) ? pilih.filter(t => t !== b.tgl) : [...pilih, b.tgl])} />
          <span><b>{tanggal(b.tgl)}</b><span className="note">{[b.sesi && 'Isi absen', b.selfie && `${b.selfie} catatan selfie`].filter(Boolean).join(' dan ')}</span></span>
        </label>
      ))}
      <button type="button" className="btn small danger abk-hapus" disabled={!pilih.length} onClick={() => hapus(pilih)}>
        {pilih.length ? `Hapus ${pilih.length} tanggal` : 'Pilih tanggal dulu'}
      </button>
    </details>
  );
}

import { useState } from 'react';
import { hariSebulan, kode, jumlah } from './hitung';
type Xlsx = { utils: { book_new(): unknown; book_append_sheet(wb: unknown, ws: unknown, n: string): void; aoa_to_sheet(d: unknown[][]): unknown }; writeFile(wb: unknown, n: string): void };
export type Baris = { id: string; nama: string; kelas: string; tempat: string; mulai: string; selesai: string; hari: string; libur: string[]; catat: Record<string, string> };
export type DataRekap = { hariIni: string; siswa: Baris[] };
const WARNA: Record<string, string> = { H: '#0B6B3A', L: '#C4121F', I: '#1D5FA8', S: '#7A3E9D', A: '#A85A00' };

export default function Rekap({ hariIni, siswa }: DataRekap) {
  const [bulan, setBulan] = useState(hariIni.slice(0, 7));
  const [kelas, setKelas] = useState('');
  const hari = hariSebulan(bulan);
  const daftarKelas = [...new Set(siswa.map(s => s.kelas))].sort();
  const baris = siswa.filter(s => !kelas || s.kelas === kelas).map(s => {
    const k = hari.map(h => kode(s, h, hariIni));
    return { s, k, ...jumlah(k) };
  });
  const unduh = () => {
    const X = (window as unknown as { XLSX?: Xlsx }).XLSX;
    if (!X) return alert('Pustaka Excel belum termuat.');
    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([
      ['Nama', 'Kelas', 'Tempat', ...hari.map(h => h.n), 'Hadir', 'Izin', 'Sakit', 'Tanpa ket.'],
      ...baris.map(b => [b.s.nama, b.s.kelas, b.s.tempat, ...b.k, b.H, b.I, b.S, b.A])]), bulan);
    X.writeFile(wb, `absen-pkl-${bulan}.xlsx`);
  };
  return (
    <div className="pp">
      <div className="pp-saring">
        <input type="month" aria-label="Bulan" value={bulan} onChange={e => e.target.value && setBulan(e.target.value)} />
        {daftarKelas.length > 1 && <select aria-label="Rombel" value={kelas} onChange={e => setKelas(e.target.value)}>
          <option value="">Semua rombel</option>{daftarKelas.map(k => <option key={k}>{k}</option>)}</select>}
      </div>
      {baris.length === 0 ? <p className="note">Belum ada siswa yang ditempatkan.</p> : <>
        <div className="pp-gulir"><table>
          <thead><tr><th>Siswa</th>{hari.map(h => <th key={h.n} className={h.w === 0 ? 'libur' : ''}>{h.n}</th>)}</tr></thead>
          <tbody>{baris.map(b => <tr key={b.s.id}>
            <th>{b.s.nama}<small>H {b.H}, I {b.I}, S {b.S}, A {b.A}</small></th>
            {b.k.map((c, i) => <td key={i} className={b.s.hari.includes(String(hari[i].w)) && !b.s.libur.includes(hari[i].tgl) ? '' : 'libur'} style={{ color: WARNA[c] }}>{c}</td>)}
          </tr>)}</tbody>
        </table></div>
        <p className="note">H hadir, L hadir di luar lokasi, I izin, S sakit, A tanpa keterangan. Kotak abu-abu: bengkel libur. Isi libur nasional di Pengaturan.</p>
        <button type="button" className="btn small" onClick={unduh}>Unduh Excel bulan ini</button>
      </>}
    </div>
  );
}

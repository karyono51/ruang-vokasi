import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { KeadaanKosong, PesanStatus } from '../../components/ui/Keadaan';
import TombolAksi from '../../components/ui/TombolAksi';
import { hariSebulan, kode, jumlah } from './hitung';
type Xlsx = { utils: { book_new(): unknown; book_append_sheet(wb: unknown, ws: unknown, n: string): void; aoa_to_sheet(d: unknown[][]): unknown }; writeFile(wb: unknown, n: string): void };
export type Baris = { id: string; nama: string; kelas: string; tempat: string; mulai: string; selesai: string; hari: string; libur: string[]; catat: Record<string, string> };
export type DataRekap = { hariIni: string; siswa: Baris[] };
// Warna kode lewat kelas `k-H`, `k-L`, `k-I`, `k-S`, `k-A` (styles/peta.css, token --ok/--bad/--warn dan varian terang/gelap), bukan hex tetap.
const KODE_BERWARNA = new Set(['H', 'L', 'I', 'S', 'A']);
type HariBulan = ReturnType<typeof hariSebulan>;
type BarisHitung = { s: Baris; k: string[]; H: number; I: number; S: number; A: number };

// 31 kolom x puluhan siswa: baris dibungkus memo agar mengetik/menekan Unduh (state pesan) tidak menggambar ulang seluruh tabel.
const BarisTabel = memo(function BarisTabel({ b, hari }: { b: BarisHitung; hari: HariBulan }) {
  return (
    <tr>
      <th scope="row">{b.s.nama}<small>H {b.H}, I {b.I}, S {b.S}, A {b.A}</small></th>
      {b.k.map((c, i) => {
        const kerja = b.s.hari.includes(String(hari[i].w)) && !b.s.libur.includes(hari[i].tgl);
        return <td key={i} className={[kerja ? '' : 'libur', KODE_BERWARNA.has(c) ? 'k-' + c : ''].filter(Boolean).join(' ') || undefined}>{c}</td>;
      })}
    </tr>
  );
});

export default function Rekap({ hariIni, siswa }: DataRekap) {
  const [bulan, setBulan] = useState(hariIni.slice(0, 7));
  const [kelas, setKelas] = useState('');
  const [pesan, setPesan] = useState('');
  const gulir = useRef<HTMLDivElement>(null);
  const hari = useMemo(() => hariSebulan(bulan), [bulan]);
  const daftarKelas = useMemo(() => [...new Set(siswa.map(s => s.kelas))].sort(), [siswa]);
  const baris = useMemo<BarisHitung[]>(() => siswa.filter(s => !kelas || s.kelas === kelas).map(s => {
    const k = hari.map(h => kode(s, h, hariIni));
    return { s, k, ...jumlah(k) };
  }), [siswa, kelas, hari, hariIni]);
  const unduh = () => {
    const X = (window as unknown as { XLSX?: Xlsx }).XLSX;
    if (!X) return setPesan('Pustaka Excel belum termuat. Coba lagi sebentar lagi.');
    setPesan('');
    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([
      ['Nama', 'Kelas', 'Tempat', ...hari.map(h => h.n), 'Hadir', 'Izin', 'Sakit', 'Tanpa ket.'],
      ...baris.map(b => [b.s.nama, b.s.kelas, b.s.tempat, ...b.k, b.H, b.I, b.S, b.A])]), bulan);
    X.writeFile(wb, `absen-pkl-${bulan}.xlsx`);
  };
  // Bulan berjalan: geser tabel agar kolom hari ini terlihat (31 kolom tidak muat di HP); bulan lain mulai dari tanggal 1
  useEffect(() => {
    const el = gulir.current;
    if (!el) return;
    if (bulan !== hariIni.slice(0, 7)) { el.scrollLeft = 0; return; }
    const kolom = el.querySelectorAll('thead th')[Number(hariIni.slice(8)) ] as HTMLElement | undefined;
    if (kolom) el.scrollLeft = Math.max(0, kolom.offsetLeft - el.clientWidth / 2);
  }, [bulan, hariIni, baris.length]);
  return (
    <div className="pp">
      <div className="pp-saring">
        <input type="month" aria-label="Bulan" value={bulan} onChange={e => e.target.value && setBulan(e.target.value)} />
        {daftarKelas.length > 1 && <select aria-label="Rombel" value={kelas} onChange={e => setKelas(e.target.value)}>
          <option value="">Semua rombel</option>{daftarKelas.map(k => <option key={k}>{k}</option>)}</select>}
      </div>
      {baris.length === 0 ? <KeadaanKosong>Belum ada siswa yang ditempatkan.</KeadaanKosong> : <>
        <div className="pp-gulir" ref={gulir}><table>
          <thead><tr><th>Siswa</th>{hari.map(h => <th key={h.n} className={h.w === 0 ? 'libur' : ''}>{h.n}</th>)}</tr></thead>
          <tbody>{baris.map(b => <BarisTabel key={b.s.id} b={b} hari={hari} />)}</tbody>
        </table></div>
        <p className="note">H hadir, L hadir di luar lokasi, I izin, S sakit, A tanpa keterangan. Kotak abu-abu: bengkel libur. Isi libur nasional di Pengaturan.</p>
        <TombolAksi kecil onClick={unduh}>Unduh Excel bulan ini</TombolAksi>
        {pesan && <PesanStatus>{pesan}</PesanStatus>}
      </>}
    </div>
  );
}

import TombolAksi from '../../components/ui/TombolAksi';
export type BarisRekap = { sid: string; nis: string; nama: string; kelas: string; tempat: string; angka: (number | string)[]; stub: boolean };
export type DataRekapSiswa = { baris: BarisRekap[] };
const KOLOM = ['No', 'NIS', 'Nama Lengkap', 'Kelas', 'Tempat', 'Hadir', 'Izin', 'Sakit', 'T.ket', 'Di luar lokasi', 'Jurnal', 'Kelengkapan', 'Nilai', 'PDF'];

export default function RekapSiswa({ baris }: DataRekapSiswa) {
  return (
    <div className="akd-twrap"><table className="akd-tbl akd-tbl-l">
      <thead><tr>{KOLOM.map(k => <th key={k}>{k}</th>)}</tr></thead>
      <tbody>
        {baris.map((x, i) => (
          <tr key={x.sid}>
            <td>{i + 1}</td><td>{x.nis}</td><td>{x.nama}</td><td>{x.kelas}</td><td>{x.tempat}</td>
            {x.angka.map((a, j) => <td key={j}>{a}</td>)}
            <td>{x.stub ? '-' : <>
              <TombolAksi kecil data-act="pkl-pdf-nilai" data-v={x.sid}>Nilai</TombolAksi>{' '}
              <TombolAksi kecil data-act="pkl-pdf-jurnal" data-v={x.sid}>Jurnal</TombolAksi>
            </>}</td>
          </tr>
        ))}
        {!baris.length && <tr><td colSpan={KOLOM.length}>Belum ada siswa.</td></tr>}
      </tbody>
    </table></div>
  );
}

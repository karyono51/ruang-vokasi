// Rincian rekap per tanggal. Kolom nama terkunci (sticky) saat tabel digeser ke samping.
export type DataMatriks = { tanggal: string[]; baris: { nama: string; sel: string[] }[] };
const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function Matriks({ tanggal, baris }: DataMatriks) {
  if (!tanggal.length) return null;
  return (
    <details className="abmx" open>
      <summary>Rincian per tanggal ({tanggal.length})</summary>
      <div className="abmx-gulir">
        <table>
          <thead><tr><th scope="col">Nama siswa</th>{tanggal.map((t, i) => <th scope="col" key={i}><b>{Number(t.slice(8, 10))}</b><small>{HARI[new Date(t + 'T12:00:00').getDay()]}</small></th>)}</tr></thead>
          <tbody>{baris.map((o, i) => <tr key={i}><th scope="row">{i + 1}. {o.nama}</th>{o.sel.map((s, j) => <td key={j} className={'mx-' + s}>{s}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p className="note">H hadir, T terlambat (dihitung hadir), S sakit, I izin, A alpa, P PKL/tidak ditagih, – belum diisi.</p>
    </details>
  );
}

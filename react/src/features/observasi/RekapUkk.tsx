// Baris tabel Rekap nilai UKK (obuRekapView di js/observasi-ukk.js). Data dan hitungan tetap dari JavaScript.
export type BarisRekapUkk = {
  nis: string; nama: string; contoh: boolean; kelas: string; key: string;
  sel: ({ lv: string; nilai: number } | null)[];
  hasil: { lv: string; avg: number; pill: string; kat: string } | null;
};

export function BarisRekap({ baris }: { baris: BarisRekapUkk[] }) {
  return baris.map((o, i) => (
    <tr key={o.key} className={o.hasil ? undefined : 'obr-kosong'}>
      <td>{i + 1}</td>
      <td className="obr-tx mono">{o.nis || '-'}</td>
      <th scope="row" className="obr-tx">{o.nama}{o.contoh && <> <span className="pill">Contoh</span></>}</th>
      <td>{o.kelas}</td>
      {o.sel.map((x, j) => (x ? <td key={j} data-s={x.lv}>{x.nilai}</td> : <td key={j} className="obr-na">-</td>))}
      {o.hasil ? (
        <>
          <td data-s={o.hasil.lv}><b>{o.hasil.avg}</b></td>
          <td><span className={'pill ' + o.hasil.pill}>{o.hasil.kat}</span></td>
          <td><button type="button" className="btn small" data-act="obu-rekappdf-siswa" data-v={o.key}>PDF</button></td>
        </>
      ) : (
        <><td className="obr-na">-</td><td className="obr-na">Belum dinilai</td><td className="obr-na">-</td></>
      )}
    </tr>
  ));
}

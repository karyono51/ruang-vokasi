// Daftar aspek pada halaman detail Observasi UKK (obuDetailView). Data dan hitungan tetap dari JavaScript.
export type GrupDetailUkk = {
  g: string;
  items: { id: string; judul: string; kelas: string; label: string; desk: string; catatan: string }[];
};

export function AspekDetail({ grup }: { grup: GrupDetailUkk[] }) {
  return grup.map((x, i) => [
    <h3 key={'h' + i} className="obs-group">{x.g}</h3>,
    ...x.items.map((it) => (
      <div key={it.id} className="card" style={{ gap: '4px' }}>
        <div className="row sb"><span>{it.judul}</span><span className={'pill ' + it.kelas}>{it.label}</span></div>
        {it.desk && <div className="note" style={{ fontStyle: 'italic' }}>{it.desk}</div>}
        {it.catatan && <div className="note">{it.catatan}</div>}
      </div>
    )),
  ]);
}

export type DataIsi = {
  baris: { id: string; no: number; nama: string; info: string; st: string; nada: string }[];
  status: { k: string; label: string; nada: string }[];
  ikon: string;
};

// Tombol tetap memakai data-act: ketukan ditangani pendengar pusat di js/absensi.js.
export default function Isi({ baris, status, ikon }: DataIsi) {
  return <>{baris.map(o => (
    <div className={`abr abrow st-${o.nada}`} key={o.id}>
      <div className="abrow-h">
        <div className="abrow-n"><b>{o.no}. {o.nama}</b><div className="note">{o.info}</div></div>
        <button type="button" className="btn small abico" data-act="abkode" data-v={o.id} aria-label={`Barcode dan keterangan ${o.nama}`}
          dangerouslySetInnerHTML={{ __html: ikon }} />
      </div>
      <div className="abst" role="group" aria-label={`Status ${o.nama}`}>
        {status.map(s => (
          <button type="button" key={s.k} className={'abst-b' + (o.st === s.k ? ' on ' + s.nada : '')} data-act="abst" data-v={`${o.id}|${s.k}`}
            aria-pressed={o.st === s.k} aria-label={`${s.label} untuk ${o.nama}`}>{s.label}</button>
        ))}
      </div>
    </div>
  ))}</>;
}

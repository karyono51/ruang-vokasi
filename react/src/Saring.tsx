export type ItemSaring = { kunci: string; label: string; judul: string; cur: string; opsi: { v: string; l: string; ket: string }[] };
export type DataSaring = { tab: string; item: ItemSaring[] };

// Perubahan ditangani penangan 'change' di pkl.js lewat data-pkfilter. key={cur} agar "Setel ulang" ikut terbarui.
export default function Saring({ tab, item }: DataSaring) {
  return <div className="pk-bar">{item.map(s => (
    <label key={s.kunci} className="f">{s.label}
      <select key={s.cur} defaultValue={s.cur} data-pkfilter={tab + ':' + s.kunci} data-judul={s.judul}>
        {s.opsi.map(o => <option key={o.v} value={o.v} data-ket={o.ket || undefined}>{o.l}</option>)}
      </select>
    </label>
  ))}</div>;
}

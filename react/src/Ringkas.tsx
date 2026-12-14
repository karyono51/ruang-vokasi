export type DataRingkas = { kartu: [string, string, string?][][] };

export default function Ringkas({ kartu }: DataRingkas) {
  return <>{kartu.map((baris, i) => (
    <div key={i} className="stats pk-stats">
      {baris.map(([label, nilai, catatan]) => (
        <div key={label} className="card"><span className="label">{label}</span><b className="mono">{nilai}</b>{catatan && <span className="note">{catatan}</span>}</div>
      ))}
    </div>
  ))}</>;
}

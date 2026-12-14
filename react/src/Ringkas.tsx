export type DataRingkas = { kartu: [string, string, string?][][] };

// Kartu bisa diketuk: membuka tab terkait lewat penangan 'pkl-tab' di pkl.js
const TAB: Record<string, string> = { 'Tempat PKL': 'tempat', 'Siswa PKL': 'tugas', 'Hadir hari ini': 'absen', 'Jurnal baru': 'jurnal', 'Perlu dimonitor': 'kunjungan', Nilai: 'nilai' };

export default function Ringkas({ kartu }: DataRingkas) {
  return <>{kartu.map((baris, i) => (
    <div key={i} className="stats pk-stats">
      {baris.map(([label, nilai, catatan]) => (
        <button type="button" key={label} className="card" data-act="pkl-tab" data-v={TAB[label]} onClick={() => window.scrollTo(0, 0)}><span className="label">{label}</span><b className="mono">{nilai}</b>{catatan && <span className="note">{catatan}</span>}</button>
      ))}
    </div>
  ))}</>;
}

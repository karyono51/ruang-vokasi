import { KeadaanKosong } from '../../components/ui/Keadaan';
export type BarisCek = { sid: string; nama: string; tempat: string; items: boolean[] };
export type DataCek = { siswa: BarisCek[]; daftar: [string, string][]; kosong: string };

// Kotak centang memakai data-pkcek, disimpan oleh penangan 'change' di pkl.js
export default function Cek({ siswa, daftar, kosong }: DataCek) {
  if (!siswa.length) return <KeadaanKosong>{kosong}</KeadaanKosong>;
  return <>{siswa.map(s => {
    const n = s.items.filter(Boolean).length;
    return (
      <details key={s.sid} style={{ padding: '6px 0', borderTop: '1px solid var(--line)' }}>
        <summary><b>{s.nama}</b> <span className="note">{s.tempat}</span> <span className={'pill ' + (n === daftar.length ? 'ok' : 'plain')}>{n}/{daftar.length}</span></summary>
        {daftar.map(([k, label], i) => (
          <label key={k} className="row" style={{ gap: 8, padding: '4px 0' }}>
            <input type="checkbox" data-pkcek={s.sid} data-i={k} defaultChecked={s.items[i]} /><span className="note">{label}</span>
          </label>
        ))}
      </details>
    );
  })}</>;
}

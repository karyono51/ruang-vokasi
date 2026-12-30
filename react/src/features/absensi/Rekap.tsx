import { Kosong, Kotak, useSaring } from './Saringan';
import { cocok, kotak } from './saring';

export type Baris = { nama: string; nis: string; kelas: string; dari: { s: number; m: number; f: number }; c: { H: number; S: number; I: number; A: number }; tot: number; pct: number; pkl?: number };

export default function Rekap({ baris, hadir, kunci }: { baris: Baris[]; hadir: boolean; kunci: string }) {
  const [f, pilih] = useSaring('rekap', kunci);
  const tampil = baris.map((o, i) => ({ o, i })).filter(x => cocok(x.o.c, f));
  return <>
    <div className="abf abf5" role="group" aria-label="Saring daftar"><Kotak chip={kotak(baris.map(o => o.c), ['all', 'H', 'S', 'I', 'A'], f)} onPilih={pilih} /></div>
    {!tampil.length && <Kosong onSemua={() => pilih('all')} />}
    {tampil.length > 0 && <>
      <div className="abtb">
        <table>
          <thead><tr><th scope="col">No</th><th scope="col">Nama</th><th scope="col">NIS</th><th scope="col">H</th><th scope="col">S</th><th scope="col">I</th><th scope="col">A</th><th scope="col">%</th></tr></thead>
          <tbody>{tampil.map(({ o }, n) => (
            <tr key={o.nis}>
              <td>{n + 1}</td><th scope="row">{o.nama}</th><td>{o.nis}</td>
              <td>{o.c.H}</td><td>{o.c.S}</td><td>{o.c.I}</td><td>{o.c.A}</td><td>{o.tot ? o.pct : '-'}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p className="note abtb-ket">H hadir, S sakit, I izin, A alpa. % dihitung dari {hadir ? 'hari' : 'sesi'} yang tercatat.</p>
    </>}
  </>;
}

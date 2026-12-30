import { Kosong, Kotak, useSaring } from './Saringan';
import { cocok, kotak } from './saring';
import Matriks, { type DataMatriks } from './Matriks';

export type Baris = { nama: string; nis: string; kelas: string; dari: { s: number; m: number; f: number }; c: { H: number; S: number; I: number; A: number }; tot: number; pct: number; pkl?: number };

export default function Rekap({ baris, hadir, matriks, kunci }: { baris: Baris[]; hadir: boolean; matriks?: DataMatriks; kunci: string }) {
  const [f, pilih] = useSaring('rekap', kunci);
  const tampil = baris.map((o, i) => ({ o, i })).filter(x => cocok(x.o.c, f));
  return <>
    <div className="abf abf5" role="group" aria-label="Saring daftar"><Kotak chip={kotak(baris.map(o => o.c), ['all', 'H', 'S', 'I', 'A'], f)} onPilih={pilih} /></div>
    {!tampil.length && <Kosong onSemua={() => pilih('all')} />}
    {matriks && tampil.length > 0 && <Matriks {...matriks} baris={tampil.map(x => matriks.baris[x.i]!)} />}{tampil.map(({ o, i }) => (
    <div className="abrk" key={i}>
      <div className="abrk-n">
        <b>{i + 1}. {o.nama}</b>
        <div className="note">{o.nis} · {o.kelas} · Scan {o.dari.s} · Manual {o.dari.m}{hadir && ` · Selfie ${o.dari.f}`}</div>
      </div>
      <span className={'pill ' + (o.tot && o.pct >= 75 ? 'ok' : o.tot ? 'warn' : 'plain')}>{o.tot ? o.pct + '%' : '-'}</span>
      <div className="abrk-c">
        <span className="pill ok">H {o.c.H}</span><span className="pill warn">S {o.c.S}</span>
        <span className="pill plain">I {o.c.I}</span><span className="pill bad">A {o.c.A}</span>
        <span className="note">dari {o.tot}{hadir ? ' hari' : ' sesi'}{o.pkl ? ` · ${o.pkl} hari PKL` : ''}</span>
      </div>
    </div>
  ))}</>;
}

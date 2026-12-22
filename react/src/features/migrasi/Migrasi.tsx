import { useState } from 'react';
import Kartu from '../../components/ui/Kartu';
import Pill from '../../components/ui/Pill';
import { ATURAN, BARIS, BERIKUT, CATATAN, MODUL, PKL_SELESAI, PKL_SISA, TAHAP, TANGGAL, TEKNOLOGI, TUJUAN, type Status } from './data';

const angka = (n: number) => n.toLocaleString('id-ID');
export const persen = (ts: number, js: number) => Math.round((ts / (ts + js || 1)) * 100);

function Pilihan<T extends string>({ label, isi, aktif, pilih }: { label: string; isi: readonly T[]; aktif: T; pilih: (v: T) => void }) {
  return <div className="row" role="group" aria-label={label} style={{ gap: 6, flexWrap: 'wrap', margin: '8px 0' }}>
    {isi.map(v => <button key={v} type="button" className={'btn small' + (v === aktif ? ' primary' : '')} aria-pressed={v === aktif} onClick={() => pilih(v)}>{v}</button>)}
  </div>;
}

const Bilah = ({ nilai, label }: { nilai: number; label: string }) =>
  <progress max={100} value={nilai} aria-label={label} style={{ width: '100%', accentColor: 'var(--accent)' }} />;

function Progres() {
  const [saring, setSaring] = useState<'Semua' | Status>('Semua');
  const total = persen(BARIS.ts, BARIS.js);
  return <div className="stack">
    <Kartu judul={`Porsi TypeScript: ${total}%`}>
      <Bilah nilai={total} label="Porsi TypeScript" />
      <div className="note">{angka(BARIS.ts)} baris TS/TSX dan {angka(BARIS.js)} baris JavaScript, per {TANGGAL}. Ini jumlah baris, bukan persentase fitur selesai.</div>
    </Kartu>
    <Kartu judul="Rincian PKL">
      <div className="note">Tab staf yang tampilannya sudah React-TS ({PKL_SELESAI.length}):</div>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{PKL_SELESAI.map(x => <Pill key={x} nada="ok">{'✓ ' + x}</Pill>)}</div>
      <div className="note">Masih JavaScript:</div>
      <ul className="note">{PKL_SISA.map(x => <li key={x}>{x}</li>)}</ul>
    </Kartu>
    <Pilihan label="Saring status" isi={['Semua', 'Sebagian', 'Belum'] as const} aktif={saring} pilih={setSaring} />
    {MODUL.filter(x => saring === 'Semua' || x.status === saring).map(x => (
      <Kartu key={x.nama} judul={x.nama} aksi={<Pill nada={x.status === 'Sebagian' ? 'warn' : 'plain'}>{x.status}</Pill>}>
        <Bilah nilai={persen(x.ts, x.js)} label={'Porsi TS ' + x.nama} />
        <div className="note">TS {angka(x.ts)} · JS {angka(x.js)} baris</div>
        {x.sudah && <details><summary className="note">Yang sudah React-TS</summary><div className="note">{x.sudah}</div></details>}
      </Kartu>
    ))}
    <Kartu judul="Catatan progres"><ul className="note">{CATATAN.map(x => <li key={x}>{x}</li>)}</ul></Kartu>
    <Kartu judul="Langkah berikutnya"><ol className="note">{BERIKUT.map(x => <li key={x}>{x}</li>)}</ol></Kartu>
  </div>;
}

function Acuan() {
  return <div className="stack">
    <Kartu judul="Tujuan"><div className="note">{TUJUAN}</div></Kartu>
    <Kartu judul="Teknologi sasaran">
      <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        {TEKNOLOGI.map(([n, ada]) => <Pill key={n} nada={ada ? 'ok' : 'plain'}>{ada ? '✓ ' : ''}{n}</Pill>)}
      </div>
      <div className="note">Bertanda ✓ sudah dipakai. Lainnya ditambah hanya bila benar-benar perlu.</div>
    </Kartu>
    <Kartu judul="Tahapan"><ol className="note">{TAHAP.map(x => <li key={x}>{x}</li>)}</ol></Kartu>
    {ATURAN.map(a => <Kartu key={a.judul} judul={a.judul}><details><summary className="note">Lihat rincian</summary><ul className="note">{a.butir.map(x => <li key={x}>{x}</li>)}</ul></details></Kartu>)}
  </div>;
}

const TAB = ['Progres Migrasi', 'Acuan Ruang Vokasi'] as const;
export default function Migrasi() {
  const [tab, setTab] = useState<(typeof TAB)[number]>(TAB[0]);
  return <div className="stack">
    <Pilihan label="Bagian" isi={TAB} aktif={tab} pilih={setTab} />
    {tab === TAB[0] ? <Progres /> : <Acuan />}
  </div>;
}

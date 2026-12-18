import type { ReactNode } from 'react';

export type NadaKartu = 'biasa' | 'ok' | 'warn' | 'bad';

/** Kartu baku (`.card`, `.card-h`, `.card-t`, `.card-a` di css/komponen.css), setara `uiCard()` di js/komponen.js.
 *  `nada` memberi garis kiri berwarna; `aksi` ditaruh di kanan kepala kartu. */
export default function Kartu({ judul, aksi, nada = 'biasa', id, children }:
  { judul: ReactNode; aksi?: ReactNode; nada?: NadaKartu; id?: string; children?: ReactNode }) {
  return (
    <div className={nada === 'biasa' ? 'card' : 'card ' + nada} id={id}>
      <div className="card-h"><div className="card-t"><b>{judul}</b></div>{aksi && <div className="card-a">{aksi}</div>}</div>
      {children}
    </div>
  );
}

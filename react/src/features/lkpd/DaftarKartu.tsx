import { Fragment } from 'react';
import Pill from '../../components/ui/Pill';
import { daftarKartu, teksKosong, type Aksi, type ElemenKartu, type KartuLkpd, type KonteksKartu, type ModulDaftar } from './daftar';

// Kartu LKPD per kelas yang digambar React menggantikan kartu HTML lama dari js/lkpd-mode.js (lkListView).
// Markup, kelas CSS, dan atribut data-act/data-v sama dengan versi lama, jadi penangan klik dokumen di js/lkpd-kelas.js dan js/lkpd-mode.js tetap bekerja.
// Tombol memakai <button> biasa (bukan TombolAksi) supaya urutan kelas `btn primary small` sama dengan HTML lama.

export type DataDaftarLkpd = Omit<KonteksKartu, 'elemenDari'> & {
  modul: readonly ModulDaftar[];
  /** Elemen CP per kode modul (js/lkpd-elemen.js); modul tanpa elemen tidak perlu dicantumkan. */
  elemen: Readonly<Record<string, ElemenKartu | null | undefined>>;
};

function Tombol({ a }: { a: Aksi }) {
  const lewatLkio = a.lewat === 'lkio';
  return <button type="button" className={'btn ' + (a.primer ? 'primary ' : '') + 'small'} data-act={lewatLkio ? undefined : a.act} data-lkio={lewatLkio ? a.act : undefined} data-v={a.v}>{a.label}</button>;
}

export function Kartu({ k, staf }: { k: KartuLkpd; staf: boolean }) {
  return (
    <article className={'card job ' + k.kelasKartu}>
      <div className="row sb"><h3 className="grow">{k.judul}</h3>{k.tampil ? <Pill nada={k.tampil.k}>{k.tampil.t}</Pill> : null}</div>
      <div className="meta"><span>{k.unit}</span><span className="mono">{k.waktu}</span><span>{k.ringkas}</span></div>
      {k.skkni ? <details className="lk-elnote"><summary className="note">Kode SKKNI</summary><div className="note mono">{k.skkni}</div></details> : null}
      <div className="lkm-tags">{k.tag.map((p, i) => <Pill key={i} nada={p.k}>{p.t}</Pill>)}</div>
      <div className="row sb" style={{ flexWrap: 'wrap', gap: '8px' }}>{k.status.map((p, i) => <Fragment key={i}>{i > 0 ? ' ' : null}<Pill nada={p.k}>{p.t}</Pill></Fragment>)}</div>
      {staf ? <div className="row" style={{ flexWrap: 'wrap', gap: '6px' }}>{k.aksi.map((a) => <Tombol key={a.act} a={a} />)}</div> : k.kunci ? <span className="pill warn">{k.kunci}</span> : k.aksi.map((a) => <Tombol key={a.act} a={a} />)}
      {k.elemen ? <details className="lk-elnote"><summary className="note">Elemen CP</summary><div className="note">{k.elemen.label}</div></details> : null}
    </article>
  );
}

/** Isi wadah `.jobs`: kartu semua LKPD kelas, atau teks kosong. */
export function DaftarKartuLkpd({ modul, elemen, ...kn }: DataDaftarLkpd) {
  const kartu = daftarKartu(modul, { ...kn, elemenDari: (m) => elemen[m.id] || null });
  if (!kartu.length) return <div className="card muted">{teksKosong(kn.staf)}</div>;
  return <>{kartu.map((k) => <Kartu key={k.id} k={k} staf={kn.staf} />)}</>;
}

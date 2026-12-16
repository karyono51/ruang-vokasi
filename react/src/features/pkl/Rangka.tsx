import TombolAksi from '../../components/ui/TombolAksi';
import { useLayoutEffect, useRef } from 'react';

// Rangka layar PKL: judul, menu tab, pengingat jurnal. Klik ditangani delegasi data-act di pkl.js.
export type DataJudul = { ikon: string; judul: string; pil: { t: string; polos: boolean }[] };
export type DataMenu = { tab: string; daftar: { k: string; l: string; ikon: string }[] };
export type DataIngat = { perlu: boolean; izin: boolean };

const Ikon = ({ svg }: { svg: string }) => <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: svg }} />;

export function Judul({ ikon, judul, pil }: DataJudul) {
  return <div className="pk-judul"><div className="sechead akd-head">
    <span className="ico" dangerouslySetInnerHTML={{ __html: ikon }} />
    <div className="grow"><div className="akd-crumb">Praktik Kerja Lapangan</div><h2>{judul}</h2></div>
  </div><div className="row akd-ctx">{pil.map(p => <span key={p.t} className={p.polos ? 'pill plain' : 'pill'}>{p.t}</span>)}</div></div>;
}

export function Menu({ tab, daftar }: DataMenu) {
  const bar = useRef<HTMLDivElement>(null);
  // Tab terpilih digulir ke tengah (menu bisa lebih lebar dari layar HP).
  useLayoutEffect(() => {
    const b = bar.current!, on = b.querySelector<HTMLElement>('[aria-selected="true"]');
    if (on && b.scrollTo) b.scrollTo({ left: Math.max(0, on.offsetLeft - b.offsetLeft - (b.clientWidth - on.offsetWidth) / 2) });
  }, [tab]);
  return <div ref={bar} className="akd-tabs pk-tabs" role="tablist" aria-label="Menu PKL">{daftar.map(x =>
    <button key={x.k} type="button" role="tab" data-act="pkl-tab" data-v={x.k} aria-selected={x.k === tab} aria-pressed={x.k === tab}><Ikon svg={x.ikon} /><span>{x.l}</span></button>)}</div>;
}

export function Ingat({ perlu, izin }: DataIngat) {
  return <div className="card"><b>{perlu ? 'Jurnal hari ini belum diisi' : 'Pengingat jurnal'}</b><div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
    {perlu && <TombolAksi kecil nada="utama" data-act="pkl-new" data-k="jurnal">Isi jurnal sekarang</TombolAksi>}
    {izin && <TombolAksi kecil data-act="pkl-ingat-izin">Aktifkan notifikasi</TombolAksi>}
    <TombolAksi kecil data-act="pkl-ingat-kal">Pasang pengingat di kalender HP</TombolAksi>
  </div></div>;
}

export type DataTombol = { aksi: string; label: string; sibuk: boolean; pesan: string };
export type DataDraf = { nama: string; jam: string };

export function Tombol({ aksi, label, sibuk, pesan }: DataTombol) {
  return <><div className="row pk-aksi" style={{ gap: 8, flexWrap: 'wrap' }}>
    <TombolAksi nada="utama" data-act={aksi} disabled={sibuk}>{sibuk ? 'Menyimpan…' : label}</TombolAksi>
    <TombolAksi data-act="pkl-cancel" disabled={sibuk}>Batal</TombolAksi>
  </div>{pesan && <div className="err">{pesan}</div>}</>;
}

export function Draf({ nama, jam }: DataDraf) {
  return <div className="card"><b>Isian belum disimpan</b><div className="note">{nama}{jam && ` · ${jam}`}</div><div className="row" style={{ gap: 8 }}>
    <TombolAksi nada="utama" data-act="pkl-draf-lanjut">Lanjutkan</TombolAksi>
    <TombolAksi data-act="pkl-draf-buang">Buang</TombolAksi>
  </div></div>;
}

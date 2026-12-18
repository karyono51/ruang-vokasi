import Kartu from '../../components/ui/Kartu';
import KelompokTombol from '../../components/ui/KelompokTombol';
import TombolAksi from '../../components/ui/TombolAksi';
import { useLayoutEffect, useRef, type KeyboardEvent } from 'react';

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
  // Pola tablist WAI-ARIA: hanya tab terpilih yang masuk urutan Tab (tabIndex 0); panah kiri/kanan, Home, dan End
  // memindah fokus dan mengaktifkan tab lewat klik, sehingga penangan data-act='pkl-tab' di pkl.js tetap satu-satunya jalur.
  const aktif = daftar.some(x => x.k === tab) ? tab : daftar[0]?.k;
  const geser = (e: KeyboardEvent<HTMLDivElement>) => {
    const semua = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const sekarang = semua.indexOf(document.activeElement as HTMLButtonElement);
    if (sekarang < 0) return;
    const tujuan = e.key === 'ArrowRight' ? (sekarang + 1) % semua.length
      : e.key === 'ArrowLeft' ? (sekarang - 1 + semua.length) % semua.length
      : e.key === 'Home' ? 0 : e.key === 'End' ? semua.length - 1 : -1;
    if (tujuan < 0) return;
    e.preventDefault();
    semua[tujuan].focus();
    semua[tujuan].click();
  };
  return <div ref={bar} className="akd-tabs pk-tabs" role="tablist" aria-label="Menu PKL" onKeyDown={geser}>{daftar.map(x =>
    <button key={x.k} type="button" role="tab" data-act="pkl-tab" data-v={x.k} aria-selected={x.k === tab} tabIndex={x.k === aktif ? 0 : -1}><Ikon svg={x.ikon} /><span>{x.l}</span></button>)}</div>;
}

export function Ingat({ perlu, izin }: DataIngat) {
  return <Kartu judul={perlu ? 'Jurnal hari ini belum diisi' : 'Pengingat jurnal'}><KelompokTombol>
    {perlu && <TombolAksi kecil nada="utama" data-act="pkl-new" data-k="jurnal">Isi jurnal sekarang</TombolAksi>}
    {izin && <TombolAksi kecil data-act="pkl-ingat-izin">Aktifkan notifikasi</TombolAksi>}
    <TombolAksi kecil data-act="pkl-ingat-kal">Pasang pengingat di kalender HP</TombolAksi>
  </KelompokTombol></Kartu>;
}

export type DataTombol = { aksi: string; label: string; sibuk: boolean; pesan: string };
export type DataDraf = { nama: string; jam: string };

export function Tombol({ aksi, label, sibuk, pesan }: DataTombol) {
  return <><KelompokTombol kelas="pk-aksi">
    <TombolAksi nada="utama" data-act={aksi} disabled={sibuk}>{sibuk ? 'Menyimpan…' : label}</TombolAksi>
    <TombolAksi data-act="pkl-cancel" disabled={sibuk}>Batal</TombolAksi>
  </KelompokTombol>{pesan && <div className="err">{pesan}</div>}</>;
}

export function Draf({ nama, jam }: DataDraf) {
  return <Kartu judul="Isian belum disimpan"><div className="note">{nama}{jam && ` · ${jam}`}</div><KelompokTombol>
    <TombolAksi nada="utama" data-act="pkl-draf-lanjut">Lanjutkan</TombolAksi>
    <TombolAksi data-act="pkl-draf-buang">Buang</TombolAksi>
  </KelompokTombol></Kartu>;
}

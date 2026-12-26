import { useEffect, useRef, useState } from 'react';
import TombolAksi from '../../components/ui/TombolAksi';
import KelompokTombol from '../../components/ui/KelompokTombol';
import { iso, tglLibur } from './aturan';
import { geserBulan, hapusButir, hapusHari, kotakBulan, tambah, urai } from './libur';

const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const tampil = (tgl: string, opsi: Intl.DateTimeFormatOptions) => new Date(`${tgl}T00:00:00`).toLocaleDateString('id-ID', opsi);
const pendek = (tgl: string) => tampil(tgl, { day: 'numeric', month: 'short', year: 'numeric' });
const panjang = (tgl: string) => tampil(tgl, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

type Props = {
  judul: string; nilai: string;
  /** Atribut penangan lama pada kotak teks: data-pkl (formulir) atau data-pkset (pengaturan). */
  atribut: 'data-pkl' | 'data-pkset';
  /** Hari kerja bengkel (0 = Minggu). Bila kosong, tidak ditandai. */
  hariKerja?: string;
  /** Libur sekolah dari Pengaturan PKL: ditampilkan saja. */
  umum?: string;
};

export default function KalenderLibur({ judul, nilai, atribut, hariKerja, umum = '' }: Props) {
  const simpanLangsung = atribut === 'data-pkl';
  const [isi, setIsi] = useState({ asal: nilai, teks: nilai });
  // Nilai baru dari data (tersimpan atau formulir dimuat ulang) menggantikan isi di layar.
  if (isi.asal !== nilai) setIsi({ asal: nilai, teks: nilai });
  const teks = isi.teks;
  const [hariIni] = useState(() => iso(new Date()));
  const [bulan, setBulan] = useState(hariIni.slice(0, 7));
  const [rentang, setRentang] = useState(false);
  const [awal, setAwal] = useState('');
  const [ket, setKet] = useState('');
  const [pesan, setPesan] = useState('');
  const [hari, setHari] = useState(hariKerja);
  const akar = useRef<HTMLDivElement>(null);
  const kotak = useRef<HTMLTextAreaElement>(null);

  // Pilihan "Hari kerja bengkel" di formulir yang sama langsung tercermin di kalender.
  useEffect(() => {
    const induk = akar.current?.parentElement;
    const ganti = (e: Event) => { const t = e.target as HTMLSelectElement; if (t.dataset.pkl === 'hari') setHari(t.value); };
    induk?.addEventListener('change', ganti);
    return () => induk?.removeEventListener('change', ganti);
  }, []);
  useEffect(() => { if (kotak.current && kotak.current.value !== teks) kotak.current.value = teks; }, [teks]);

  const ubah = (v: string) => {
    setIsi({ asal: nilai, teks: v });
    const el = kotak.current!;
    el.value = v;
    // Penangan 'input' di formulir mencatat isian dan draf.
    if (simpanLangsung) el.dispatchEvent(new Event('input', { bubbles: true }));
  };

  const { butir, salah } = urai(teks);
  const libur = new Set(tglLibur(teks));
  const sekolah = new Set(tglLibur(umum));

  const ketuk = (tgl: string) => {
    setPesan('');
    if (libur.has(tgl) && !awal) { ubah(hapusHari(teks, tgl)); return; }
    if (sekolah.has(tgl) && !awal) { setPesan('Libur sekolah. Ubah lewat Pengaturan PKL.'); return; }
    if (rentang && !awal) { setAwal(tgl); return; }
    const hasil = tambah(teks, awal || tgl, tgl, ket);
    setPesan(hasil.pesan);
    if (hasil.teks !== teks) { ubah(hasil.teks); setKet(''); }
    setAwal('');
  };

  const namaBulan = tampil(`${bulan}-01`, { month: 'long', year: 'numeric' });
  const urut = butir.map((b, i) => ({ ...b, i })).sort((a, b) => a.dari.localeCompare(b.dari));

  return (
    <div className="f libur" ref={akar} role="group" aria-label={judul}>
      <b>{judul}</b>
      <div className="libur-mode" role="group" aria-label="Cara menandai">
        <button type="button" aria-pressed={!rentang} onClick={() => { setRentang(false); setAwal(''); }}>Satu hari</button>
        <button type="button" aria-pressed={rentang} onClick={() => setRentang(true)}>Beberapa hari</button>
      </div>
      <input type="text" aria-label="Keterangan libur" placeholder="Keterangan (opsional), mis. Libur semester" value={ket} onChange={e => setKet(e.target.value)}
        onInput={e => e.stopPropagation()} />
      <div className="note" role="status">
        {pesan || (awal ? `Mulai ${pendek(awal)}. Sekarang ketuk tanggal terakhirnya.`
          : rentang ? 'Ketuk tanggal pertama, lalu tanggal terakhir.' : 'Ketuk tanggal untuk menandai libur. Ketuk lagi untuk membatalkan.')}
      </div>
      <div className="libur-bulan">
        <button type="button" aria-label="Bulan sebelumnya" onClick={() => setBulan(geserBulan(bulan, -1))}>‹</button>
        <span aria-live="polite">{namaBulan}</span>
        <button type="button" aria-label="Bulan berikutnya" onClick={() => setBulan(geserBulan(bulan, 1))}>›</button>
      </div>
      <div className="libur-grid">
        {HARI.map(h => <span key={h} className="libur-kepala">{h}</span>)}
        {kotakBulan(bulan).map((t, i) => {
          if (!t) return <span key={`k${i}`} />;
          const tutup = !!hari && !hari.includes(String(new Date(`${t}T00:00:00`).getDay()));
          const kelas = ['libur-tgl', libur.has(t) ? 'pilih' : sekolah.has(t) ? 'sekolah' : tutup && 'tutup', t === awal && 'awal', t === hariIni && 'kini'].filter(Boolean).join(' ');
          return (
            <button key={t} type="button" className={kelas} aria-pressed={libur.has(t)}
              aria-label={panjang(t) + (libur.has(t) ? ', libur' : sekolah.has(t) ? ', libur sekolah' : tutup ? ', bukan hari kerja' : '')}
              onClick={() => ketuk(t)}>{Number(t.slice(8))}</button>
          );
        })}
      </div>
      <div className="libur-legenda">
        <span><i className="pilih" /> Libur</span>
        {sekolah.size > 0 && <span><i className="sekolah" /> Libur sekolah</span>}
        {!!hari && <span><i className="tutup" /> Bukan hari kerja</span>}
      </div>
      {urut.length === 0 ? <div className="note">Belum ada tanggal libur.</div> : (
        <ul className="libur-daftar" aria-label="Daftar libur">
          {urut.map(b => (
            <li key={`${b.i}-${b.teks}`}>
              <button type="button" className="libur-lihat" onClick={() => setBulan(b.dari.slice(0, 7))}>
                <span>{pendek(b.dari)}{b.sampai !== b.dari && ` sampai ${pendek(b.sampai)}`}</span>
                {b.ket && <small>{b.ket}</small>}
              </button>
              <TombolAksi kecil nada="bahaya" aria-label={`Hapus libur ${pendek(b.dari)}`} onClick={() => ubah(hapusButir(teks, b.i))}>Hapus</TombolAksi>
            </li>
          ))}
        </ul>
      )}
      {salah.length > 0 && <div className="note"><b>Belum dikenali, perbaiki lewat Ketik manual: {salah.join('; ')}</b></div>}
      <details>
        <summary>Ketik manual atau tempel daftar</summary>
        <textarea ref={kotak} rows={4} aria-label={`${judul}, ketik manual`} {...(simpanLangsung ? { [atribut]: 'libur' } : {})} defaultValue={nilai}
          placeholder={'2027-01-01 Tahun Baru\n2027-03-08 2027-03-12 Libur sekolah'} onInput={e => setIsi({ asal: nilai, teks: e.currentTarget.value })} />
        <div className="note">Satu per baris, format tahun-bulan-tanggal. Dua tanggal dalam satu baris berarti rentang.</div>
      </details>
      {!simpanLangsung && (
        // Penangan 'change' lama menyimpan isi kotak ini; dikirim sekali saat tombol diketuk (hemat penulisan database).
        <textarea hidden readOnly data-pkset="libur" />
      )}
      {!simpanLangsung && teks !== nilai && (
        <div role="status">
          <div className="note"><b>Perubahan libur belum disimpan.</b></div>
          <KelompokTombol>
            <TombolAksi nada="utama" onClick={e => {
              const el = e.currentTarget.closest('.libur')!.querySelector<HTMLTextAreaElement>('textarea[data-pkset]')!;
              el.value = teks;
              el.dispatchEvent(new Event('change', { bubbles: true }));
            }}>Simpan libur</TombolAksi>
            <TombolAksi onClick={() => { setIsi({ asal: nilai, teks: nilai }); setPesan(''); }}>Batalkan perubahan</TombolAksi>
          </KelompokTombol>
        </div>
      )}
    </div>
  );
}

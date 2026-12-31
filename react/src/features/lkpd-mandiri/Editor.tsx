// Editor guru tahap 2 (uji coba admin). Draf tersimpan di perangkat ini saja, belum ke server.
import { useEffect, useState } from 'react';
import Kartu from '../../components/ui/Kartu';
import { geser, idBaru, kekurangan, kosong, salin, type Akun } from './aturan';
import type { Daftar, Lkpd } from './skema';

const KUNCI = 'elkpd-mandiri-draf-v1';
const SAYA: Akun = { id: 'uji-admin', nama: 'Admin', peran: 'admin', sekolah: 'uji' };
const BAGIAN: [Daftar, string, string][] = [
  ['tujuan', 'Tujuan belajar', 'Siswa mampu memeriksa kondisi busi'],
  ['k3', 'Keselamatan kerja (K3)', 'Tunggu mesin dingin sebelum melepas busi'],
  ['langkah', 'Langkah kerja', 'Lepas cap busi dengan hati-hati'],
  ['soal', 'Soal', 'Apa tanda busi terlalu panas?'],
  ['rubrik', 'Cara menilai', 'Celah busi diukur dengan benar'],
  ['refleksi', 'Refleksi', 'Bagian mana yang paling sulit?'],
];

// Cek bentuk ringan: zod sengaja tidak dibundel di sini (membawa alamat luar yang ditolak uji CSP).
const sah = (x: unknown): x is Lkpd => {
  const d = x as Lkpd | null;
  return !!d && d.versi === 1 && typeof d.id === 'string' && [d.judul, d.kelas, d.mapel].every(t => typeof t === 'string')
    && BAGIAN.every(([k]) => Array.isArray(d[k]) && d[k].every(b => typeof b?.teks === 'string'));
};

export function muat(): Lkpd[] {
  try {
    const isi: unknown = JSON.parse(localStorage.getItem(KUNCI) || '[]');
    return Array.isArray(isi) ? isi.filter(sah) : [];
  } catch { return []; }
}

const butirBaru = (d: Daftar) => ({ id: idBaru(), teks: '', ...(d === 'langkah' ? { pertemuan: 1 } : d === 'soal' ? { skor: 10 } : {}) });

export default function Editor() {
  const [semua, setSemua] = useState<Lkpd[]>(muat);
  const [buka, setBuka] = useState('');
  const [gagal, setGagal] = useState(false);
  useEffect(() => {
    try { localStorage.setItem(KUNCI, JSON.stringify(semua)); setGagal(false); } catch { setGagal(true); }
  }, [semua]);
  const l = semua.find(x => x.id === buka);
  const tambah = (baru: Lkpd) => { setSemua(s => [baru, ...s]); setBuka(baru.id); };
  const ubah = (baru: Lkpd) => setSemua(s => s.map(x => x.id === baru.id ? baru : x));
  const peringatan = gagal && <div className="note" role="alert">Draf tidak bisa disimpan di perangkat ini.</div>;

  if (!l) return <div className="stack">
    {peringatan}
    <button type="button" className="btn primary" onClick={() => tambah(kosong(SAYA))}>Buat LKPD kosong</button>
    <div className="note">Uji coba. Draf hanya tersimpan di perangkat ini dan belum bisa dikerjakan siswa.</div>
    {semua.map(x => <Kartu key={x.id} judul={x.judul || 'Tanpa judul'}>
      <div className="note">{x.asal ? `Disalin dari ${x.asal.nama}. ` : ''}{kekurangan(x).length} hal perlu dilengkapi</div>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={() => setBuka(x.id)}>Ubah</button>
        <button type="button" className="btn small" onClick={() => tambah({ ...salin(SAYA, x, x.judul || 'Tanpa judul'), judul: `${x.judul} (salinan)` })}>Salin</button>
      </div>
    </Kartu>)}
  </div>;

  const kurang = kekurangan(l);
  const isiDaftar = (d: Daftar, daftar: { id: string; teks: string }[]) => ubah({ ...l, [d]: daftar } as Lkpd);
  return <div className="stack">
    {peringatan}
    <button type="button" className="btn small" onClick={() => setBuka('')}>← Daftar draf</button>
    <Kartu id="m-identitas" judul="Identitas">
      {([['judul', 'Judul', 'Pemeriksaan busi'], ['kelas', 'Kelas', 'XI TSM'], ['mapel', 'Mata pelajaran', 'Perawatan mesin sepeda motor']] as const).map(([k, nama, contoh]) =>
        <label key={k} className="note">{nama}<input style={{ width: '100%' }} value={l[k]} placeholder={`Contoh: ${contoh}`} onChange={e => ubah({ ...l, [k]: e.target.value })} /></label>)}
    </Kartu>
    {BAGIAN.map(([d, nama, contoh]) => <Kartu key={d} id={`m-${d}`} judul={nama}>
      {l[d].map((b, i) => <div key={b.id}>
        <textarea style={{ width: '100%' }} rows={2} aria-label={`${nama} ${i + 1}`} placeholder={`Contoh: ${contoh}`} value={b.teks}
          onChange={e => isiDaftar(d, l[d].map(x => x.id === b.id ? { ...x, teks: e.target.value } : x))} />
        <div className="btn-row">
          <button type="button" className="btn small" aria-label={`Naikkan ${nama} ${i + 1}`} disabled={i === 0} onClick={() => ubah(geser(l, d, b.id, -1))}>↑</button>
          <button type="button" className="btn small" aria-label={`Turunkan ${nama} ${i + 1}`} disabled={i === l[d].length - 1} onClick={() => ubah(geser(l, d, b.id, 1))}>↓</button>
          <button type="button" className="btn small" onClick={() => { if (!b.teks.trim() || confirm('Hapus isian ini?')) isiDaftar(d, l[d].filter(x => x.id !== b.id)); }}>Hapus</button>
        </div>
      </div>)}
      <button type="button" className="btn small" onClick={() => isiDaftar(d, [...l[d], butirBaru(d)])}>+ Tambah</button>
    </Kartu>)}
    <Kartu judul="Sebelum terbit" nada={kurang.length ? 'warn' : 'ok'}>
      {kurang.length ? kurang.map(k => <button type="button" key={k.pesan} className="btn small" onClick={() => document.getElementById(`m-${k.bagian}`)?.scrollIntoView()}>{k.pesan}</button>)
        : <div className="note">Lengkap. Tombol terbit menyusul setelah penyimpanan server siap.</div>}
    </Kartu>
  </div>;
}

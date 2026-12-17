import type { ReactNode } from 'react';

// Isian formulir tracer (langkah 1 sampai 4). Tombol langkah, Simpan, dan Hapus tetap digambar js/alumni.js.
// Isian tidak dikendalikan React (defaultValue): penangan `change`/`input` di js/alumni.js menyimpan nilainya ke ALM.cur,
// sama seperti sebelumnya, dan lembar pilihan js/bank-pilihan.js bekerja pada <select> ini lewat penangan global.

export type JenisTanya = 's' | 'r' | 'x' | 'n' | 'm' | 'k';
export type Tanya = { k: string; l: string; t: JenisTanya; o?: string[] };
export type Butir = readonly (readonly string[])[]; // [nilai, teks] atau [nilai, teks, keterangan]
export type KonfPilihan = Record<string, { judul: string; kosong: string | null }>;
export type IsianAlumni = {
  nisn: string; nama: string; prodi: string; sekolah: string; tahun: string | number;
  hp?: string; email?: string; status: string; dudiLink?: string; dudiStatus?: string;
};
export type DataForm = {
  step: number; c: IsianAlumni; t: Record<string, unknown>; pil: KonfPilihan; tanya: Tanya[];
  prodi: Butir; status: Butir; dudi: Butir; ambang: number;
};

const gayaBaris = { gap: '8px', alignItems: 'center', margin: '4px 0' };
const teks = (x: unknown): string => (x == null ? '' : String(x));

type PilihProps = { kunci: string; atribut: Record<string, string>; daftar: Butir; nilai: unknown; judul?: string; pil: KonfPilihan };

/** Padanan alSel(): <select> yang diubah menjadi lembar pilihan oleh bank-pilihan.js. */
export function Pilih({ kunci, atribut, daftar, nilai, judul, pil }: PilihProps) {
  const c = pil[kunci] || pil.tanya;
  const cur = teks(nilai);
  const L = cur && !daftar.some((x) => String(x[0]) === cur) ? [...daftar, [cur, cur]] : daftar; // nilai lama di luar daftar tidak hilang diam-diam
  return (
    <select {...atribut} data-judul={judul || c.judul} defaultValue={cur}>
      {c.kosong != null && <option value="">{c.kosong}</option>}
      {L.map((x) => <option key={x[0]} value={x[0]} data-ket={x[2] || undefined}>{x[1]}</option>)}
    </select>
  );
}

function Butiran({ q, v, d }: { q: Tanya; v: unknown; d: DataForm }) {
  const o = q.o || [];
  let isi: ReactNode;
  if (q.t === 's' || (q.t === 'r' && o.length >= d.ambang)) {
    isi = <Pilih kunci="tanya" atribut={{ 'data-alt': q.k }} daftar={o.map((x) => [x, x])} nilai={v} judul={q.l} pil={d.pil} />;
  } else if (q.t === 'x') {
    isi = <input type="text" data-alt={q.k} defaultValue={teks(v || '')} autoComplete="off" />;
  } else if (q.t === 'n') {
    isi = <input type="number" inputMode="numeric" min="0" max="168" data-alt={q.k} defaultValue={teks(v)} />;
  } else if (q.t === 'm') {
    const dipilih = Array.isArray(v) ? v : [];
    isi = o.map((x) => (
      <label key={x} className="row" style={gayaBaris}>
        <input type="checkbox" style={{ width: 'auto' }} data-alt={q.k} data-v={x} defaultChecked={dipilih.indexOf(x) > -1} /><span>{x}</span>
      </label>));
  } else {
    isi = o.map((x, i) => {
      const nilai = q.t === 'k' ? String(i + 1) : x;
      return (
        <label key={x} className="row" style={gayaBaris}>
          <input type="radio" style={{ width: 'auto' }} name={'alq-' + q.k} data-alt={q.k} data-v={nilai} defaultChecked={q.t === 'k' ? v === i + 1 : v === x} /><span>{x}</span>
        </label>);
    });
  }
  return <div className="card al-q" style={{ marginBottom: '8px' }}><b style={{ display: 'block', marginBottom: '6px' }}>{q.l}</b>{isi}</div>;
}

function Identitas({ d }: { d: DataForm }) {
  const c = d.c;
  return (
    <section className="card">
      <label className="f">NISN (10 digit)<input data-alf="nisn" inputMode="numeric" maxLength={10} defaultValue={teks(c.nisn)} /></label>
      <label className="f">Nama lengkap<input data-alf="nama" defaultValue={teks(c.nama)} autoComplete="off" /></label>
      <label className="f">Prodi<Pilih kunci="prodi" atribut={{ 'data-alf': 'prodi' }} daftar={d.prodi} nilai={c.prodi} pil={d.pil} /></label>
      <label className="f">Tahun lulus<input data-alf="tahun" inputMode="numeric" maxLength={4} defaultValue={teks(c.tahun)} /></label>
      <label className="f">No. HP/WhatsApp<input data-alf="hp" inputMode="tel" defaultValue={teks(c.hp || '')} /></label>
      <label className="f">Email<input data-alf="email" type="email" defaultValue={teks(c.email || '')} /></label>
      <label className="f">Status alumni<Pilih kunci="status" atribut={{ 'data-alf': 'status' }} daftar={d.status} nilai={c.status} pil={d.pil} /></label>
      <label className="f">Tautan survei atasan (dari portal, bagian akhir)<input data-alf="dudiLink" defaultValue={teks(c.dudiLink || '')} placeholder="https://" /></label>
      <label className="f">Status tautan atasan<Pilih kunci="dudiStatus" atribut={{ 'data-alf': 'dudiStatus' }} daftar={d.dudi} nilai={c.dudiStatus || ''} pil={d.pil} /></label>
      <p className="note">Data pribadi alumni. Gunakan hanya untuk keperluan tracer study dan pastikan alumni setuju datanya dicatat.</p>
    </section>
  );
}

export default function Formulir({ d }: { d: DataForm }) {
  if (d.step === 0) return <Identitas d={d} />;
  return <>
    {d.step === 2 && <p className="note">Bagian ini diisi bila alumni bekerja atau berwirausaha.</p>}
    {d.step === 3 && <p className="note">Skala: 1 terendah, 4 tertinggi.</p>}
    {d.tanya.map((q) => <Butiran key={q.k} q={q} v={d.t[q.k]} d={d} />)}
  </>;
}

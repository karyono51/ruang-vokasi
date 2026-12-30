import { useState } from 'react';
import type { Kode } from './saring';

export function Pilih({ rombel, rb, onRombel, jenis, praktik, onJenis }: {
  rombel: { k: string; nama: string }[]; rb: string; onRombel: (v: string) => void;
  jenis?: 'h' | 'p'; praktik?: boolean; onJenis?: (v: string) => void;
}) {
  return (
    <div className="abs-r1">
      <select aria-label="Rombel" key={rb} defaultValue={rb} onChange={e => onRombel(e.target.value)}>
        {rombel.map(o => <option value={o.k} key={o.k}>{o.nama}</option>)}
      </select>
      {onJenis && (
        <div className="chips" role="group" aria-label="Jenis absensi">
          <button type="button" data-v="h" aria-pressed={jenis === 'h'} onClick={() => onJenis('h')}>Kehadiran</button>
          {praktik && <button type="button" data-v="p" aria-pressed={jenis === 'p'} onClick={() => onJenis('p')}>Praktik</button>}
        </div>
      )}
    </div>
  );
}

export function Geser({ tipe, nilai, teks, onGeser, onPilih }: {
  tipe: 'date' | 'month'; nilai: string; teks: string; onGeser: (n: number) => void; onPilih: (v: string) => void;
}) {
  const apa = tipe === 'date' ? 'Hari' : 'Bulan';
  return (
    <div className="abs-day">
      <button type="button" className="btn small abdn" data-v="-1" aria-label={`${apa} sebelumnya`} onClick={() => onGeser(-1)}>‹</button>
      <label className="abs-dl"><b>{teks}</b><input type={tipe} aria-label={tipe === 'date' ? 'Pilih tanggal' : 'Pilih bulan'} key={nilai} defaultValue={nilai} onChange={e => { if (e.target.value) onPilih(e.target.value); }} /></label>
      <button type="button" className="btn small abdn" data-v="1" aria-label={`${apa} berikutnya`} onClick={() => onGeser(1)}>›</button>
    </div>
  );
}

export function Kotak({ chip, onPilih }: { chip: { k: string; jml: number; label: string; nada: string; aktif: boolean }[]; onPilih: (k: string) => void }) {
  return <>{chip.map(f => (
    <button type="button" key={f.k} data-v={f.k} className={f.nada} aria-pressed={f.aktif} onClick={() => onPilih(f.k)}>
      <b className="mono">{f.jml}</b><span>{f.label}</span>
    </button>
  ))}</>;
}

// Pilihan saringan diingat per daftar; kembali ke Semua bila rombel atau periodenya berganti.
const ingat: Record<string, [string, Kode]> = {};
export function useSaring(daftar: string, kunci: string): [Kode, (k: string) => void] {
  const [, gambar] = useState(0);
  const lama = ingat[daftar];
  const f: Kode = lama && lama[0] === kunci ? lama[1] : 'all';
  return [f, k => { ingat[daftar] = [kunci, k === f ? 'all' : k as Kode]; gambar(n => n + 1); }];
}

export function Kosong({ onSemua }: { onSemua: () => void }) {
  return <div className="abkosong"><p className="muted">Tidak ada siswa dengan status ini.</p><button type="button" className="btn small" onClick={onSemua}>Tampilkan semua</button></div>;
}

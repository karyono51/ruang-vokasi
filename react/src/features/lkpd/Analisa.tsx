// Padanan kartu Analisa dan baris langkah di Lembar Kerja LKPD v2 (lk2AnaHtml dan lk2StepHtml di js/lkpd-v2.js).
// Markup, kelas, dan atribut data-lk-field / data-lk-check sama dengan HTML lama, jadi penangan simpan, hitung nilai, dan
// pembaruan keterangan (pil dan label langkah dari CSS) tetap bekerja. Isian tidak dikendalikan (defaultValue, defaultChecked, tanpa state).

export type DataAnalisa = {
  j: number;
  kunci: string;
  judul: string;
  soal: string;
  isi: string;
  /** Jawaban (setelah dipangkas) tidak kosong. */
  terisi: boolean;
  buka: boolean;
  mati?: string[];
};

/** Padanan keterangan lipatan Analisa: terisi = Sudah diisi, selain itu Belum diisi. */
export const keteranganAnalisa = (terisi: boolean) => (terisi ? { kelas: 'ok', teks: 'Sudah diisi' } : { kelas: 'wait', teks: 'Belum diisi' });

export function Analisa(d: DataAnalisa) {
  const ket = keteranganAnalisa(d.terisi);
  return (
    <details className="lk2-ck2 lk2-an" data-lk2d={d.kunci} open={d.buka}>
      <summary>
        <span className="lk2-ckt"><b>{d.judul}</b></span>
        <span className={'pill ' + ket.kelas} data-lk2pill="">{ket.teks}</span>
      </summary>
      <label className="f">{d.soal}<textarea data-lk-field={'ana' + d.j} disabled={d.mati?.includes('ana' + d.j)} defaultValue={d.isi} /></label>
    </details>
  );
}

export type DataLangkah = {
  i: number;
  judul: string;
  saksi: boolean;
  /** Menit dari modul; 0 atau kosong = tidak ditampilkan. */
  menit: number | string;
  poin: string;
  ditandai: boolean;
  tanpaPoin?: boolean;
  mati?: string[];
};

export function Langkah(d: DataLangkah) {
  return (
    <label className="lk-step">
      <input type="checkbox" data-lk-check={'step' + d.i} disabled={d.mati?.includes('step' + d.i)} defaultChecked={d.ditandai} />
      <span>
        <b>{d.judul}</b>
        {d.saksi && <span className="lk2-saksi">saksi guru</span>}
        {d.menit ? <span className="lk2-mnt">{d.menit + ' menit'}</span> : null}
        {!d.tanpaPoin && <small>{'Poin kritis: ' + d.poin}</small>}
      </span>
    </label>
  );
}

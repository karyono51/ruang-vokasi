// Padanan kartu Pemeriksaan di Lembar Kerja LKPD v2 (lk2CekHtml dan lk2CekBadan di js/lkpd-v2.js).
// Markup, kelas, dan atribut data-lk-field sama dengan HTML lama, jadi penangan simpan, hitung nilai, dan pembaruan keterangan tetap bekerja.
// Isian sengaja tidak dikendalikan (defaultValue, tanpa state): penangan lama membaca dan mengubah DOM langsung.
// Baris kamera (ldRowCam di js/lkpd-drive.js) adalah HTML dari modul lain; disisipkan apa adanya dalam wadah .lk2-rxcam (display: contents).

export const STATUS_PEMERIKSAAN = ['Belum diperiksa', 'Baik', 'Perlu tindakan', 'Tidak aman'] as const;

export type DataPemeriksaan = {
  i: number;
  kunci: string;
  judul: string;
  nama: string;
  petunjuk: string;
  acuan: string;
  fotoWajib: boolean;
  kamera: string;
  otomatis: string | null;
  tabel: string;
  hasil: string;
  standar: string;
  /** Status tersimpan di draf; kosong bila belum pernah dipilih. */
  status: string;
  catatan: string;
  perlu: boolean;
  buka: boolean;
  /** Hasil penyaring mode dan kunci pertemuan (lk2Saring di js/lkpd-v2.js). */
  tanpaPetunjuk?: boolean;
  modeAcuan?: 'tampil' | 'bantuan' | 'sembunyi';
  mati?: string[];
};

function Acuan({ mode, teks }: { mode: DataPemeriksaan['modeAcuan']; teks: string }) {
  if (mode === 'sembunyi') return null;
  return (
    <small className="lk-acuan">
      {mode === 'bantuan' ? <details className="lkp-b"><summary>Bantuan: lihat angka acuan</summary>{teks}</details> : teks}
    </small>
  );
}

/** Padanan lk2CkLabel dan LK2_CKCLS: keterangan di baris lipatan mengikuti status. */
export const keteranganPemeriksaan = (status: string) =>
  (status || 'Belum diperiksa') === 'Belum diperiksa' ? { kelas: 'wait', teks: 'Belum diisi' } : { kelas: 'ok', teks: 'Sudah diisi' };

export function Pemeriksaan(d: DataPemeriksaan) {
  const ket = keteranganPemeriksaan(d.status);
  const otomatis = d.otomatis !== null;
  const mati = (k: string) => d.mati?.includes(k + d.i);
  return (
    <details className="lk2-ck2" data-lk2d={d.kunci} open={d.buka}>
      <summary>
        <span className="lk2-ckt"><b>{d.judul}</b></span>
        <span className={'pill ' + ket.kelas} data-lk2pill="">{ket.teks}</span>
      </summary>
      <div className="lk2-cek">
        <b>{d.nama}</b>
        {!d.tanpaPetunjuk && <small className="note">{d.petunjuk}</small>}
        {d.fotoWajib && <small className="lk2-foto">Foto wajib</small>}
        {d.kamera && <div className="lk2-rxcam" dangerouslySetInnerHTML={{ __html: d.kamera }} />}
        <div className="formgrid">
          <label className="f">Hasil pemeriksaan
            {otomatis && <Acuan mode={d.modeAcuan} teks={'Terisi otomatis dari tabel ' + d.tabel} />}
            {otomatis
              ? <input data-lk-field={'actual' + d.i} disabled={mati('actual')} readOnly data-lk2-auto={d.i} defaultValue={d.otomatis ?? ''} />
              : <input data-lk-field={'actual' + d.i} disabled={mati('actual')} defaultValue={d.hasil} />}
          </label>
          <label className="f">Standar manual
            <input data-lk-field={'standard' + d.i} disabled={mati('standard')} defaultValue={d.standar} />
            {d.acuan && <Acuan mode={d.modeAcuan} teks={'Acuan: ' + d.acuan} />}
          </label>
          <label className={'f' + (d.perlu ? ' lk2-need' : '')}>Status
            <select data-lk-field={'status' + d.i} disabled={mati('status')} defaultValue={d.status || undefined}>
              {STATUS_PEMERIKSAAN.map((o) => <option key={o} value={o}>{o === 'Belum diperiksa' ? 'Pilih' : o}</option>)}
            </select>
          </label>
          <label className="f">Catatan
            <textarea rows={2} data-lk-field={'note' + d.i} disabled={mati('note')} defaultValue={d.catatan} />
          </label>
        </div>
      </div>
    </details>
  );
}

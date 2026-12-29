import type { ReactNode } from 'react';

export type DataLog = { baris: { teks: string; gagal: boolean }[] };
export type DataKaki = { hapus: boolean; tanpaPemindai: boolean };

export function Log({ baris }: DataLog) {
  return (
    <div className="card ab-log">
      <div className="row sb"><b>Hasil pindai terakhir</b><button type="button" className="btn small" data-act="ablogx">Tutup</button></div>
      <ul className="plain">{baris.map((b, i) => <li key={i} className={b.gagal ? 'bad' : ''}>{b.teks}</li>)}</ul>
    </div>
  );
}

export function Kaki({ hapus, tanpaPemindai }: DataKaki) {
  return (
    <>
      {hapus && <div className="row"><button type="button" className="btn danger" data-act="abhapus">Hapus sesi</button></div>}
      {tanpaPemindai && <p className="note">Peramban ini tidak punya pemindai bawaan (misalnya Safari di iPhone). Pemindai cadangan dimuat saat Scan ditekan; bila belum terpasang, tandai manual dengan tombol status.</p>}
      <details className="abhint">
        <summary>Cara pakai</summary>
        <p className="note">Scan mencatat Hadir. Untuk siswa yang tidak masuk, ketuk Sakit, Izin, atau Alpa; ikon barcode membuka keterangan dan kartu barcode siswa. Ketuk angka di atas daftar untuk menyaring. Data tersimpan sebagai milik akun ini (admin melihat semua).</p>
      </details>
    </>
  );
}

export function BingkaiLembar({ nama, children }: { nama: string; children: ReactNode }) {
  return (
    <div className="ui-ov bp-ov">
      <div className="bp-sheet abs-sheet" role="dialog" aria-modal="true" aria-label="Keterangan siswa">
        <div className="bp-h"><span>Keterangan · {nama}</span><button type="button" className="bp-x" data-act="absx">Tutup</button></div>
        <div className="abs-body">{children}</div>
      </div>
    </div>
  );
}

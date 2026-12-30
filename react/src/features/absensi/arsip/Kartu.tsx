import { useEffect } from 'react';

// Tombol dan isian memakai data-ar*: ditangani pendengar di bundel js/arsip-absen.js.
export type DataEvaluasi = { jenis: 'harian' | 'pkl'; minggu: string; ket: string; pesan: string; admin: boolean };
export function Evaluasi({ jenis, minggu, ket, pesan, admin }: DataEvaluasi) {
  return (
    <div className="card">
      <b>Evaluasi mingguan {jenis === 'pkl' ? 'PKL' : 'harian'}</b>
      <label className="f">Pilih tanggal dalam minggu<input type="date" data-ar={jenis} key={minggu} defaultValue={minggu} /></label>
      <div className="note">{ket}</div>
      {pesan && <div className="note" role="status">{pesan}</div>}
      <div className="row">
        <button type="button" className="btn small primary" data-arxls={jenis}>Ekspor Excel minggu</button>
        {admin && <button type="button" className="btn small" data-act="menu" data-v="cadangan">Arsip dan hapus: Backup dan arsip</button>}
      </div>
    </div>
  );
}

export function SegarArsip() {
  return <div className="row"><button type="button" className="btn small" data-arsegar="1">Segarkan arsip</button></div>;
}

export function ArsipPkl({ gagal, teks }: { gagal: boolean; teks: string }) {
  return <div className="note" role="status">{teks}{gagal && <> <button type="button" className="btn small" data-arpsegar="1">Coba lagi</button></>}</div>;
}

export type DataSaya = {
  minggu: string; sampai: string; pesan: string; online: boolean;
  hasil: { jumlah: string[]; baris: { judul: string; ket: string; foto: string }[] } | null;
};
export function AbsenSaya({ minggu, sampai, pesan, online, hasil }: DataSaya) {
  useEffect(() => {
    const x = (window as unknown as { AKSX?: { isiFoto?: () => void } }).AKSX;
    x?.isiFoto?.();
  });
  return (
    <>
      <div className="card">
        <div className="row sb">
          <div className="grow"><b>Barcode absensi saya</b><div className="note">Tunjukkan ke guru untuk absensi kehadiran dan praktik.</div></div>
          <button type="button" className="btn small primary" data-act="abme">Tampilkan</button>
        </div>
      </div>
      {!online ? <div className="note">Kehadiran mingguan tersedia saat aplikasi tersambung ke server.</div> : (
        <div className="card">
          <b>Kehadiran mingguan saya</b>
          <label className="f">Pilih tanggal dalam minggu<input type="date" data-ars="1" key={minggu} defaultValue={minggu} /></label>
          <div className="note">{minggu} s.d. {sampai}</div>
          <button type="button" className="btn small primary" data-arslihat="1">Lihat kehadiran</button>
          {pesan && <div className="note" role="status">{pesan}</div>}
          {hasil && (hasil.baris.length ? (
            <>
              <div className="row">{hasil.jumlah.map(t => <span className="pill plain" key={t}>{t}</span>)}</div>
              {hasil.baris.map((x, i) => (
                <div key={i} style={{ display: 'contents' }}>
                  <div className="note"><b>{x.judul}</b><br />{x.ket}</div>
                  {x.foto && <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: x.foto }} />}
                </div>
              ))}
            </>
          ) : <div className="note">Belum ada absensi tercatat pada minggu ini.</div>)}
        </div>
      )}
    </>
  );
}

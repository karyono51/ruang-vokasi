export type DataKartu = { host: HTMLElement };

// Lembar barcode siswa. Gambar kartunya (canvas) tetap dibuat js/absensi.js dan ditaruh di host.
export default function Kartu({ host }: DataKartu) {
  return (
    <div className="bp-sheet abs-sheet" role="dialog" aria-modal="true" aria-label="Barcode absensi">
      <div className="bp-h">
        <span>Barcode absensi</span>
        <button type="button" className="bp-x" data-ab2="x">Tutup</button>
      </div>
      <div className="abs-body">
        <div ref={(el) => { el?.appendChild(host); }} />
        <p className="note">Naikkan kecerahan layar lalu tunjukkan ke guru. Guru juga bisa memindai gambar kartu yang disimpan di galeri.</p>
        <div className="row"><button type="button" className="btn primary grow" data-ab2="simpan">Simpan gambar</button></div>
      </div>
    </div>
  );
}

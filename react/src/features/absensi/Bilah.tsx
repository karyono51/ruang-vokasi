export type DataBilah = { sudah: number; wajib: number; pkl: number; belum: number };

// Tombol dan input berkas tetap memakai data-act dan id lama: ditangani pendengar pusat di js/absensi.js.
export default function Bilah({ sudah, wajib, pkl, belum }: DataBilah) {
  return <>
    <div className="abbar-t">
      <span><b className="mono">{sudah} / {wajib}</b> sudah dicatat{pkl ? ` · ${pkl} PKL` : ''}</span>
      <span className={'pill ' + (belum ? 'plain' : 'ok')}>{belum ? `Belum ${belum}` : 'Lengkap'}</span>
    </div>
    <div className="abbar-in">
      <button type="button" className="btn primary grow" data-act="abscan">Scan kamera</button>
      <label className="btn grow filebtn" style={{ textAlign: 'center' }}>Scan dari galeri<input id="abfile" type="file" accept="image/*" multiple hidden /></label>
    </div>
  </>;
}

export type DataKamera = { judul: string; sub: string; pesan: string; nada: '' | 'ok' | 'dup' | 'bad'; hitung: string; catatan: { teks: string; gagal: boolean }[] };

// Layar pemindai. Aliran kamera dan pembacaan kode tetap di js/absensi.js; <video> tidak diganti saat digambar ulang.
export default function Kamera({ judul, sub, pesan, nada, hitung, catatan }: DataKamera) {
  return (
    <>
      <video playsInline muted autoPlay />
      <div className="ab-frame" aria-hidden="true" />
      <div className="ab-top">
        <div><b>{judul}</b><small>{sub}</small></div>
        <button type="button" className="btn small" data-ab3="x">Selesai</button>
      </div>
      <div className="ab-bot">
        <div className={nada ? 'ab-msg ' + nada : 'ab-msg'} id="abmsg" role="status" aria-live="polite">{pesan}</div>
        <div className="ab-cnt" id="abcnt">{hitung}</div>
        <ul className="ab-rec" id="abrec">{catatan.map((c, i) => <li key={i} className={c.gagal ? 'bad' : ''}>{c.teks}</li>)}</ul>
      </div>
    </>
  );
}

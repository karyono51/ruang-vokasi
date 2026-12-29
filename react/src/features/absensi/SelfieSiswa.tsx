export type DataSelfieSiswa = {
  judul: string;
  waktu: string;
  ringkas: string;
  jenis: { k: string; label: string; jam: string | null }[];
  tipe: string;
  label: string; // label jenis terpilih
  hadir: boolean; // Masuk/Pulang: selfie wajib
  cat: string;
  foto: string;
  kirim: boolean;
  sudah: boolean;
  gps: string;
  pesan: string;
  ikon: string; // SVG kamera dari ICO
};

export function SelfieSiswa(d: DataSelfieSiswa) {
  const kecil = d.hadir ? '' : ' aks-kecil';
  return (
    <>
      <div className="aks-bar">
        <b>{d.judul}</b>
        <button type="button" className="btn small" data-act="aks-tutup" disabled={d.kirim}>Tutup</button>
      </div>
      <div className="aks-body">
        <div className="card">
          <div className="note">{d.waktu}</div>
          {d.ringkas && <div className="note aks-ringkas">{d.ringkas}</div>}
          <div className="chips" role="group" aria-label="Jenis absen">
            {d.jenis.map((j) => (
              <button key={j.k} type="button" data-act="aks-tipe" data-v={j.k} aria-pressed={d.tipe === j.k}
                aria-label={j.jam === null ? undefined : `${j.label}, sudah tercatat pukul ${j.jam}`}>
                {j.label}{j.jam === null ? '' : ' ✓'}
              </button>
            ))}
          </div>
          {/* Izin/Sakit: Keterangan di atas foto. key per jenis: isi ikut jenisnya, fokus bertahan saat digambar ulang */}
          {!d.hadir && (
            <label className="f" key={'ket-' + d.tipe}>Keterangan (wajib)
              <textarea data-aksf="cat" rows={3} defaultValue={d.cat} placeholder={`Alasan ${d.label.toLowerCase()}, mis. demam atau acara keluarga`} />
            </label>
          )}
          {d.sudah ? <div className="note" key="sudah" role="status">{d.label} sudah tercatat pukul {d.jenis.find((j) => j.k === d.tipe)?.jam}. Tidak perlu foto lagi.</div> : <div className="aks-foto" key="foto">
            {d.foto
              ? <img className={'aks-pv' + kecil} src={d.foto} alt="Selfie absen" />
              : <div className={'aks-pv aks-kosong' + kecil}>{d.hadir ? 'Selfie wajib dari kamera depan' : 'Foto surat atau bukti (opsional)'}</div>}
            <div className="aks-two">
              <button type="button" className="btn primary" data-act="aks-foto" disabled={d.kirim}>
                <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: d.ikon }} /> {d.foto ? 'Ulangi foto' : d.hadir ? 'Ambil selfie' : 'Ambil foto'}
              </button>
              {!d.hadir && <button type="button" className="btn" data-act="aks-galeri" disabled={d.kirim}>Pilih dari galeri</button>}
            </div>
          </div>}
          {/* value dikosongkan saat diklik: berkas yang sama bisa dipilih lagi */}
          <input key={'berkas-' + d.hadir} type="file" accept="image/*" capture={d.hadir ? 'user' : undefined} data-aksfoto="" hidden
            onClick={(e) => { e.currentTarget.value = ''; }} />
          <div className="note" key="gps">
            <span data-aks-gps="">{d.gps}</span> <button type="button" className="link aks-lnk" data-act="aks-gps">Muat ulang lokasi</button>
          </div>
          {d.pesan && <div className="note aks-err" role="alert" key="pesan">{d.pesan}</div>}
          <div className="aks-two" key="aksi">
            <button type="button" className="btn primary" data-act="aks-kirim" disabled={d.kirim || d.sudah}>
              {d.kirim ? 'Mengirim…' : d.sudah ? `${d.label} sudah tercatat` : 'Kirim absen'}
            </button>
            <button type="button" className="btn" data-act="aks-tutup" disabled={d.kirim}>Batal</button>
          </div>
        </div>
      </div>
    </>
  );
}

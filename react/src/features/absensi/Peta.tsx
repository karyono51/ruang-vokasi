export type DataPeta = { radius: number; info: string };

// Layar pilih titik sekolah. Peta Leaflet dan aksinya tetap di js/absen-selfie.js; wadah peta tidak disentuh React.
export function Peta({ radius, info }: DataPeta) {
  return (
    <>
      <div className="aks-peta-bar">
        <form className="aks-peta-cari">
          <input type="search" placeholder="Cari nama sekolah atau alamat" aria-label="Cari lokasi" enterKeyHint="search" />
          <button type="submit" className="btn small">Cari</button>
        </form>
      </div>
      <div className="aks-peta-map" id="aks-peta-map" />
      <div className="aks-peta-ft">
        <div className="note" data-akp="info">{info}</div>
        <label className="f aks-peta-rad">
          Radius zona: <b data-akp="rv">{radius}</b> m
          <input type="range" min={30} max={1000} step={5} defaultValue={radius} data-akp="rad" aria-label="Radius zona (meter)" />
        </label>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn primary" data-akp="ok">Gunakan titik ini</button>
          <button type="button" className="btn" data-akp="gps">Lokasi saya</button>
          <button type="button" className="btn" data-akp="x">Batal</button>
        </div>
      </div>
    </>
  );
}

export function Zoom({ src, nama }: { src: string; nama: string }) {
  return <img src={src} alt={'Selfie ' + nama} />;
}

// Alat tambahan formulir tempat PKL: lokasi dan surat perjanjian (PDF).
export function AlatLokasi({ ket }: { ket: string }) {
  return <div className="pk-lok"><div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
    <button type="button" className="btn small" data-act="pkl-lok-gps">Pakai lokasi saya</button>
    <button type="button" className="btn small" data-act="pkl-lok-peta">Pilih di peta</button>
  </div><div className="note">{ket}</div></div>;
}

export function AlatSurat({ ada, hal, boleh }: { ada: boolean; hal: number; boleh: boolean }) {
  if (!ada && !boleh) return null;
  return <div className="pk-lok">
    <div className="note"><b>Surat perjanjian (PDF)</b><br />{ada ? `Surat perjanjian sudah terlampir${hal ? ` (${hal} halaman)` : ''}.` : 'Belum ada surat. Pilih berkas PDF dari HP (maksimal 4 MB).'}</div>
    {ada && <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
      <button type="button" className="btn small" data-act="pkl-surat-buka">Buka PDF</button>
      {boleh && <button type="button" className="btn small danger" data-act="pkl-surat-hapus">Lepas</button>}
    </div>}
    {boleh && <label className="f">{ada ? 'Ganti berkas' : 'Unggah PDF'}<input key={`${ada}-${hal}`} type="file" accept="application/pdf,.pdf" data-pksurat="" /></label>}
  </div>;
}

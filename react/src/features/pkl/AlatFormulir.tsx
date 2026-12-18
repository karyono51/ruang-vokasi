import KelompokTombol from '../../components/ui/KelompokTombol';
import TombolAksi from '../../components/ui/TombolAksi';

// Alat tambahan formulir tempat PKL: lokasi dan surat perjanjian (PDF).
export function AlatLokasi({ ket }: { ket: string }) {
  return <div className="pk-lok"><KelompokTombol>
    <TombolAksi kecil data-act="pkl-lok-gps">Pakai lokasi saya</TombolAksi>
    <TombolAksi kecil data-act="pkl-lok-peta">Pilih di peta</TombolAksi>
  </KelompokTombol><div className="note">{ket}</div></div>;
}

export function AlatSurat({ ada, hal, boleh }: { ada: boolean; hal: number; boleh: boolean }) {
  if (!ada && !boleh) return null;
  return <div className="pk-lok">
    <div className="note"><b>Surat perjanjian (PDF)</b><br />{ada ? `Surat perjanjian sudah terlampir${hal ? ` (${hal} halaman)` : ''}.` : 'Belum ada surat. Pilih berkas PDF dari HP (maksimal 4 MB).'}</div>
    {ada && <KelompokTombol>
      <TombolAksi kecil data-act="pkl-surat-buka">Buka PDF</TombolAksi>
      {boleh && <TombolAksi kecil nada="bahaya" data-act="pkl-surat-hapus">Lepas</TombolAksi>}
    </KelompokTombol>}
    {boleh && <label className="f">{ada ? 'Ganti berkas' : 'Unggah PDF'}<input key={`${ada}-${hal}`} type="file" accept="application/pdf,.pdf" data-pksurat="" /></label>}
  </div>;
}

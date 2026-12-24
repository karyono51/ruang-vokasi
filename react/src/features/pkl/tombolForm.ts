// Tombol khusus dan susunan isian formulir PKL. Tanpa data global; dipakai lewat penyambung di js/pkl.js.

type PK = { lokMsg?: string; f?: Record<string, unknown> | null };
export type EnvLok = { pk: () => PK; render: () => void; toast: (s: string) => void; galat: (e: unknown) => string };

export function lokIsi(E: EnvLok, lat: unknown, lng: unknown, pesan?: string): void {
  const f = E.pk().f;
  if (f) { f.lat = Number(lat).toFixed(6); f.lng = Number(lng).toFixed(6); }
  E.pk().lokMsg = pesan || ''; E.render();
}

export function lokGps(E: EnvLok): void {
  if (!navigator.geolocation) { E.pk().lokMsg = 'Perangkat tidak mendukung lokasi.'; E.render(); return; }
  E.pk().lokMsg = 'Mengambil lokasi…'; E.render();
  navigator.geolocation.getCurrentPosition(
    p => lokIsi(E, p.coords.latitude, p.coords.longitude, 'Lokasi terisi (akurasi ±' + Math.round(p.coords.accuracy) + ' m). Pastikan Anda sedang berada di tempat PKL.'),
    e => { const m = E.galat(e); E.pk().lokMsg = m; E.toast(m); E.render(); },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
}

export type EnvSurat = {
  pk: () => PK; render: () => void; toast: (s: string) => void; lihat: () => boolean;
  kirim: ((p: Record<string, unknown>) => Promise<{ fileId: string }>) | null;
};

export function suratUnggah(E: EnvSurat, file?: File | null): void {
  const f = E.pk().f;
  if (!file || !f || E.lihat()) return;
  if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') return E.toast('Pilih berkas PDF.');
  if (file.size > 4 * 1024 * 1024) return E.toast('PDF terlalu besar (maksimal 4 MB).');
  const kirim = E.kirim;
  if (!kirim) return E.toast('Unggah memerlukan koneksi ke server.');
  const r = new FileReader();
  r.onload = () => {
    const data = 'data:application/pdf;base64,' + String(r.result).split(',')[1];
    E.toast('Mengunggah surat…');
    kirim({ action: 'upload', kind: 'pks', data, nama: 'PKS_' + (f.nama || 'tempat') }).then(x => {
      if (E.pk().f !== f) return E.toast('Formulir sudah ditutup. Unggah ulang suratnya.');
      f.pksFile = 'drive:' + x.fileId; f.pksHal = ''; E.render(); E.toast('Surat terunggah. Ketuk Simpan.');
    }).catch((e: unknown) => E.toast((e as Error | undefined)?.message || 'Unggah gagal.'));
  };
  r.readAsDataURL(file);
}

/** Urutan isian: blok lokasi sesudah Bujur, blok surat sesudah akhir PKS (formulir Tempat). */
export function susunIsian<F extends { k: string }>(k: string, skema: F[], isian: (fl: F) => unknown, lok: () => unknown, surat: () => unknown): unknown[] {
  const hasil: unknown[] = [];
  skema.forEach(fl => {
    hasil.push(isian(fl));
    if (k === 'tempat' && fl.k === 'lng') hasil.push(lok());
    if (k === 'tempat' && fl.k === 'pksSelesai') hasil.push(surat());
  });
  return hasil;
}

type Tempat = Record<string, unknown> & { nama?: string; err?: string; instruktur?: string };
export type EnvKoord = {
  lihat: () => boolean; toast: (s: string) => void; render: () => void; isian: () => Record<string, string>;
  tempat: () => Tempat | null; hitung: (o: Tempat, v: string) => { tautan?: unknown; galat?: string };
  bukaTautan: (v: string) => Promise<number[]>; ulang: () => unknown; taruh: (o: Tempat) => Promise<unknown>;
};

/** Koordinat cepat dari daftar Tempat PKL: simpan tanpa membuka formulir. */
export function koordSimpan(E: EnvKoord, id: string): unknown {
  if (E.lihat()) { E.toast('Peran ini hanya dapat melihat data.'); return; }
  const o = E.tempat(), v = E.isian()[id] || '';
  if (!o) return;
  const h = E.hitung(o, v);
  if (h.tautan) {
    E.toast('Membaca tautan…');
    return E.bukaTautan(v).then(p => { E.isian()[id] = p.join(', '); return E.ulang(); }, (e: Error) => E.toast(e.message));
  }
  if (h.galat) { E.toast(h.galat); return; }
  delete E.isian()[id];
  return E.taruh(o).then(ok => {
    E.toast('Koordinat ' + (o.nama || 'tempat') + (ok ? ' tersimpan.' : ' baru tersimpan di HP ini, belum terkirim: ' + (o.err || 'gagal')));
    E.render();
  });
}

export type EnvCepat = {
  hitung: () => { galat?: string; baru?: string[] }; guru: () => { nama?: string } | null | undefined | '';
  id: () => string; taruh: (o: Record<string, unknown>) => Promise<unknown>; render: () => void;
  pesan: (n: number, nama: string | undefined, tunda: number) => string;
};

/** Tempatkan banyak siswa sekaligus ke satu tempat. */
export async function cepatSimpan(E: EnvCepat, tp: Tempat | null, guruId: string, mulai: string, selesai: string): Promise<string> {
  const h = E.hitung();
  if (h.galat) return h.galat;
  const baru = h.baru || [], gu = guruId ? E.guru() : null;
  let tunda = 0;
  for (const sid of baru) {
    const ok = await E.taruh({ id: E.id(), sid, tempatId: tp?.id, guruId, guruNama: gu ? gu.nama : '', instruktur: tp?.instruktur || '', mulai, selesai, status: 'aktif' });
    if (!ok) tunda++;
  }
  E.render();
  return E.pesan(baru.length, tp?.nama, tunda);
}

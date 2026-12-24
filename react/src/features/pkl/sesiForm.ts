// Sesi formulir PKL: buka, simpan, draf, dan izin tombol. Tanpa data global; dipakai lewat penyambung di js/pkl.js.

type Data = Record<string, unknown>;
type PK = { fk?: string; msg?: string; lokMsg?: string; drafKotor?: number; drafT?: ReturnType<typeof setTimeout>; simpan?: number; fno?: number; mode?: string; f?: Data | null };
export type Env = {
  pk: () => PK; render: () => void; toast: (s: string) => void; saya: () => string | undefined;
  cari: (k: string, id: string) => Data | null; awal: (k: string) => Data;
  siapkan: () => { galat?: string; info?: unknown; tautan?: string; dk?: string; o?: unknown };
  info: (x: unknown) => unknown; bukaTautan: (t: string) => Promise<number[]>;
  taruh: (k: string, o: unknown) => Promise<unknown>; drafHapus: () => void; kunciDraf: string;
};

export function buka(E: Env, k: string, id?: string): void {
  const PK = E.pk();
  PK.fk = k; PK.msg = ''; PK.lokMsg = ''; PK.drafKotor = 0; PK.simpan = 0; PK.fno = (PK.fno || 0) + 1;
  const rec = id ? E.cari(k === 'jurnalcat' ? 'jurnal' : k, id) : null;
  const f: Data = Object.assign({}, rec || E.awal(k));
  /* 0,0 = belum diisi: kosongkan agar tempelan tidak menyambung ke angka 0 */
  if (k === 'tempat' && Number(f.lat) === 0 && Number(f.lng) === 0) { f.lat = ''; f.lng = ''; }
  PK.f = f; PK.mode = 'form'; E.render();
}

export function simpan(E: Env): unknown {
  const PK = E.pk();
  if (PK.simpan) return; /* penjaga ketukan ganda */
  const h = E.siapkan();
  if (h.galat) { PK.msg = h.galat; return E.render(); }
  if (h.info) return E.info(h.info);
  if (h.tautan) {
    const fm = PK.f; PK.msg = 'Membaca tautan…'; E.render();
    return E.bukaTautan(h.tautan).then(p => {
      if (E.pk().f !== fm || E.pk().mode !== 'form') return;
      if (fm) { fm.lat = p[0]; fm.lng = p[1]; } simpan(E);
    }, (e: Error) => { if (E.pk().f === fm) { E.pk().msg = e.message; E.render(); } });
  }
  PK.simpan = 1; E.render();
  E.taruh(h.dk as string, h.o).then(ok => {
    const P = E.pk(); P.simpan = 0; E.drafHapus(); P.mode = 'list'; P.f = null; P.msg = '';
    if (!ok) E.toast('Tersimpan di perangkat, akan dikirim saat online.');
    E.render();
  }, () => { const P = E.pk(); P.simpan = 0; P.msg = 'Gagal menyimpan. Coba lagi.'; E.render(); });
}

export function drafSimpan(E: Env): void {
  const PK = E.pk(), uid = E.saya();
  clearTimeout(PK.drafT);
  if (!uid || PK.mode !== 'form' || !PK.f || !PK.fk || !PK.drafKotor) return;
  const o = { uid, k: PK.fk, id: PK.f.id || '', f: PK.f, ts: Date.now() };
  try { localStorage.setItem(E.kunciDraf, JSON.stringify(o)); }
  catch {
    try { const g = Object.assign({}, PK.f); delete g.foto; o.f = g; localStorage.setItem(E.kunciDraf, JSON.stringify(o)); } catch { /* penuh: draf dilewati */ }
  }
}

/** Pesan penolakan tombol formulir; '' = boleh. */
export function tolak(aksi: string, k: string, p: { lihat: boolean; bolehTempatkan: () => boolean; admin: boolean }): string {
  if (p.lihat && ['pkl-new', 'pkl-edit', 'pkl-del', 'pkl-save', 'pkl-absen'].includes(aksi)) return 'Peran ini hanya dapat melihat data.';
  if (k === 'tugas' && ['pkl-new', 'pkl-edit', 'pkl-del'].includes(aksi) && !p.bolehTempatkan()) return 'Penempatan hanya diatur Admin atau Wakasek Hubin.';
  if (k === 'absen' && aksi === 'pkl-del' && !p.admin) return 'Hanya admin yang boleh menghapus absen.';
  return '';
}

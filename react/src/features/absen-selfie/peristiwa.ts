// Ketukan, isian, dan tombol Escape di layar absen selfie (tahap H1). Dipakai lewat PklInti.selfiePeristiwa.
export type AlatPeristiwa = {
  masuk(): boolean;
  staf(): boolean;
  st: { mode?: string; f?: { cat?: string } | null; ov?: unknown; lokMsg?: string };
  siswa(a: string, v: string): boolean;
  guru(a: string, v: string, tombol: HTMLElement): boolean;
  tindakan: Record<string, (v: string) => void>;
  muatUlang(): void;
  foto(input: HTMLInputElement): void;
  ubah(k: string, v: string): void;
  mingguArsip(tgl: string): void;
  tempel(teks: string): [number, number] | null;
  isiTitik(lat: number, lng: number, pesan: string): void;
  tertutupi(): boolean;
  tutup(): void;
};

export function klik(a: string, v: string, tombol: HTMLElement, d: AlatPeristiwa): void {
  if (a === 'abulang') return d.muatUlang(); // "Coba lagi" setelah modul React gagal dimuat
  if (!a.startsWith('aks-')) return;
  if (a === 'aks-staf') return d.tindakan[a]?.(v);
  if (d.siswa(a, v) || !d.staf()) return;
  if (Object.prototype.hasOwnProperty.call(d.tindakan, a)) return d.tindakan[a]!(v);
  d.guru(a, v, tombol);
}

export function isian(k: string, v: string, d: AlatPeristiwa): void {
  if (k === 'cat' && d.st.mode === 'siswa' && d.st.f) d.st.f.cat = v;
  if (k === 'lat' && d.st.mode === 'staf' && d.staf()) {
    const t = d.tempel(v);
    if (t) d.isiTitik(t[0], t[1], 'Koordinat dari Google Maps dipecah ke Lintang dan Bujur.');
  }
}

export function pasang(doc: Document, d: AlatPeristiwa): void {
  doc.addEventListener('click', e => {
    const b = (e.target as Element).closest?.<HTMLElement>('[data-act]');
    if (b && d.masuk()) klik(b.dataset.act!, b.dataset.v ?? '', b, d);
  });
  doc.addEventListener('change', e => {
    const t = e.target as HTMLInputElement;
    if (!t?.matches) return;
    if (t.matches('[data-aksfoto]')) return d.foto(t);
    const k = t.getAttribute('data-aksf');
    if (k) d.ubah(k, t.value);
    if (t.getAttribute('data-aksarm') && t.value && d.st.mode === 'staf') d.mingguArsip(t.value);
  });
  doc.addEventListener('input', e => {
    const t = e.target as HTMLInputElement;
    const k = t?.getAttribute?.('data-aksf');
    if (k) isian(k, t.value, d);
  });
  doc.addEventListener('keydown', e => {
    if ((e as KeyboardEvent).key === 'Escape' && d.st.mode === 'siswa' && d.st.ov && !d.tertutupi()) d.tutup();
  });
}

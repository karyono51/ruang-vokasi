/** Kolom foto PKL: sumber foto (lokal atau Drive), antrean unduh, pembesaran, dan penerimaan foto. Sama dengan pkl.js versi lama. */
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export const fotoOk = (s: unknown): boolean => typeof s === 'string' && /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s);
export type Antre = { cache: D; loading: D; failed: D; q: [string, string, string][]; run: number; tm: unknown };
export type AlatFoto = { antre: Antre; bisaUnduh(): boolean; ambil(docId: string, fileId: string, tanggal: string): Promise<D>; segarkan(): void };

export function sumber(A: AlatFoto, a: D | null | undefined): string {
  const f = (a && a.foto) || '', P = A.antre;
  if (typeof f !== 'string') return '';
  if (f.indexOf('drive:') !== 0) return fotoOk(f) ? f : '';
  const id = f.slice(6);
  if (P.cache[id]) return fotoOk(P.cache[id]) ? P.cache[id] : '';
  if (A.bisaUnduh() && !P.loading[id] && !(P.failed[id] && Date.now() - P.failed[id] < 30000)) {
    P.loading[id] = 1; P.q.push([(a as D).id, id, (a as D).tanggal]); pompa(A);
  }
  return '';
}
/** Paling banyak tiga unduhan sekaligus; layar digambar ulang sekali setelah ada yang selesai. */
export function pompa(A: AlatFoto) {
  const P = A.antre;
  while (P.run < 3 && P.q.length) {
    const [docId, id, tgl] = P.q.shift() as [string, string, string]; P.run++;
    A.ambil(docId, id, tgl).then((r) => { P.cache[id] = r.data; }).catch(() => { P.failed[id] = Date.now(); })
      .then(() => {
        P.run--; delete P.loading[id]; pompa(A);
        if (!P.tm) P.tm = setTimeout(() => { P.tm = 0; A.segarkan(); }, 200);
      });
  }
}
export function perbesar(a: D | null | undefined, src: string, A: { toast(m: string): void; esc(v: string): string }) {
  if (!src) return A.toast('Foto sedang dimuat. Coba lagi sebentar.');
  const ov = document.createElement('div'); ov.className = 'pk-zoom'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Selfie absen');
  ov.innerHTML = '<img src="' + src + '" alt="Selfie ' + A.esc((a as D).nama || '') + '">';
  ov.addEventListener('click', () => { ov.remove(); }); document.body.appendChild(ov);
}
export type AlatTerima = { pk(): D; render(): void; kecilkan(file: unknown, cb: (u: string) => void): void; hariIni(): string };
export function terima(A: AlatTerima, file: { lastModified?: number } | null | undefined, inp: { value: string } | null) {
  const PK = A.pk();
  if (!file || !PK.f) return;
  const hdr = PK.f.tipe === 'masuk' || PK.f.tipe === 'pulang';
  if (hdr && Math.abs(Date.now() - (file.lastModified || 0)) > 600000) {
    PK.f.foto = ''; PK.msg = 'Foto lama tidak bisa dipakai. Ambil selfie langsung dari kamera.'; if (inp) inp.value = ''; A.render(); return;
  }
  A.kecilkan(file, (u) => {
    const P = A.pk();
    if (!u) { P.msg = 'Foto gagal diproses. Coba lagi.'; A.render(); return; }
    P.f.foto = u; P.f.fotoTgl = A.hariIni(); P.f.fotoLangsung = hdr; P.msg = ''; A.render();
  });
}

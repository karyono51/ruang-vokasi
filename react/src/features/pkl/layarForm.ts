/** Judul dan catatan di atas formulir PKL. */
type Isi = { id?: string; uraian?: unknown; tanggal?: unknown; unit?: unknown; kendala?: unknown };

export function kepalaFormulir(k: string, f: Isi, judul: Record<string, string>, tanpaBimbingan: () => boolean, esc: (s: unknown) => string): string {
  let h = '<div class="card"><b>' + esc(judul[k] || k) + (f.id ? ' · ubah' : ' · baru') + '</b>';
  if ((k === 'nilai' || k === 'kunjungan') && !f.id && tanpaBimbingan())
    h += '<div class="note">Anda belum membimbing siswa, jadi belum ada pilihan. Minta Admin atau Wakasek Hubin menetapkan siswa bimbingan Anda.</div>';
  if (k === 'jurnalcat' && f.uraian)
    h += '<div class="note">' + esc(f.tanggal) + ' · ' + esc(f.unit || '') + ' · ' + esc(f.uraian) + (f.kendala ? '<br><b>Kendala/pertanyaan siswa:</b> ' + esc(f.kendala) : '') + '</div>';
  if (k === 'info')
    h += '<div class="note">Pesan tampil di Beranda PKL siswa penerima. Jangan menulis data pribadi atau hal rahasia: pesan ini bukan percakapan tertutup.</div>';
  return h;
}

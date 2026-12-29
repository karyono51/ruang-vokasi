// Simpan pengaturan dan buat link report di layar guru absen selfie (tahap A). Dipakai lewat PklInti.guruSimpan.
import { susunSetelan, susunTautan, type FormSetelan } from './simpan';

type Setelan = { id?: string; rb?: string; rn?: string; nama?: string; ids?: string[]; aktif?: boolean; sekolah?: string; jamMasuk?: string };
type Layar = { msg: string; lokMsg: string; dirty: number; form: unknown; durasi: number };

export async function simpan(aktif: boolean, st: Layar, d: {
  rb: string; namaRombel: string | undefined; lama: Setelan | null | undefined; form: FormSetelan;
  idBaru(): string; anggota(): string[]; kirim(o: Setelan): Promise<unknown>; toast(t: string): void; gambar(): void;
}) {
  if (d.namaRombel === undefined) return;
  const h = susunSetelan(d.form);
  if ('pesan' in h) { st.msg = h.pesan as string; d.gambar(); return; }
  const o: Setelan = d.lama || { id: d.idBaru(), rb: d.rb };
  Object.assign(o, { rn: d.namaRombel, nama: d.namaRombel, ids: d.anggota(), aktif }, h.isi);
  st.msg = '';
  const ok = await d.kirim(o);
  d.toast(ok ? (aktif ? 'Pengaturan tersimpan.' : 'Absen selfie dinonaktifkan.') : 'Tersimpan di perangkat, akan dikirim saat online.');
  st.form = null; st.dirty = 0; st.lokMsg = '';
  d.gambar();
}

export async function buatLink(sid: string, st: Layar, d: {
  online: boolean; rb: string; setelan: Setelan | null | undefined; token(): string; kini: number; oleh: string; tanggal: string;
  anggota(ids: string[]): string[]; nama(id: string): string; kirim(id: string, isi: object): Promise<unknown>;
  muatUlang(): Promise<unknown>; toast(t: string): void; gambar(): void;
}) {
  if (!d.online) { d.toast('Link report butuh koneksi Appwrite.'); return; }
  const s = d.setelan;
  if (!s || (sid && !(s.ids || []).includes(sid))) return;
  const isi = susunTautan({ rb: d.rb, rn: s.rn, sekolah: s.sekolah, jamMasuk: s.jamMasuk, sid, ids: sid ? [sid] : d.anggota(s.ids || []), nama: d.nama, kini: d.kini, durasiHari: st.durasi, oleh: d.oleh, tanggal: d.tanggal });
  try {
    await d.kirim(d.token(), isi);
    st.msg = '';
    await d.muatUlang();
    d.toast(sid ? 'Link dibuat. Ketuk Salin atau WA di baris siswa.' : 'Link dibuat. Ketuk Salin atau WhatsApp.');
  } catch (e) {
    st.msg = 'Link gagal dibuat: ' + ((e as Error)?.message || e);
    d.gambar();
  }
}

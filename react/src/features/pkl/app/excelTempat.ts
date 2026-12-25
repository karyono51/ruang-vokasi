import { pkToday, pkList, pkPut, pkPksStatus, pkKunjunganAkhir, PK_HARI, pkTerisi } from './dataOrang';
/* Ekspor, template, dan impor Excel Tempat PKL. Guru/Admin: impor, template, ekspor. Kepala Sekolah: hanya ekspor.
   Impor: kunci Nama dunia kerja + Kota; sel kosong tidak menghapus; pratinjau dulu; simpan lewat pkPut (antrean offline ikut berlaku).
   Aturan kolom, penguraian, dan isi ekspor ada di ../tempatXls.ts. */
export const PKX = { busy: false };
export const PKX_MAKS = PklInti.xls.BATAS_BARIS;
export const PKX_TEKS = PklInti.xls.BATAS_TEKS;
export const PKX_KOL = PklInti.xls.KOL;
export const PKX_INFO = PklInti.xls.INFO;
export const pkxHdr = PklInti.xls.hdr;
export const pkxNorm = PklInti.xls.norm;
export const pkxKosong = PklInti.xls.kosong;
export const pkxTeks = PklInti.xls.teks;
export const pkxAngka = PklInti.xls.angka;
export function pkxSeri() { return ((window as Dok).XLSX && XLSX.SSF && XLSX.SSF.parse_date_code ? (n: number) => XLSX.SSF.parse_date_code(n) : null); }
export function pkxTgl(v: unknown) { return PklInti.xls.tgl(v as Dok, pkxSeri() as Dok); }
export function pkxParse(raw: Dok, ada: Dok) { return PklInti.xls.urai(raw, ada, PK_HARI, pkxSeri() as Dok); }
export function pkxRakit(it: Dok) { return PklInti.xls.rakit(it, uid, (typeof S !== 'undefined' && S.user && S.user.id) || ''); }
export function pkxRingkas(h: Dok) { return PklInti.xls.ringkas(h); }
export function pkxGalat(h: Dok) { return PklInti.xls.galat(h); }
export async function pkxTerapkan(items: Dok[]) {
  let baru = 0, ubah = 0, tunda = 0;
  for (let i = 0; i < items.length; i += 5) {
    await Promise.all(items.slice(i, i + 5).map((it) => pkPut('tempat', pkxRakit(it)).then((ok) => ok, () => false)
      .then((ok) => { if (it.baru) baru++; else ubah++; if (!ok) tunda++; })));
  }
  return { baru, ubah, tunda };
}
function pkxLihat() { return typeof isLihat === 'function' && isLihat(); }
export async function pkxImpor(file: File | undefined) {
  if (!file) return;
  if (pkxLihat() || !isStaff()) { toast('Hanya Guru atau Admin yang dapat mengimpor data PKL.'); return; }
  if (PKX.busy) return;
  if (!needX()) return;
  if (PK.loading || !PK.loaded) { toast('Data PKL masih dimuat. Coba lagi sebentar.'); return; }
  PKX.busy = true;
  try {
    const raw = await PklInti.imporBerkas.bacaLembar(XLSX, file, (n: string) => /^tempat\s*pkl$/i.test(n));
    if (!raw) { toast('Berkas tidak berisi lembar data.'); return; }
    await PklInti.imporBerkas.imporTempat(raw, { maks: PKX_MAKS, kolom: PklInti.xls.kolom, urai: (r: Dok) => pkxParse(r, pkList('tempat')), ringkas: pkxRingkas, galat: pkxGalat,
      info: typeof uiInfo === 'function' ? uiInfo : null, tanya: typeof uiConfirm === 'function' ? uiConfirm : null, toast, terapkan: pkxTerapkan, gambar: () => render() } as Dok);
  } catch (e) {
    toast('Gagal membaca berkas: ' + String((e as Dok)?.message || e).slice(0, 100));
  } finally { PKX.busy = false; }
}

export function pkxJudul() { return PklInti.xls.judul(); }
export function pkxBaris(t: Dok) { return PklInti.xls.baris(t, PK_HARI); }
export function pkxPetunjuk() { return PklInti.xls.petunjuk(); }
export function pkxLebar(extra: boolean) { return PklInti.xls.lebar(extra); }
export function pkxTulis(wb: { data: unknown[][]; lebar: unknown }, nama: string) {
  const ws = XLSX.utils.aoa_to_sheet(wb.data); ws['!cols'] = wb.lebar;
  const ps = XLSX.utils.aoa_to_sheet(pkxPetunjuk()); ps['!cols'] = [{ wch: 30 }, { wch: 110 }];
  const bk = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(bk, ws, 'Tempat PKL'); XLSX.utils.book_append_sheet(bk, ps, 'Petunjuk');
  XLSX.writeFile(bk, nama);
}
export function pkxEkspor() {
  if (!needX()) return;
  const E = PklInti.susunEkspor(pkList('tempat'), pkxJudul().concat(PKX_INFO), (t: Dok) => {
    const k = pkKunjunganAkhir(t.id);
    return pkxBaris(t).concat([pkTerisi(t.id, ''), pkPksStatus(t)[1], k ? k.tanggal : ''] as Dok);
  }, typeof schKode === 'function' && schKode(), pkToday());
  if (!E) { toast('Belum ada tempat PKL untuk diekspor. Pakai Template untuk mengisi data awal.'); return; }
  pkxTulis({ data: E.data, lebar: pkxLebar(true) }, E.nama);
}
export function pkxTemplate() {
  if (!needX()) return;
  pkxTulis({ data: [pkxJudul(), PklInti.xls.contoh()], lebar: pkxLebar(false) }, 'Template_Impor_Tempat_PKL.xlsx');
}

export function pkxTombol() { return PklInti.tombol.tempat(pkxLihat()); }
export function pasangExcelTempat() {
  document.addEventListener('click', (e) => {
    const t = e.target as Dok, b = t.closest && t.closest('[data-act^="pkl-"]');
    if (!b || !S.user) return;
    const a = b.dataset.act;
    if (a === 'pkl-xls-tempat') pkxEkspor();
    else if (a === 'pkl-tpl-tempat') { if (pkxLihat()) { toast('Peran ini hanya dapat melihat data.'); return; } pkxTemplate(); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target as Dok;
    if (!t || !t.dataset || t.dataset.pkximp === undefined || !S.user) return;
    const f = t.files && t.files[0]; t.value = ''; pkxImpor(f);
  });
}

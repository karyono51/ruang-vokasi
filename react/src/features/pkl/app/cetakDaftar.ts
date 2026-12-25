import { pkPdfSiap, PK_TH, pkAscii, pkKop, pkTtd, pkPdfFoot, pkPdfJurnalHal } from './cetakPkl';
import { pkToday, pkUser } from './dataOrang';
/* Cetak PDF daftar PKL per tab. Isi tabel dari pkoTabel, jadi yang tercetak = yang tampil sesuai saringan. Logika di ../pdf.ts. */
export function pkpCetak(tab: string) {
  PklInti.cetakPdf({ staf: () => typeof isStaff !== 'function' || isStaff(), siap: () => pkPdfSiap(), toast: (s: string) => toast(s),
    tabel: (t: string) => pkoTabel(t), doc: (o: Dok) => new (window as Dok).jspdf.jsPDF(o), kop: (d: Dok, j: string) => pkKop(d, j), ascii: (s: unknown) => pkAscii(s),
    gayaKepala: () => PK_TH, ttd: (d: Dok, y: number, a: Dok, b: Dok) => pkTtd(d, y, a, b), kaki: (d: Dok) => pkPdfFoot(d), jurnal: () => pkoList('jurnal'),
    pengguna: (s: string) => pkUser(s), saringTeks: (t: string) => pkoSaringTeks(t), halaman: (d: Dok, s: string) => pkPdfJurnalHal(d, s), kode: () => pkoKode(), hariIni: () => pkToday() }, tab);
}

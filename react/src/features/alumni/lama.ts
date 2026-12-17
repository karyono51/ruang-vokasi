/* eslint-disable @typescript-eslint/no-explicit-any */
import kodeLama from '../../../../js/alumni.js?raw';

// Menjalankan js/alumni.js yang lama dan membandingkan hasilnya dengan padanan TypeScript (perbandingan regresi).
const esc = (s: unknown) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
export function lama(): any {
  const ctx: any = {
    console, Math, JSON, Object, Array, Number, String, Date, Promise, parseInt, setTimeout: () => 0, navigator: { onLine: true },
    localStorage: { getItem: () => null, setItem: () => undefined }, document: { addEventListener() {}, getElementById: () => null, querySelector: () => null },
    window: {}, ICO: { chev: '' }, NAVTABS: [], NAVPERM: {}, V: { mode: 'list' }, svg: () => '',
    S: { tab: 'alumni', user: { id: 'u1', nama: 'Guru', sekolah: 'MEDINA' } }, CFG: { DB: 'tbsm' }, Appwrite: { ID: { unique: () => 'x' } },
    can: () => true, isLihat: () => false, schKode: () => 'MEDINA', schLintas: () => false, esc, toast() {}, uid: () => 'u', render() {},
    viewKatalog: () => '', uiConfirm: async () => true, Cloud: { on: false },
  };
  // Kode lama berjalan dengan `ctx` sebagai lingkup global tiruan (tanpa pustaka node).
  new Function('ctx', 'with(ctx){' + kodeLama +
    '\n;ctx.A={ALM,alTurunStatus,alFilter,alTahun,alPct,alHp,alNisn,alSudah,alDariDoc,alKeDoc,alDaftarHtml,viewAlumniDasbor,alKolom,AL_STATUS,AL_DUDI,AL_ASPEK,AL_Q,AL_PIL,AL_AMBANG_DROPDOWN,alProdiItem,viewAlumniForm,alField,AL_LANGKAH};}')(ctx);
  return ctx.A;
}

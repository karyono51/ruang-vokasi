/* eslint-disable @typescript-eslint/no-explicit-any */
import kodeData from '../../../../js/akademik-data.js?raw';
import kodeLama from '../../../../js/akademik.js?raw';

// Menjalankan js/akademik-data.js dan js/akademik.js yang lama dan membandingkan hasilnya dengan padanan TypeScript (perbandingan regresi).
// Penyaring akun (schAkunOk) ditiru: dokumen sekolah DF dianggap bukan milik sekolah yang sedang dibuka.
export const okTiruan = (o: { sekolah?: unknown }): boolean => o.sekolah !== 'DF';
const esc = (s: unknown) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
export function lama(ganti: Record<string, unknown> = {}): any {
  const ctx: any = {
    console, Math, JSON, Object, Array, Number, String, Date, Promise, parseInt, isNaN, setTimeout: () => 0, navigator: { onLine: true },
    localStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
    document: { addEventListener() {}, getElementById: () => null, querySelector: () => null },
    ICO: {}, NAVTABS: [], V: { mode: 'list' }, svg: () => '', S: { tab: '', user: { id: 'u1' }, users: [] }, CFG: { DB: 'tbsm' },
    SCH_LIST: { DF: { pendek: 'Darul Fatwa' }, MEDINA: { pendek: 'Medina' } }, Appwrite: { Query: {} },
    can: () => true, actRole: () => 'admin', isStaff: () => true, hasRole: () => false, esc, toast() {}, render() {}, viewKatalog: () => '',
    schAkunOk: okTiruan, schKode: () => 'MEDINA', Cloud: { on: false },
  };
  Object.assign(ctx, ganti);
  ctx.window = { addEventListener() {} };
  // Kode lama berjalan dengan `ctx` sebagai lingkup global tiruan (tanpa pustaka node).
  new Function('ctx', 'with(ctx){' + kodeData + '\n' + kodeLama +
    '\n;ctx.A={akJp,akTugasGuruAktif,akGuruCards,akRombelCards,akGuruList,akAkunGuru,akKelasTampil,akSiswaRombel,akNamaUser,AKD,AKX,AKTK,AK_URUT,AK_GRUP,AK_FULL_MS,AKD_PRODUKTIF_ID,akRetry,akParse,akPack,akIncIso,akIncMax,akAktif,akTahunAktif,akTahunNama,akById,akGrupTampil,akGrupKey,akBukanMapel,akProduktif,akMapelAll,akKelasAll,akTugasGuru,akTugasMapel,akTugasKelas,akBerlaku,akTugasGuruAktif,akTugasMapelAktif,akJp,akAnggotaPeta,akLeaf,akKataCocok,akNorm,akFormHtml,akTugasHtml,akGuruListAll,akPetaSek,akFieldSet,akIsiForm};}')(ctx);
  return ctx.A;
}

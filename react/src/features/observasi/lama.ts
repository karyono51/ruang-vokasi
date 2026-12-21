/* eslint-disable @typescript-eslint/no-explicit-any */
import obsJs from '../../../../js/observasi.js?raw';
import v2Js from '../../../../js/observasi-v2.js?raw';
import ukkJs from '../../../../js/observasi-ukk.js?raw';

// Menjalankan js/observasi.js, observasi-v2.js, dan observasi-ukk.js yang lama untuk perbandingan regresi.
const esc = (s: unknown) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const NAMA = ['obsHitung', 'obsKat', 'obsKatCls', 'obsPay', 'obsVisible', 'obsReactData', 'obsTgl', 'obsDef', 'obsListView', 'ob2Hitung', 'obuKat', 'obuRange', 'obuValid', 'obuKriOk', 'obuKriSet', 'obuHitung', 'obuAwal', 'obuKey', 'obuLb', 'obuRekapData', 'obuNisUrut', 'obuListView', 'obuReactData', 'obuFormView', 'obuFormData', 'obuBaru', 'obuIsiAwal', 'OB', 'OBU', 'OU'];

export function lama(dunia: Record<string, unknown> = {}): any {
  const el = () => ({ style: {}, textContent: '', appendChild() {} });
  const ctx: any = {
    console, S: { tab: 'observasi', user: { id: 'u1', nama: 'Penguji' }, users: [], observasi: [], kkm: 75 },
    KELAS: { X: 1, XI: 1, XII: 1 }, ICO: {}, Cloud: { on: false }, navigator: { onLine: true }, LKPD_MODULES: [],
    document: { addEventListener() {}, getElementById: () => null, querySelector: () => null, createElement: el, head: el(), body: el() },
    window: { addEventListener() {} }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    setTimeout: () => 0, clearTimeout: () => 0, esc, render() {}, viewKatalog: () => '', toast() {}, NAVTABS: [], svg: () => '', isStaff: () => true, can: () => true, schNama: () => 'SMK', schObsList: (l: unknown[]) => l,
    akunTampilNama: () => true, akunTampil: () => true, akunContoh: () => false, akunContohByNama: () => false, hasRole: () => true, schAkunOk: () => true,
    ...dunia,
  };
  const isi = [obsJs, v2Js, ukkJs].join('\n;\n') + '\nreturn {' + NAMA.join(',') + ',setKriteria:function(b){obuKriSet(b)},setBoleh:function(f){obsBoleh=f}};';
  return new Function(...Object.keys(ctx), isi)(...Object.values(ctx));
}

/** Pembangkit acak berbenih tetap. */
export function acak(benih: number) {
  let s = benih >>> 0;
  const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  return { r, n: (m: number) => Math.floor(r() * m), pilih: <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length)], ya: (p = 0.5) => r() < p };
}

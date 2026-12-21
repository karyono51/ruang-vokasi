/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import v2Js from '../../../../js/lkpd-v2.js?raw';
import { keteranganPemeriksaan, Pemeriksaan, STATUS_PEMERIKSAAN, type DataPemeriksaan } from './Pemeriksaan';

// Menjalankan lk2CekHtml, lk2CekBadan, dan lk2CekData yang lama (js/lkpd-v2.js) untuk perbandingan regresi.
const esc = (s: unknown) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const potongan = v2Js.slice(v2Js.indexOf('function lk2CekBadan'), v2Js.indexOf('function lk2AnaHtml'));
function lama(LK2: any, auto: (i: number) => unknown, kamera?: (i: number) => string): any {
  const dunia: any = { lkEsc: esc, lk2Txt: (x: unknown) => String(x == null ? '' : x).trim(), lk2Auto: (_m: unknown, i: number) => auto(i), LK2, ldRowCam: kamera };
  return new Function(...Object.keys(dunia), potongan + '\nreturn {lk2CekHtml:lk2CekHtml,lk2CekBadan:lk2CekBadan};')(...Object.values(dunia));
}
function acak(benih: number) {
  let s = benih >>> 0;
  const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  return { n: (m: number) => Math.floor(r() * m), pilih: <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length)], ya: (p = 0.5) => r() < p };
}
/** Urutan dan huruf nama atribut serta atribut boolean tidak bermakna; selebihnya harus sama. */
const rapikan = (h: string) =>
  h.replace(/<([a-z0-9]+)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*\/?>/gi, (_, tag: string, attr: string) => {
    const a = [...attr.matchAll(/([^\s=>/]+)(?:="([^"]*)")?/g)].map((m) => m[1].toLowerCase() + '="' + (m[2] ?? '') + '"');
    return '<' + tag + ' ' + a.sort().join(' ') + '>';
  }).replace(/&#x27;|&#39;/g, "'");
const TEKS = ['', 'Baik', '12,5', 'Bu <b>Ani</b>', "O'Neil & \"Co\"", '<img src=x onerror=alert(1)>', '  ', 'a\nb'];
const KAMERA = ['<div class="ld-cam"><button type="button" class="btn small ld-ib" data-act="ld-cam" data-v="0">K</button></div>', '<div class="ld-cam"><img class="ld-thumb" src="data:image/jpeg;base64,AAA" alt="x"><span class="pill ok">Foto wajib</span></div>'];

function keadaan(benih: number) {
  const a = acak(benih);
  const n = 1 + a.n(4), i = a.n(n);
  const m = { checks: Array.from({ length: n }, (_, k) => [a.pilih(['Gigi', 'Rasio <i>1</i>', 'Aki']) + k, a.pilih(['Ukur 12 V', 'Lihat "retak"', '']), a.ya() ? a.pilih(['≥ 12,4 V', '0,02 mm']) : '']), fotoWajib: a.ya() ? [a.n(n)] : a.pilih([undefined, []]), v2: { cekAuto: a.ya() ? { [i]: { t: a.pilih(['Pengukuran 1', 'Tabel <x>']) } } : undefined } };
  const d: Record<string, unknown> = {};
  for (const k of ['actual', 'standard', 'note']) if (a.ya(0.5)) d[k + i] = a.pilih(TEKS);
  if (a.ya(0.6)) d['status' + i] = a.pilih([...STATUS_PEMERIKSAAN, '', undefined]);
  const au = m.v2.cekAuto && a.ya(0.8) ? a.pilih(['12,4', '0', '', '3.5']) : null;
  const LK2: any = { tandai: a.ya(0.4), open: a.ya(0.5) ? { ['ck-' + i]: a.ya() } : undefined, cetak: false };
  const pil = a.pilih(KAMERA), kam = a.ya(0.6) ? () => pil : undefined;
  return { m, d, i, au, LK2, kam, no: a.pilih([0, 0, 1, 2, 3]) };
}

describe('kartu Pemeriksaan Lembar Kerja (React) sama dengan lk2CekHtml lama', () => {
  it('1.500 keadaan acak: markup sama, selain wadah pembungkus', () => {
    let otomatis = 0, perlu = 0, buka = 0, foto = 0, kamera = 0, bernomor = 0, status = 0;
    for (let k = 1; k <= 1500; k++) {
      const { m, d, i, au, LK2, kam, no } = keadaan(k * 104729);
      const L = lama(LK2, () => au, kam);
      const h: string = L.lk2CekHtml(m, i, d, {}, no);
      const dt: DataPemeriksaan = LK2.rx[i];
      expect(h.startsWith('<div class="lk2-rx" data-lk2rx="' + i + '">') && h.endsWith('</div>')).toBe(true);
      const lamaHtml = h.slice(('<div class="lk2-rx" data-lk2rx="' + i + '">').length, -'</div>'.length);
      let baru = renderToStaticMarkup(<Pemeriksaan {...dt} />);
      if (dt.kamera) baru = baru.replace('<div class="lk2-rxcam">' + dt.kamera + '</div>', dt.kamera);
      expect(baru.includes('lk2-rxcam')).toBe(false);
      expect(rapikan(baru)).toBe(rapikan(lamaHtml));
      if (dt.otomatis !== null) otomatis++;
      if (dt.perlu) perlu++;
      if (dt.buka) buka++;
      if (dt.fotoWajib) foto++;
      if (dt.kamera) kamera++;
      if (no) bernomor++;
      if (dt.status && dt.status !== 'Belum diperiksa') status++;
    }
    for (const n of [otomatis, perlu, buka, foto, kamera, bernomor, status]) expect(n).toBeGreaterThan(100);
  }, 60000);

  it('mode cetak tidak memakai wadah React dan tetap memakai nama butir', () => {
    const { m, d, i, au } = keadaan(7);
    const LK2: any = { tandai: false, cetak: true };
    const h: string = lama(LK2, () => au).lk2CekHtml(m, i, d, {}, 0);
    expect(h.startsWith('<details class="lk2-ck2"')).toBe(true);
    expect(h).not.toContain('lk2-rx');
    expect(LK2.rx).toBeUndefined();
  });

  it('keterangan lipatan mengikuti status: kosong atau Belum diperiksa = Belum diisi, selain itu Sudah diisi', () => {
    expect(keteranganPemeriksaan('')).toEqual({ kelas: 'wait', teks: 'Belum diisi' });
    expect(keteranganPemeriksaan('Belum diperiksa')).toEqual({ kelas: 'wait', teks: 'Belum diisi' });
    for (const s of ['Baik', 'Perlu tindakan', 'Tidak aman']) expect(keteranganPemeriksaan(s)).toEqual({ kelas: 'ok', teks: 'Sudah diisi' });
  });

  it('teks dari data di-escape, tidak jadi markup', () => {
    const h = renderToStaticMarkup(<Pemeriksaan i={0} kunci="ck-0" judul="Pemeriksaan" nama={'<img src=x onerror=alert(1)>'} petunjuk="" acuan="" fotoWajib={false} kamera="" otomatis={null} tabel="" hasil="" standar="" status="" catatan={'</textarea><script>x</script>'} perlu={false} buka={false} />);
    expect(h).not.toContain('<img');
    expect(h).not.toContain('<script>');
    expect(h).toContain('&lt;img src=x onerror=alert(1)&gt;');
  });

  it('catatan memakai kolom beberapa baris (textarea) dengan nama isian note<i>', () => {
    const h = renderToStaticMarkup(<Pemeriksaan i={3} kunci="ck-3" judul="Pemeriksaan" nama="A" petunjuk="B" acuan="" fotoWajib={false} kamera="" otomatis={null} tabel="" hasil="" standar="" status="Baik" catatan="isi" perlu={false} buka />);
    expect(h).toContain('<textarea rows="2" data-lk-field="note3">isi</textarea>');
    expect(h).toContain('<details class="lk2-ck2" data-lk2d="ck-3" open="">');
  });
});

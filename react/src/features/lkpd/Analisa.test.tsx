/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import v2Js from '../../../../js/lkpd-v2.js?raw';
import { Analisa, keteranganAnalisa, Langkah, type DataAnalisa, type DataLangkah } from './Analisa';

// Menjalankan lk2AnaHtml dan lk2StepWadah yang lama (js/lkpd-v2.js) untuk perbandingan regresi.
const esc = (s: unknown) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const potAna = v2Js.slice(v2Js.indexOf('function lk2AnaHtml'), v2Js.indexOf('/* Ringkasan baris ikut berubah'));
const potLang = v2Js.slice(v2Js.indexOf('/* Baris langkah boleh digambar ulang React'), v2Js.indexOf('function lk2TabelHtml'));
function lama(LK2: any): any {
  const dunia: any = { lkEsc: esc, lk2Txt: (x: unknown) => String(x == null ? '' : x).trim(), LK2 };
  return new Function(...Object.keys(dunia), potAna + '\n' + potLang + '\nreturn {lk2AnaHtml:lk2AnaHtml,lk2StepWadah:lk2StepWadah,lk2StepHtml:lk2StepHtml};')(...Object.values(dunia));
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
const TEKS = ['', 'Aus', 'Gigi <b>aus</b>', "O'Neil & \"Co\"", '<img src=x onerror=alert(1)>', '   ', 'a\nb', 'tebal  dua  spasi', '0'];
const SOAL = ['Mengapa gigi aus?', 'Bandingkan <i>dua</i> hasil', "Apa yang 'terjadi' & kenapa?", 'Jelaskan "kesimpulan"'];

describe('kartu Analisa Lembar Kerja (React) sama dengan lk2AnaHtml lama', () => {
  it('1.500 keadaan acak: markup sama, selain wadah pembungkus', () => {
    let terisi = 0, kosong = 0, buka = 0, bernomor = 0, spasi = 0;
    for (let k = 1; k <= 1500; k++) {
      const a = acak(k * 104729);
      const n = 1 + a.n(4), j = a.n(n);
      const m = { v2: { analisis: Array.from({ length: n }, (_, x) => a.pilih(SOAL) + x) } };
      const d: Record<string, unknown> = {};
      if (a.ya(0.7)) d['ana' + j] = a.pilih(TEKS);
      const no = a.pilih([0, 0, 1, 2, 3]);
      const LK2: any = { open: a.ya(0.5) ? { ['an-' + j]: a.ya() } : undefined, cetak: false };
      const h: string = lama(LK2).lk2AnaHtml(m, j, d, no);
      const dt: DataAnalisa = LK2.ax[j];
      const awal = '<div class="lk2-ax" data-lk2ax="' + j + '">';
      expect(h.startsWith(awal) && h.endsWith('</div>')).toBe(true);
      const lamaHtml = h.slice(awal.length, -'</div>'.length);
      expect(rapikan(renderToStaticMarkup(<Analisa {...dt} />))).toBe(rapikan(lamaHtml));
      if (dt.terisi) terisi++; else kosong++;
      if (dt.buka) buka++;
      if (no) bernomor++;
      if (/\s\s|\n/.test(dt.isi)) spasi++;
    }
    for (const x of [terisi, kosong, buka, bernomor, spasi]) expect(x).toBeGreaterThan(100);
  }, 60000);

  it('mode cetak tanpa wadah React dan memakai nomor butir', () => {
    const LK2: any = { cetak: true };
    const h: string = lama(LK2).lk2AnaHtml({ v2: { analisis: ['A', 'B'] } }, 1, { ana1: 'x' }, 0);
    expect(h.startsWith('<details class="lk2-ck2 lk2-an"')).toBe(true);
    expect(h).toContain('<b>Analisa 2</b>');
    expect(h).not.toContain('lk2-ax');
    expect(LK2.ax).toBeUndefined();
  });

  it('keterangan: terisi = Sudah diisi, selain itu Belum diisi', () => {
    expect(keteranganAnalisa(true)).toEqual({ kelas: 'ok', teks: 'Sudah diisi' });
    expect(keteranganAnalisa(false)).toEqual({ kelas: 'wait', teks: 'Belum diisi' });
  });

  it('teks dari data di-escape, tidak jadi markup', () => {
    const h = renderToStaticMarkup(<Analisa j={0} kunci="an-0" judul="Analisa" soal={'<img src=x onerror=alert(1)>'} isi={'</textarea><script>x</script>'} terisi buka={false} />);
    expect(h).not.toContain('<img');
    expect(h).not.toContain('<script>');
  });
});

describe('baris langkah Lembar Kerja (React) sama dengan lk2StepHtml lama', () => {
  it('1.500 keadaan acak: markup sama, selain wadah pembungkus', () => {
    let saksi = 0, menit = 0, ditandai = 0, awalan = 0;
    for (let k = 1; k <= 1500; k++) {
      const a = acak(k * 7919);
      const n = 1 + a.n(4), i = a.n(n);
      const judulAwal = a.ya(0.4) ? 'Kegiatan ' + (1 + a.n(3)) + ' · ' : '';
      const m = {
        steps: Array.from({ length: n }, (_, x) => [judulAwal + a.pilih(['Bersihkan <b>komponen</b>', "Ukur 'gigi' & catat", 'Pasang "baut"', 'Lepas']) + x, 'x', a.pilih(['Torsi 10 Nm', 'Jangan <i>dilonggarkan</i>', "O'Neil & Co", ''])]),
        v2: { langkah: Array.from({ length: n }, () => ({ saksi: a.ya(0.4), menit: a.pilih([0, 5, 15, 45, undefined]) })) },
      };
      const d: Record<string, unknown> = {};
      if (a.ya(0.5)) d['step' + i] = a.pilih([true, 1, 'ya']);
      const LK2: any = { cetak: false };
      const h: string = lama(LK2).lk2StepWadah(m, i, d);
      const dt: DataLangkah = LK2.lx[i];
      const awal = '<div class="lk2-lx" data-lk2lx="' + i + '">';
      expect(h.startsWith(awal) && h.endsWith('</div>')).toBe(true);
      expect(rapikan(renderToStaticMarkup(<Langkah {...dt} />))).toBe(rapikan(h.slice(awal.length, -'</div>'.length)));
      if (dt.saksi) saksi++;
      if (dt.menit) menit++;
      if (dt.ditandai) ditandai++;
      if (judulAwal) awalan++;
    }
    for (const x of [saksi, menit, ditandai, awalan]) expect(x).toBeGreaterThan(100);
  }, 60000);

  it('mode cetak tanpa wadah React (regex hideLangkah di lkpd-mode.js tetap cocok)', () => {
    const LK2: any = { cetak: true };
    const h: string = lama(LK2).lk2StepWadah({ steps: [['Judul', 'x', 'poin']], v2: { langkah: [{ menit: 5 }] } }, 0, {});
    expect(h.startsWith('<label class="lk-step">')).toBe(true);
    expect(LK2.lx).toBeUndefined();
  });

  it('teks dari data di-escape, tidak jadi markup', () => {
    const h = renderToStaticMarkup(<Langkah i={0} judul={'<img src=x onerror=alert(1)>'} saksi={false} menit={0} poin={'<script>x</script>'} ditandai={false} />);
    expect(h).not.toContain('<img');
    expect(h).not.toContain('<script>');
  });
});

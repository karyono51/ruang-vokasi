import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { acak, lama } from './lama';
import { AspekUkk, IdentitasUkk, type DataFormUkk } from './FormulirUkk';

/** Urutan dan huruf nama atribut serta atribut boolean tidak bermakna; selebihnya harus sama. */
const rapikan = (h: string) =>
  h.replace(/<([a-z0-9]+)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*\/?>/gi, (_, tag: string, attr: string) => {
    const a = [...attr.matchAll(/([^\s=>/]+)(?:="([^"]*)")?/g)].map((m) => m[1].toLowerCase() + '="' + (m[2] ?? '') + '"');
    return '<' + tag + ' ' + a.sort().join(' ') + '>';
  }).replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&gt;/g, '>');
const potong = (html: string, id: string, akhir: string) => {
  const awal = html.indexOf('>', html.indexOf('id="' + id + '"')) + 1;
  return html.slice(awal, html.indexOf(akhir, awal));
};
const TEKS = ['Adi', 'Bu <b>Ani</b>', 'O\'Neil & "Co"', '', '<img src=x onerror=alert(1)>'];

function keadaan(benih: number) {
  const a = acak(benih);
  const users = Array.from({ length: a.n(6) }, (_, i) => ({ id: 's' + i, nama: a.pilih(TEKS), kelas: a.pilih(['X', 'XI', 'XII']), role: 'siswa' }));
  const untuk = a.pilih(Object.keys(lama().OBU.lb));
  const sudah = users.filter(() => a.ya(0.3)).map((u) => ({ id: 'r' + u.id, tipe: 'ukk', guru: u.nama, guruId: u.id, kelas: u.kelas, tanggal: '2026-12-01', ts: 1, pengamatId: 'u1', payload: JSON.stringify({ lembar: untuk }) }));
  const lihat = a.ya(0.2);
  const L = lama({
    S: { tab: 'observasi-ukk', user: { id: 'u1', nama: 'Penguji' }, users, observasi: sudah },
    obsOrang: () => users, isLihat: () => lihat, uoUnit: () => true, uoMeta: () => ({}), uoKet: () => '', akNis: () => '', ymd: () => '2026-12-21',
    Cloud: { on: false },
  });
  const lembar = a.ya(0.7) ? untuk : a.pilih(Object.keys(L.OBU.lb) as string[]);
  const d = L.obuBaru();
  Object.assign(d, { lembar, id: a.ya(0.3) ? 'lama' : '', kelas: a.pilih(['X', 'XI', 'XII']), nama: a.pilih(TEKS), nis: a.pilih(['', '123', '"<']), penguji: a.pilih(TEKS), tanggal: a.pilih(['2026-12-21', '']) });
  d.sel = a.pilih(['', '__lain', ...users.map((u) => u.id)]);
  if (a.ya()) L.obuIsiAwal(d);
  for (const i of L.OBU.lb[lembar].flat as { id: string }[]) {
    if (a.ya(0.3)) d.lvl[i.id] = a.pilih([1, 2, 3, 4]);
    if (a.ya(0.3)) d.nilai[i.id] = a.pilih([0, 60, 61, 75, 90, 100, 101, -1, 70.5]);
    if (a.ya(0.1)) delete d.nilai[i.id];
    if (a.ya(0.2)) d.cat[i.id] = a.pilih(TEKS);
  }
  L.OU.d = d; L.OU.ds = [d]; L.OU.mode = 'form';
  return L;
}

describe('formulir Observasi UKK React sama dengan obuFormView lama', () => {
  it('1.000 keadaan acak: identitas dan daftar aspek', () => {
    let salah = 0, lain = 0, tersembunyi = 0, pilihLembar = 0, catatan = 0;
    for (let k = 1; k <= 1000; k++) {
      const L = keadaan(k * 7919);
      const html: string = L.obuFormView();
      const data: DataFormUkk = L.obuFormData();
      expect(rapikan(renderToStaticMarkup(<IdentitasUkk {...data.identitas} />))).toBe(rapikan(potong(html, 'obu-identitas', '</form>')));
      const butir = potong(html, 'obu-butir', '<div class="card"><div class="row sb"><span class="note">Terisi');
      expect(rapikan(renderToStaticMarkup(<AspekUkk {...data.butir} />))).toBe(rapikan(butir.slice(0, -'</div>'.length)));
      if (Object.keys(data.butir.salah).length) salah++;
      if (data.identitas.sel === '__lain') lain++;
      if (data.identitas.tersembunyi) tersembunyi++;
      if (data.identitas.lembarPilihan) pilihLembar++;
      if (Object.values(data.butir.cat).some(Boolean)) catatan++;
    }
    for (const n of [salah, lain, tersembunyi, pilihLembar, catatan]) expect(n).toBeGreaterThan(100);
  }, 60000);
});

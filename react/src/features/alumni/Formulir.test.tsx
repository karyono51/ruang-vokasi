/* eslint-disable @typescript-eslint/no-explicit-any */
import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Formulir, { type DataForm } from './Formulir';
import { lama } from './lama';

// Markup formulir tracer dari React harus sama dengan viewAlumniForm() lama (atribut, urutan, teks), selain urutan atribut dan bentuk penulisan.
const taman = (s: string) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function tanda(h: string): string[] {
  const hasil: string[] = [];
  const re = /<\/?([a-zA-Z0-9]+)((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*\/?>|([^<]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(h))) {
    if (m[3] !== undefined) { const t = taman(m[3]).replace(/\s+/g, ' ').trim(); if (t) hasil.push('"' + t + '"'); continue; }
    if (m[0].startsWith('</')) { hasil.push('/' + m[1]); continue; }
    const at: string[] = [];
    const ra = /([^\s=>]+)(?:="([^"]*)")?/g; let a: RegExpExecArray | null;
    while ((a = ra.exec(m[2]))) {
      let v = taman(a[2] ?? '');
      if (a[1] === 'style') v = v.split(';').map((x) => x.trim()).filter(Boolean).join(';');
      at.push(a[1].toLowerCase() + '=' + v); // nama atribut HTML tidak peka huruf
    }
    // option kosong: lama tak menandai selected (peramban memilih yang pertama), React menandainya; hasil di layar sama
    const bersih = m[1] === 'option' && at.includes('value=') ? at.filter((x) => x !== 'selected=') : at;
    hasil.push('<' + m[1] + ' ' + bersih.sort().join(' ') + '>');
  }
  return hasil;
}
const dalamFieldset = (h: string) => h.replace(/^[\s\S]*?<div id="al-form">/, '').replace(/<\/div><\/fieldset>[\s\S]*$/, '');

const c = { id: 'x', nisn: '0061234567', nama: 'Budi "Si" <A> & Co', prodi: 'TSM', sekolah: 'MEDINA', tahun: '2024', hp: '0812', email: 'b@x.id', status: 'bekerja', dudiLink: 'https://a.id/?q=1&r=2', dudiStatus: 'terisi', t: {} as Record<string, unknown> };
const isian = (L: any): Record<string, unknown> => {
  const t: Record<string, unknown> = {};
  for (const grup of L.AL_Q) for (const q of grup) {
    if (q.t === 'x') t[q.k] = "Isi 'tes' & <b>";
    else if (q.t === 'n') t[q.k] = 40;
    else if (q.t === 'm') t[q.k] = [q.o[0], q.o[2]];
    else if (q.t === 'k') t[q.k] = 3;
    else if (q.t === 'r' || q.t === 's') t[q.k] = q.o[1];
  }
  t.info = 'Nilai lama di luar daftar';
  return t;
};

describe('alumni: Formulir React sama dengan viewAlumniForm lama', () => {
  const L = lama();
  const data = (step: number, cur: typeof c): DataForm => ({
    step, c: cur, t: cur.t, pil: L.AL_PIL, tanya: step > 0 ? L.AL_Q[step - 1] : [], prodi: L.alProdiItem(cur.sekolah), status: L.AL_STATUS, dudi: L.AL_DUDI, ambang: L.AL_AMBANG_DROPDOWN,
  });
  const kasus = [
    ['kosong', { ...c, id: '', nisn: '', nama: '', prodi: '', tahun: '', hp: '', email: '', status: '', dudiLink: '', dudiStatus: '', t: {} }],
    ['terisi', { ...c, t: isian(L) }],
    ['prodi di luar daftar', { ...c, prodi: 'XYZ', sekolah: 'DF', t: isian(L) }],
  ] as const;
  for (const [nama, cur] of kasus) for (let step = 0; step <= 3; step++) {
    it(`${nama}, langkah ${step + 1}`, () => {
      L.ALM.cur = JSON.parse(JSON.stringify(cur)); L.ALM.step = step; L.ALM.v = 'form';
      const lamaHtml = dalamFieldset(L.viewAlumniForm());
      const baru = html(<Formulir d={data(step, cur)} />);
      expect(tanda(baru)).toEqual(tanda(lamaHtml));
    });
  }
  it('semua pertanyaan lama berbentuk sah (jenis dikenal, opsi ada bila perlu)', () => {
    for (const grup of L.AL_Q) for (const q of grup) {
      expect(['s', 'r', 'x', 'n', 'm', 'k']).toContain(q.t);
      if (q.t === 's' || q.t === 'r' || q.t === 'm' || q.t === 'k') expect(q.o.length).toBeGreaterThan(1);
      if (q.t === 'k') expect(q.o.length).toBe(4);
    }
  });
});
